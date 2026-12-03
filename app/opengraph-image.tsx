import { ImageResponse } from "next/og";

export const alt = "ResuFit — Honest resume-to-job matching";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

const logoSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
  <rect width="120" height="120" rx="24" fill="#FBF8F3"/>
  <path d="M30 18 H72 L90 36 V100 Q90 103 87 103 H30 Q27 103 27 100 V21 Q27 18 30 18 Z" fill="#FFFFFF" stroke="#2E2626" stroke-width="6" stroke-linejoin="round"/>
  <path d="M72 18 V36 H90" fill="none" stroke="#2E2626" stroke-width="6" stroke-linejoin="round"/>
  <g stroke="#2E2626" stroke-width="6" stroke-linecap="round" opacity="0.85"><line x1="38" y1="38" x2="60" y2="38"/><line x1="38" y1="52" x2="76" y2="52"/><line x1="38" y1="66" x2="56" y2="66"/></g>
  <path d="M46 82 L61 96 L104 50" fill="none" stroke="#7A1F2B" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`;
const logoDataUrl = `data:image/svg+xml,${encodeURIComponent(logoSvg)}`;

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          gap: 48,
          padding: 80,
          background: "#FBF8F3",
          fontFamily: "Arial, sans-serif",
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={logoDataUrl} width={160} height={160} alt="" />
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div
            style={{
              display: "flex",
              fontSize: 88,
              fontWeight: 600,
              letterSpacing: "-4px",
              color: "#2E2626",
            }}
          >
            Resu<span style={{ color: "#7A1F2B", fontStyle: "italic" }}>fit</span>
          </div>
          <div style={{ fontSize: 36, color: "#62585A" }}>
            Honest resume-to-job matching
          </div>
        </div>
      </div>
    ),
    size,
  );
}
