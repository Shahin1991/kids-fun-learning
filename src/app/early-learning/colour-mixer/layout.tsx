import type { Metadata } from "next";

export const metadata: Metadata = { title: "Colour Mixer", description: "Mix paints to make new colours" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
