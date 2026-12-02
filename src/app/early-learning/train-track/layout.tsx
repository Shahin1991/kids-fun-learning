import type { Metadata } from "next";

export const metadata: Metadata = { title: "Train Track Builder", description: "Lay the track so the train reaches the station" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
