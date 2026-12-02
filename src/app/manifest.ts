import type { MetadataRoute } from "next";

export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Kids Learning Hub",
    short_name: "Kids Hub",
    description: "Fun learning games for ages 2-8, playable offline.",
    lang: "en",
    categories: ["education", "kids", "games"],
    id: "/",
    start_url: "/",
    scope: "/",
    orientation: "any",
    display: "standalone",
    theme_color: "#ff6fa5",
    background_color: "#fffaf0",
    shortcuts: [
      { name: "Privacy", short_name: "Privacy", url: "/privacy" },
      { name: "Parent area", short_name: "Parents", url: "/parent/unlock" },
    ],
    icons: [
      { src: "/icon-192", sizes: "192x192", type: "image/png" },
      { src: "/icon-512", sizes: "512x512", type: "image/png" },
      { src: "/icon-512-maskable", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
