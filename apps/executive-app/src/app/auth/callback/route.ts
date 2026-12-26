import { NextRequest } from "next/server";
import { confirmEmailLink } from "@juulvision/authentication/server";
export const dynamic = "force-dynamic";
export async function GET(request: NextRequest) { return confirmEmailLink("executive", request); }
