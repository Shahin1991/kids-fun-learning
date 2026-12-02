import type { MetadataRoute } from "next";

export const dynamic = "force-static";

const SITE = "https://kids-learning-hub.shazmax-mass.workers.dev";

// Only the home page and the privacy policy are listed; the games are not meant to be search landing pages.
export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: `${SITE}/` }, { url: `${SITE}/privacy` }];
}
