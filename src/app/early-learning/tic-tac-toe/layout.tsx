import type { Metadata } from "next";

export const metadata: Metadata = { title: "Tic Tac Toe", description: "Three in a row wins: play the robot or a friend" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
