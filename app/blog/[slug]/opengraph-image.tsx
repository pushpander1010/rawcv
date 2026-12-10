import { ImageResponse } from "next/og";
import { ARTICLES } from "@/data/articles";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const dynamic = "force-static";

interface ImageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return Object.keys(ARTICLES).map((slug) => ({ slug }));
}

export default async function ArticleOpenGraphImage({ params }: ImageProps) {
  const { slug } = await params;
  const article = ARTICLES[slug];
  if (!article) return new Response("Not found", { status: 404 });

  return new ImageResponse(
      (
        <div
          style={{
            width: "100%",
            height: "100%",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            background: "#ffffff",
            color: "#0f172a",
            padding: "64px 72px",
            fontFamily: "Arial, sans-serif",
            border: "12px solid #e2e8f0",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <div style={{ display: "flex", fontSize: 34, fontWeight: 700 }}>rawcv</div>
            <div style={{ display: "flex", border: "2px solid #cbd5e1", borderRadius: 999, padding: "10px 20px", fontSize: 22, color: "#475569" }}>
              {article.category}
            </div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
            <div style={{ display: "flex", width: 88, height: 8, background: "#2563eb", borderRadius: 4 }} />
            <div style={{ display: "flex", fontSize: article.title.length > 58 ? 48 : 56, lineHeight: 1.12, fontWeight: 700, letterSpacing: -1.5, maxWidth: 1020 }}>
              {article.title}
            </div>
            <div style={{ display: "flex", fontSize: 25, lineHeight: 1.4, color: "#475569", maxWidth: 980 }}>
              {article.description}
            </div>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 22, color: "#64748b" }}>
            <div style={{ display: "flex" }}>Free resume builder · ATS checker · job match</div>
            <div style={{ display: "flex" }}>www.rawcv.com</div>
          </div>
        </div>
      ),
      size
    );
}
