import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import assert from 'node:assert/strict';
const root=path.resolve(process.argv[2] || process.cwd());
const user={id:'11111111-1111-4111-8111-111111111111',email:'fixture@example.invalid',email_confirmed_at:'2026-01-01T00:00:00Z',is_anonymous:false,app_metadata:{},user_metadata:{role:'executive'},aud:'authenticated',created_at:'2026-01-01T00:00:00Z'};
const enc=x=>Buffer.from(JSON.stringify(x)).toString('base64url');
const now=Math.floor(Date.now()/1000);
const jwt=enc({alg:'HS256',typ:'JWT'})+'.'+enc({sub:user.id,exp:now+3600,iat:now,aud:'authenticated',role:'authenticated',aal:'aal2'})+'.'+Buffer.from('test-signature-only').toString('base64url');
const jwtAal1=enc({alg:'HS256',typ:'JWT'})+'.'+enc({sub:user.id,exp:now+3600,iat:now,aud:'authenticated',role:'authenticated',aal:'aal1'})+'.'+Buffer.from('test-signature-only').toString('base64url');
const makeCookie=(token,identity=user)=>'base64-'+enc({access_token:token,refresh_token:'mock-refresh-token',token_type:'bearer',expires_at:now+3600,expires_in:3600,user:identity});
const cookieValue=makeCookie(jwt);
const aal1Cookie=makeCookie(jwtAal1);
let grants=['main']; let count=0; let admin=false; let requests=[]; let liveMode=false;
const mainProject={id:'11111111-1111-4111-8111-111111111121',name:'Assigned Main project',project_code:'MAIN-1',status:'active',target_date:null,organization_id:'org-main'};
const execProject={id:'11111111-1111-4111-8111-111111111122',name:'Executive company project',project_code:'EXEC-1',status:'active',target_date:null,organization_id:'org-executive'};
const provider=createServer((req,res)=>{
 const url=new URL(req.url,'http://127.0.0.1'); res.setHeader('Content-Type','application/json');
 if(url.pathname==='/auth/v1/token' && url.searchParams.get('grant_type')==='pkce'){
   let body='';req.on('data',d=>body+=d);return req.on('end',()=>{
    const {auth_code,code_verifier}=JSON.parse(body);
    if(auth_code!=='test-code'||code_verifier!=='test-verifier'){res.statusCode=400;return res.end(JSON.stringify({message:'invalid code'}));}
    return res.end(JSON.stringify({access_token:jwt,refresh_token:'mock-refresh-token',token_type:'bearer',expires_at:now+3600,expires_in:3600,user}));
   });
 }
 if (![jwt,jwtAal1].map(t=>'Bearer '+t).includes(req.headers.authorization)){res.statusCode=401;return res.end(JSON.stringify({message:'invalid fixture authorization'}));}
 if(url.pathname==='/auth/v1/user'){count++;return res.end(JSON.stringify(user));}
 if(url.pathname==='/rest/v1/juulvision_app_access'){const surface=url.searchParams.get('surface')?.replace('eq.','');return res.end(JSON.stringify(grants.includes(surface)?[{user_id:user.id,role:surface==='main'?'project_manager':'executive'}]:[]));}
 if(url.pathname==='/rest/v1/juulvision_registration_admins')return res.end(JSON.stringify(admin?[{user_id:user.id}]:[]));
 if(url.pathname==='/rest/v1/juulvision_registration_requests')return res.end(JSON.stringify(requests));
 if(url.pathname==='/rest/v1/juulvision_projects')return res.end(JSON.stringify(liveMode?[mainProject,execProject]:[]));
 if(url.pathname==='/rest/v1/juulvision_project_members')return res.end(JSON.stringify(liveMode?[{project_id:mainProject.id,user_id:user.id,role:'project_manager'}]:[]));
 if(url.pathname==='/rest/v1/juulvision_executive_organizations')return res.end(JSON.stringify(liveMode?[{organization_id:execProject.organization_id}]:[]));
 if(url.pathname==='/rest/v1/juulvision_project_progress'){
  if(!liveMode){res.statusCode=404;return res.end(JSON.stringify({code:'PGRST205',message:'Absent migration'}));}
  const filter=url.searchParams.get('project_id')||'';
  return res.end(JSON.stringify([mainProject,execProject].filter(p=>!filter||filter.includes(p.id)).map(p=>({project_id:p.id,task_count:2,tasks_done:1,tasks_overdue:1,task_completion_percent:50,milestone_count:1,milestones_done:0,milestones_overdue:1,open_high_risks:1}))));
 }
 if(['/rest/v1/juulvision_project_tasks','/rest/v1/juulvision_project_activity','/rest/v1/juulvision_project_stages','/rest/v1/juulvision_project_milestones','/rest/v1/juulvision_project_risks','/rest/v1/juulvision_organization_project_admins'].includes(url.pathname))return res.end(JSON.stringify([]));
 res.statusCode=404;res.end(JSON.stringify({message:'not found'}));
});
await new Promise((resolve,reject)=>provider.listen(3901,'127.0.0.1',resolve).once('error',reject));
const children=[];
try{
 for (const [surface,port,dir] of [['main',3100,root],['executive',3101,root+'/apps/executive-app']]){
  const ch=spawn(process.execPath,[root+'/node_modules/next/dist/bin/next','start','--hostname','127.0.0.1','--port',String(port)],{cwd:dir,env:{...process.env,NODE_ENV:'production',NEXT_PUBLIC_SUPABASE_URL:'http://127.0.0.1:3901',NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY:'sb_publishable_mock_only',NEXT_PUBLIC_APP_URL:'http://localhost:'+port},stdio:['ignore','pipe','pipe']});
  children.push(ch);ch.stdout.on('data',d=>fs.appendFileSync(path.join(os.tmpdir(),'jv-'+surface+'-http.log'),d));ch.stderr.on('data',d=>fs.appendFileSync(path.join(os.tmpdir(),'jv-'+surface+'-http.log'),d));
 }
 async function request(port,path,session=false,surface='main',method='GET'){
  return fetch('http://127.0.0.1:'+port+path,{method,redirect:'manual',headers:session?{Cookie:'jv-'+surface+'-auth='+(session==='aal1'?aal1Cookie:cookieValue)}:{}});
 }
 for(let attempt=0;attempt<40;attempt++){
  try{const a=await request(3100,'/login');const b=await request(3101,'/login');if(a.ok&&b.ok)break;}catch{}
  await new Promise(r=>setTimeout(r,500));
 }
 for(const [port,surface] of [[3100,'main'],[3101,'executive']]){
  const login=await request(port,'/login');assert.equal(login.status,200);const loginHtml=await login.text();assert.match(loginHtml,/Sign in/);assert.match(loginHtml,/href="\/design-preview"/);
  for(const method of ['GET','HEAD']){
   const home=await request(port,'/?design=review',false,surface,method);
   assert.equal(home.status,307);
   assert.equal(new URL(home.headers.get('location')).pathname,'/design-preview');
   assert.equal(new URL(home.headers.get('location')).search,'');
   assert.match(home.headers.get('cache-control')||'',/no-store/);
   assert.match(home.headers.get('x-robots-tag')||'',/noindex/);
  }
  const homeMutation=await request(port,'/',false,surface,'POST');assert.equal(homeMutation.status,303);
  assert.match(homeMutation.headers.get('location'),/\/login\?reason=/);
  const preview=await request(port,'/design-preview');assert.equal(preview.status,200);
  const previewHtml=await preview.text();assert.match(previewHtml,/Design preview/);assert.match(previewHtml,/Sample data/);
  assert.doesNotMatch(previewHtml,/href="\/live-projects"|href="\/admin\/registrations"|>Sign out<\//);
  const expectedPhotos=surface==='main'
   ? ['main-workspace','limassol-marina','north-quay','greenpoint-renewal']
   : ['executive-workspace','limassol-marina','north-quay','greenpoint-renewal','westlake-logistics'];
  const media=[...previewHtml.matchAll(/\/_next\/static\/media\/[a-z-]+\.[a-f0-9]+\.webp/g)].map(m=>m[0]);
  for(const name of expectedPhotos){
   const src=media.find(value=>value.includes('/'+name+'.'));
   assert.ok(src,'Expected bundled illustrative photo '+name+' in preview');
   const image=await request(port,src,false,surface);
   assert.equal(image.status,200);
   assert.match(image.headers.get('content-type')||'',/image\/webp/i);
   const data=Buffer.from(await image.arrayBuffer());
   assert.equal(data.toString('ascii',0,4),'RIFF');
   assert.equal(data.toString('ascii',8,12),'WEBP');
  }
  assert.match(preview.headers.get('x-robots-tag')||'',/noindex/);
  assert.match(preview.headers.get('cache-control')||'',/no-store/);
  const mutation=await request(port,'/design-preview',false,surface,'POST');assert.equal(mutation.status,303);
  const privateApi=await request(port,'/api/private');assert.equal(privateApi.status,401);assert.equal((await privateApi.json()).error,'unauthenticated');
  for(const path of ['/setup-password','/admin/registrations','/live-projects','/design-preview/nested']){
   const response=await request(port,path);assert.ok(response.status===307||response.status===303);assert.match(response.headers.get('location'),/\/login\?reason=/);
   assert.match(response.headers.get('cache-control')||'',/no-store/);
  }
 }
 console.log('PASS: both app home URLs open isolated fixture-only previews for guests; private routes and guest POSTs stay protected');
 const mainRegister=await request(3100,'/register');assert.equal(mainRegister.status,200);assert.match(await mainRegister.text(),/New registrations will open/);
 const execRegister=await request(3101,'/register');assert.equal(execRegister.status,307);
 const main=await request(3100,'/',true,'main');
 const ex=await request(3101,'/',true,'executive');
 console.log('mocked main response:',main.status,main.headers.get('location'),'executive:',ex.status,ex.headers.get('location'),'authenticated user requests:',count);
 assert.equal(main.status,200);assert.match(await main.text(),/Operational workspace/);assert.doesNotMatch(await (await request(3100,'/',true,'main')).text(),/Account approvals<\//);
 assert.equal(ex.status,307);assert.match(ex.headers.get('location'),/\/design-preview$/);
 const exDenied=await request(3101,'/live-projects',true,'executive');assert.equal(exDenied.status,307);assert.match(exDenied.headers.get('location'),/reason=denied/);
 const deniedAdmin=await request(3100,'/admin/registrations',true,'main');assert.equal(deniedAdmin.status,307);
 admin=true;
 const approvedAdmin=await request(3100,'/admin/registrations',true,'main');assert.equal(approvedAdmin.status,200);assert.match(await approvedAdmin.text(),/Account approvals/);
 admin=false;
 grants=['main','executive'];
 const yes=await request(3101,'/',true,'executive');assert.equal(yes.status,200);assert.match(await yes.text(),/Executive overview/);
 const low=await request(3101,'/', 'aal1','executive');assert.equal(low.status,307);assert.match(low.headers.get('location'),/\/mfa$/);
 const lowProject=await request(3101,'/live-projects','aal1','executive');assert.equal(lowProject.status,307);assert.match(lowProject.headers.get('location'),/\/mfa$/);
 const enrollPage=await request(3101,'/mfa','aal1','executive');assert.equal(enrollPage.status,200);assert.match(await enrollPage.text(),/Set up authenticator/);
 const execLive=await request(3101,'/live-projects',true,'executive');assert.equal(execLive.status,200);assert.match(await execLive.text(),/Company portfolio/);
 const mainLive=await request(3100,'/live-projects',true,'main');assert.equal(mainLive.status,200);assert.match(await mainLive.text(),/Project management is staged for database migration/);
 liveMode=true;
 const liveMainHtml=await (await request(3100,'/live-projects',true,'main')).text();
 assert.match(liveMainHtml,/Assigned Main project/);assert.doesNotMatch(liveMainHtml,/Executive company project/);assert.match(liveMainHtml,/Add a milestone/);assert.match(liveMainHtml,/50%/);
 const liveExecHtml=await (await request(3101,'/live-projects',true,'executive')).text();
 assert.match(liveExecHtml,/Executive company project/);assert.doesNotMatch(liveExecHtml,/Assigned Main project/);assert.doesNotMatch(liveExecHtml,/Add a milestone/);assert.match(liveExecHtml,/50%/);
 liveMode=false;
 console.log('PASS: staged migration fallback and live Main/Executive UI scope, progress and write separation');
 grants=['executive'];
 const revoked=await request(3100,'/',true,'main');assert.equal(revoked.status,307);assert.match(revoked.headers.get('location'),/\/design-preview$/);
 const revokedLive=await request(3100,'/live-projects',true,'main');assert.equal(revokedLive.status,307);assert.match(revokedLive.headers.get('location'),/reason=denied/);
 console.log('PASS: mocked verified user, cross-app grant denial, correctly authorised executive, and immediate grant revocation');
 const pending=await request(3100,'/account-status',true,'main');assert.equal(pending.status,200);assert.match(await pending.text(),/Request Main App access/);
 async function recoveryCallback(port,surface){
    const verifier='base64-'+Buffer.from(JSON.stringify('test-verifier/recovery')).toString('base64url');
    return fetch('http://127.0.0.1:'+port+'/auth/callback?code=test-code',{redirect:'manual',headers:{Cookie:'jv-'+surface+'-auth-code-verifier='+verifier}});
 }
 for(const [port,surface] of [[3100,'main'],[3101,'executive']]){
    const response=await recoveryCallback(port,surface);
    assert.match(response.headers.get('location')||'',/\/setup-password$/);
    assert.match(response.headers.get('set-cookie')||'',/HttpOnly/i);
 }
 grants=[];
 const noEx=await recoveryCallback(3101,'executive');assert.match(noEx.headers.get('location')||'',/reason=denied/);
 console.log('PASS: registration availability, admin gating, pending-account status and PKCE recovery callback on both apps (executive remains grant-only)');
}finally{for(const child of children)child.kill();provider.close();}
