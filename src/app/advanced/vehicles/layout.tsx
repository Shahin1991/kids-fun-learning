import type { Metadata } from "next";

export const metadata: Metadata = { title: "Vehicle World", description: "Vehicles with sounds and facts" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
