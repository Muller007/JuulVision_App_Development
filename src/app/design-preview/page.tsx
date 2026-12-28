import type { Metadata } from "next";
import Workspace from "../workspace-next";

export const metadata: Metadata = {
  title: "JuulVision | Main App Design Preview",
  robots: { index: false, follow: false },
};

/** This route is fixture-only. Do not add a database client, server action or live links. */
export default function MainDesignPreview() {
  return <Workspace preview />;
}
