import type { Metadata } from "next";
import ExecutiveDashboard from "../dashboard";

export const metadata: Metadata = {
  title: "JuulVision | Executive App Design Preview",
  robots: { index: false, follow: false },
};

/** This route is fixture-only. Do not add a database client, server action or live links. */
export default function ExecutiveDesignPreview() {
  return <ExecutiveDashboard preview />;
}
