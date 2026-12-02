import type { Metadata } from "next";

export const metadata: Metadata = { title: "Coin Shop", description: "Pay with coins and work out the change" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
