import type { MetadataRoute } from "next";

export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: ["/", "/privacy"], disallow: ["/parent"] },
    sitemap: "https://kids-learning-hub.shazmax-mass.workers.dev/sitemap.xml",
  };
}
