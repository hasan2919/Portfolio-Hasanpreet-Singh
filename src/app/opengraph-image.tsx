import { ImageResponse } from "next/og";

import { personalInfo } from "@/data/personal";

/* =========================================
   DEFAULT OPEN GRAPH IMAGE
========================================= */

export const alt = `${personalInfo.name}, ${personalInfo.title}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px",
          background:
            "radial-gradient(ellipse at 50% 0%, rgba(155,107,255,0.45), transparent 60%), #0d0a17",
          color: "#f4f1fb",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "20px" }}>
          <div
            style={{
              width: "72px",
              height: "72px",
              borderRadius: "999px",
              background: "#7a27f8",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "30px",
              fontWeight: 700,
              color: "#ffffff",
            }}
          >
            HS
          </div>
          <div style={{ fontSize: "26px", color: "#cbb8ff" }}>
            Portfolio
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          <div style={{ fontSize: "76px", fontWeight: 700, letterSpacing: "-4px" }}>
            {personalInfo.name}
          </div>
          <div style={{ fontSize: "36px", color: "#9b9ea8" }}>
            {personalInfo.title}
          </div>
        </div>

        <div style={{ display: "flex", gap: "14px", fontSize: "24px", color: "#f1f1ec" }}>
          {["React", "Next.js", "Node.js", "React Native", "AWS"].map((item) => (
            <div
              key={item}
              style={{
                display: "flex",
                padding: "10px 20px",
                borderRadius: "999px",
                border: "1px solid rgba(255,255,255,0.25)",
                background: "rgba(255,255,255,0.06)",
              }}
            >
              {item}
            </div>
          ))}
        </div>
      </div>
    ),
    size
  );
}
