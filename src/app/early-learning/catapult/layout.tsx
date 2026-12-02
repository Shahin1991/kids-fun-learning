import type { Metadata } from "next";

export const metadata: Metadata = { title: "Catapult", description: "Pull back the slingshot and knock the towers down" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
