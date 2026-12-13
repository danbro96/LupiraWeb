import { ImageResponse } from "next/og";
import { loadProfile } from "@/src/profile";
import { SHARE_IMAGE, SITE_NAME } from "@/src/site";

export async function GET() {
  const me = await loadProfile();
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
      {me && <div style={{ fontSize: 88, fontWeight: 700 }}>{me.fullName}</div>}
      <div style={{ fontSize: 32, color: "#E76F51", marginTop: 48 }}>
        {SITE_NAME}
      </div>
    </div>,
    SHARE_IMAGE
  );
}
