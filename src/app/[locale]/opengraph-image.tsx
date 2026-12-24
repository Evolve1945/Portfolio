import { ImageResponse } from "next/og";
import { getTranslations } from "next-intl/server";
import { site } from "@/data/site";

export const alt = site.name;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** The picture shown when a link to the site is shared. Its words are those of the home page. */
export default async function ShareImage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "home" });
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#3f3063", color: "#f5f2f9" }}>
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 72 }}>
          <div style={{ fontSize: 40 }}>{site.name}</div>
          <div style={{ fontSize: 76, lineHeight: 1.12, letterSpacing: -2 }}>{t("tagline")}</div>
          <div style={{ fontSize: 30, color: "#e6c48f" }}>{t("status")}</div>
        </div>
        <div style={{ width: 150, display: "flex", flexDirection: "column" }}>
          <div style={{ height: 210, background: "#7360b8", marginLeft: 50 }} />
          <div style={{ height: 210, background: "#cdc0e6", marginLeft: 0 }} />
          <div style={{ height: 210, background: "#7360b8", marginLeft: 80 }} />
        </div>
      </div>
    ),
    size,
  );
}
