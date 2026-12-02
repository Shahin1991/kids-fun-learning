import type { Metadata } from "next";

export const metadata: Metadata = { title: "Music Maker", description: "Play the xylophone, copy tunes and play songs" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
