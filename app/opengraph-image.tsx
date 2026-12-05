import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { APP_NAME, APP_TAGLINE } from "@/lib/config";

export const alt = `${APP_NAME} – ${APP_TAGLINE}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const fontDir = join(process.cwd(), "node_modules/@fontsource/inter/files");

export default async function OpengraphImage() {
  const [latin800, latinExt800, latin400, latinExt400] = await Promise.all([
    readFile(join(fontDir, "inter-latin-800-normal.woff")),
    readFile(join(fontDir, "inter-latin-ext-800-normal.woff")),
    readFile(join(fontDir, "inter-latin-400-normal.woff")),
    readFile(join(fontDir, "inter-latin-ext-400-normal.woff")),
  ]);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "80px",
          background: "linear-gradient(135deg, #bae6fd 0%, #fef3c7 60%, #fdba74 100%)",
          color: "#0f172a",
          fontFamily: "Inter",
        }}
      >
        <div
          style={{
            position: "absolute",
            right: 90,
            top: 80,
            width: 200,
            height: 200,
            borderRadius: 200,
            background: "#facc15",
            boxShadow: "0 0 80px #fde047",
          }}
        />
        <div style={{ fontSize: 120, fontWeight: 800, letterSpacing: -4 }}>{APP_NAME}</div>
        <div style={{ fontSize: 48, marginTop: 16, fontWeight: 400 }}>{APP_TAGLINE}</div>
        <div style={{ fontSize: 32, marginTop: 40, fontWeight: 400, color: "#334155" }}>
          Şehrini seç · Hissedilen sıcaklığa göre kombin · Yağmur, rüzgâr ve UV uyarıları
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Inter", data: latin800, weight: 800, style: "normal" },
        { name: "Inter", data: latinExt800, weight: 800, style: "normal" },
        { name: "Inter", data: latin400, weight: 400, style: "normal" },
        { name: "Inter", data: latinExt400, weight: 400, style: "normal" },
      ],
    },
  );
}
