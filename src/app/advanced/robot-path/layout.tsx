import type { Metadata } from "next";

export const metadata: Metadata = { title: "Robot Path", description: "Line up arrows to guide the robot to the star" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
