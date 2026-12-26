import { refreshSession } from "../../../packages/authentication/src/session";
import type { NextRequest } from "next/server";
export function middleware(request: NextRequest) { return refreshSession(request); }
export const config = { matcher: ["/((?!_next/static|_next/image|favicon.ico|icon.svg|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"] };
