import type { Metadata } from "next";

export const metadata: Metadata = { title: "Apex Highway", description: "Endless 3D highway driving" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
