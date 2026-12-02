import { ImageResponse } from "next/og";
import { LogoMark } from "@/lib/branding/brand-mark";

export const dynamic = "force-static";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "Kids Learning Hub: fun learning games for ages 2-8";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", background: "#fffaf0", border: "24px solid #ff6fa5" }}>
        <div style={{ display: "flex" }}><LogoMark size={260} rounded /></div>
        <div style={{ fontSize: 88, fontWeight: 800, color: "#3b2f4a", display: "flex" }}>Kids Learning Hub</div>
        <div style={{ fontSize: 44, color: "#6a5d7c", display: "flex", marginTop: 12 }}>Fun learning games for ages 2-8</div>
      </div>
    ),
    size,
  );
}
