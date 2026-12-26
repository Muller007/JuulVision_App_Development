import { NextRequest } from "next/server";
import { protectApp } from "@juulvision/authentication/middleware";
export async function middleware(request: NextRequest) { return protectApp(request, "executive"); }
export const config = { matcher: ["/((?!_next/static|_next/image|favicon.ico|icon.svg|robots.txt).*)"] };
