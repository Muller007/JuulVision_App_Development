// Original illustrative photography for the sample dashboards.
// Static imports are served as bundled media, not private project documents.
import type { StaticImageData } from "next/image";
import mainBanner from "./main-workspace.webp";
import executiveBanner from "./executive-workspace.webp";
import marina from "./limassol-marina.webp";
import tower from "./north-quay.webp";
import renewal from "./greenpoint-renewal.webp";
import logistics from "./westlake-logistics.webp";

export { mainBanner, executiveBanner };

const sampleProjectPhotos: Record<string, StaticImageData> = {
  "JV-024": marina,
  "JV-021": tower,
  "JV-019": renewal,
  "JV-016": logistics,
};

export function projectPhoto(id: string): StaticImageData | undefined {
  return sampleProjectPhotos[id];
}
