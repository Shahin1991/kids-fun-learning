import type { Metadata } from "next";

export const metadata: Metadata = { title: "Snooker", description: "Pot a red, then a colour, in 3D" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
