import type { Metadata } from "next";

export const metadata: Metadata = { title: "Marble Run", description: "Place the ramps so the marble rolls into the cup" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
