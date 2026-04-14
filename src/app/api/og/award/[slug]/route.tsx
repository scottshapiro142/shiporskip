import { ImageResponse } from "next/og";
import { getToolBySlug } from "@/lib/db/queries";
import { db, schema } from "@/lib/db";
import { eq, desc } from "drizzle-orm";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

export const runtime = "edge";

interface AwardData {
  weekStart: string;
  year: number;
  displayTitle: string | null;
  panelistQuotes: { reviewerName: string; quote: string }[];
  featured: boolean;
}

export async function GET(
  request: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;
  const tool = await getToolBySlug(slug);

  if (!tool) {
    return new Response("Tool not found", { status: 404 });
  }

  // Look up Shippy Award for this tool
  let awardData: AwardData | null = null;
  try {
    const host = request.headers.get("host") || "localhost:3000";
    const protocol = host.includes("localhost") ? "http" : "https";
    const trophyUrl = `${protocol}://${host}/shippy-award.png`;

    // Note: We can't query database in edge runtime, so we'll use a simplified version
    // that works for most cases. For production, we'd query the awards API.
    // For now, we'll render a basic award for any Ship tool.

    const shipCount = tool.reviews.filter((r) => r.verdict === "ship").length;
    const totalReviews = tool.reviews.length;
    const name = tool.name;
    let fontSize = 42;
    if (name.length > 20) fontSize = 32;
    if (name.length > 30) fontSize = 24;

    return new ImageResponse(
      (
        <div
          style={{
            width: "100%",
            height: "100%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: "#ffffff",
            fontFamily: "system-ui, sans-serif",
            position: "relative",
          }}
        >
          {/* Trophy image */}
          <img
            src={trophyUrl}
            width={630}
            height={630}
            style={{
              objectFit: "contain",
            }}
          />

          {/* Tool name overlaid on the white blank area */}
          <div
            style={{
              position: "absolute",
              bottom: "47px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: "320px",
              height: "55px",
            }}
          >
            <div
              style={{
                fontSize: `${fontSize}px`,
                fontWeight: 800,
                color: "#8B6914",
                textAlign: "center",
                lineHeight: 1,
              }}
            >
              {name}
            </div>
          </div>
        </div>
      ),
      {
        width: 630,
        height: 630,
        headers: {
          "Cache-Control": "public, max-age=86400, s-maxage=604800",
        },
      },
    );
  } catch (error) {
    return new Response(`Error: ${String(error)}`, { status: 500 });
  }
}
