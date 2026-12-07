import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";
import { ORG } from "@/lib/org-facts";

export const OG_SIZE = { width: 1200, height: 630 } as const;
export const OG_CONTENT_TYPE = "image/png";

const NAVY = "#1a2744";
const GOLD = "#c9913d";

let logoCache: string | undefined;
async function logoDataUri(): Promise<string> {
  logoCache ??= `data:image/png;base64,${(
    await readFile(path.join(process.cwd(), "public", "android-chrome-512x512.png"))
  ).toString("base64")}`;
  return logoCache;
}

/** Branded 1200x630 share card: navy ground, gold rule, logo, kicker and title. */
export async function ogCard({ title, kicker }: { title: string; kicker?: string }) {
  const logo = await logoDataUri();
  const size = title.length > 70 ? 54 : title.length > 40 ? 64 : 76;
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
          background: `linear-gradient(135deg, ${NAVY} 0%, #0f1830 100%)`,
          color: "white",
          borderBottom: `14px solid ${GOLD}`,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
          {/* eslint-disable-next-line @next/next/no-img-element -- next/og renders this element, not the browser */}
          <img src={logo} width={96} height={96} alt="" />
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ fontSize: 30, fontWeight: 700, letterSpacing: 1 }}>{ORG.name}</div>
            <div style={{ fontSize: 22, color: GOLD }}>{`UN ECOSOC consultative status · Reg. ${ORG.registrationNumber}`}</div>
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          {kicker ? (
            <div style={{ fontSize: 26, color: GOLD, textTransform: "uppercase", letterSpacing: 4 }}>{kicker}</div>
          ) : null}
          <div style={{ fontSize: size, fontWeight: 700, lineHeight: 1.1 }}>{title}</div>
        </div>
        <div style={{ fontSize: 24, color: "rgba(255,255,255,0.7)" }}>yifww.org</div>
      </div>
    ),
    { ...OG_SIZE },
  );
}
