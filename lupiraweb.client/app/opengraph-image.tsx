import { ImageResponse } from "next/og";

export const alt = "Daniel Broström";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        padding: 96,
        background: "#0f172a",
        color: "#e5e7eb",
      }}
    >
      <div style={{ fontSize: 88, fontWeight: 700 }}>Daniel Broström</div>
      <div style={{ fontSize: 32, color: "#E76F51", marginTop: 48 }}>
        lupira.com
      </div>
    </div>,
    size
  );
}
