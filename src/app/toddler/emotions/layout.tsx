import type { Metadata } from "next";

export const metadata: Metadata = { title: "Feelings", description: "Meet the faces and feelings" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
