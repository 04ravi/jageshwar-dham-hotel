import { ImageResponse } from "next/og";
import { SITE_BRAND, SITE_DOMAIN, SITE_NAME, SITE_SHORT_DESCRIPTION } from "@/lib/site";

export const alt =
  "Jageshwar Stays — heritage rooms, mountain cabs, satvik food and guided treks near the Jageshwar Dham temple complex in Almora, Uttarakhand";
export const size = {
  width: 1200,
  height: 630,
};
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
          justifyContent: "space-between",
          padding: "64px 72px",
          background: "linear-gradient(135deg, #0B2B20 0%, #144837 55%, #1C5744 100%)",
          color: "#FFFFFF",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 18,
            fontSize: 26,
            fontWeight: 700,
            letterSpacing: 2,
            textTransform: "uppercase",
            color: "#E5BA42",
          }}
        >
          <div
            style={{
              width: 56,
              height: 56,
              borderRadius: 16,
              background: "#C59B27",
              color: "#0B2B20",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 30,
            }}
          >
            JS
          </div>
          Jageshwar Dham, Almora • Uttarakhand
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div
            style={{
              fontSize: 82,
              fontWeight: 800,
              lineHeight: 1.05,
              letterSpacing: -2,
            }}
          >
            {SITE_BRAND}
          </div>
          <div style={{ fontSize: 30, color: "#E5BA42", fontWeight: 600 }}>
            {SITE_NAME}
          </div>
          <div
            style={{
              fontSize: 29,
              lineHeight: 1.35,
              color: "#CBEDD9",
              maxWidth: 960,
            }}
          >
            {SITE_SHORT_DESCRIPTION}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "2px solid rgba(197, 155, 39, 0.5)",
            paddingTop: 26,
            fontSize: 24,
            color: "#E7E5E4",
          }}
        >
          <span>Rooms • Cabs • Satvik Food • Treks</span>
          <span style={{ color: "#E5BA42", fontWeight: 700 }}>{SITE_DOMAIN}</span>
        </div>
      </div>
    ),
    { ...size },
  );
}
