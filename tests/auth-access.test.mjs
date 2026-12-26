import test from "node:test";
import assert from "node:assert/strict";
import { checkAccess } from "../packages/authentication/src/access.ts";
import { authConfig, cookieOptions } from "../packages/authentication/src/config.ts";
const user = { id: "user-1", email: "sample@example.invalid", email_confirmed_at: "2026-01-01", is_anonymous: false };
function backend(identity = user, surfaces = [], queryError = null, aal = "aal2", next = aal) {
  const filters = {};
  return {
    auth: { getUser: async () => ({ data: { user: identity }, error: null }), mfa: { getAuthenticatorAssuranceLevel: async()=>({data:{currentLevel:aal,nextLevel:next},error:null}) } },
    from: (name) => {
      assert.equal(name, "juulvision_app_access");
      return { select(){return this;}, eq(k,v){filters[k]=v;return this;}, async maybeSingle() {
        assert.equal(filters.user_id, identity.id);
        return { data: surfaces.includes(filters.surface) ? {user_id:identity.id} : null, error:queryError };
      }};
    },
  };
}
test("anonymous and unconfirmed users are refused", async () => {
  assert.equal((await checkAccess(backend(null), "main")).status, "unauthenticated");
  assert.equal((await checkAccess(backend({...user, is_anonymous:true}, ["main"]), "main")).status, "denied");
  assert.equal((await checkAccess(backend({...user,email_confirmed_at:null}, ["main"]), "main")).status, "denied");
});
test("explicit Main access does not grant Executive", async () => {
  assert.equal((await checkAccess(backend(user, ["main"]), "main")).status, "allowed");
  assert.equal((await checkAccess(backend(user, ["main"]), "executive")).status, "denied");
});
test("explicit Executive access does not grant Main", async () => {
  assert.equal((await checkAccess(backend(user, ["executive"]), "executive")).status, "allowed");
  assert.equal((await checkAccess(backend(user, ["executive"]), "main")).status, "denied");
});
test("dual access grants both workspaces", async () => {
  assert.equal((await checkAccess(backend(user, ["main","executive"]), "main")).status, "allowed");
  assert.equal((await checkAccess(backend(user, ["main","executive"]), "executive")).status, "allowed");
});
test("grant errors and revoked grants fail closed", async () => {
  assert.equal((await checkAccess(backend(user, [], {message:"table missing"}), "main")).status, "unavailable");
  assert.equal((await checkAccess(backend(user, []), "main")).status, "denied");
});
test("user metadata cannot grant executive access", async () => {
  assert.equal((await checkAccess(backend({...user,user_metadata:{role:"executive"}}, ["main"]), "executive")).status, "denied");
});
test("reject secret/service-role keys and keep cookie names surface-specific", () => {
  process.env.NEXT_PUBLIC_SUPABASE_URL = "https://example.supabase.co";
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = "sb_secret_example";
  assert.equal(authConfig(), null);
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = "sb_publishable_example";
  assert.ok(authConfig());
  const legacy = role => "header." + btoa(JSON.stringify({ role })).replace(/=/g, "") + ".sig";
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = legacy("service_role");
  assert.equal(authConfig(), null);
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = legacy("anon");
  assert.ok(authConfig());
  assert.notEqual(cookieOptions("main").name, cookieOptions("executive").name);
  assert.equal(cookieOptions("main").httpOnly, true);
});

test("Executive always requires AAL2; already enrolled Main users also challenge", async()=> {
  assert.equal((await checkAccess(backend(user,["executive"],null,"aal1"),"executive")).status,"mfa");
  assert.equal((await checkAccess(backend(user,["executive"],null,"aal1"),"executive",false)).status,"allowed");
  assert.equal((await checkAccess(backend(user,["main"],null,"aal1","aal2"),"main")).status,"mfa");
  assert.equal((await checkAccess(backend(user,["main"],null,"aal1"),"main")).status,"allowed");
});
