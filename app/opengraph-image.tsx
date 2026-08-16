import { ImageResponse } from "next/og";

export const alt = "Brielle's Pilates";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: "#a3115c",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            width: 140,
            height: 140,
            borderRadius: "50%",
            background: "#ffffff",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 80,
            fontWeight: 800,
            color: "#ff1f8f",
            marginBottom: 32,
          }}
        >
          B
        </div>
        <div style={{ fontSize: 72, fontWeight: 800, color: "#ffffff" }}>Brielle&apos;s Pilates</div>
        <div style={{ fontSize: 32, color: "rgba(255,255,255,0.8)", marginTop: 16 }}>
          Fit House Port, Tel Aviv
        </div>
      </div>
    ),
    { ...size }
  );
}
