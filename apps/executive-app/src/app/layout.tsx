import type { Metadata } from "next";
import "./globals.css";
import "../../../../packages/authentication/src/login.css";
export const metadata: Metadata = { title: "JuulVision Executive | Portfolio Intelligence", description: "Executive oversight for project delivery, governance and organisational performance." };
export default function ExecutiveLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="en"><body>{children}</body></html>; }

