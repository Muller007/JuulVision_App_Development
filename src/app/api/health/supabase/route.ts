import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

/**
 * A minimal, read-only connectivity check.
 *
 * This endpoint deliberately returns no credentials, database rows, or raw
 * provider errors. The organizations query is protected by the existing RLS
 * policies; an unauthenticated request may legitimately return zero rows.
 */
export async function GET() {
  try {
    const supabase = await createClient();
    const { error } = await supabase
      .from("organizations")
      .select("id")
      .limit(1);

    if (!error) {
      return NextResponse.json({
        ok: true,
        supabaseReachable: true,
        databaseSchemaReady: true,
        message: "Supabase is reachable and the organizations table is available.",
      });
    }

    // Postgres undefined_table / PostgREST schema-cache missing-table errors.
    const schemaMissing =
      error.code === "42P01" || error.code === "PGRST205";

    if (schemaMissing) {
      return NextResponse.json(
        {
          ok: false,
          supabaseReachable: true,
          databaseSchemaReady: false,
          message:
            "Supabase is reachable, but the organizations table is not available. Check whether the core database migration has been applied.",
        },
        { status: 503 }
      );
    }

    return NextResponse.json(
      {
        ok: false,
        supabaseReachable: false,
        databaseSchemaReady: false,
        message:
          "Supabase could not complete the connection check. Verify the project URL, publishable key, and API availability.",
      },
      { status: 503 }
    );
  } catch {
    return NextResponse.json(
      {
        ok: false,
        supabaseReachable: false,
        databaseSchemaReady: false,
        message:
          "The Supabase connection check failed. Verify the server environment configuration.",
      },
      { status: 503 }
    );
  }
}
