import { NextResponse } from "next/server";
import { db, schema } from "@/lib/db";

/**
 * Ingest endpoint for Arvow webhook (via Zapier).
 *
 * Arvow sends: id, title, html, markdown, tags[], thumbnail_url,
 * thumbnail_alt, meta_description, focus_keyword, language, campaign_id,
 * campaign_name, batch_id
 *
 * Zapier forwards the relevant fields to this endpoint.
 */
export async function POST(request: Request) {
  // Verify secret (set BLOG_INGEST_SECRET in env)
  const secret = request.headers.get("x-secret") || request.headers.get("authorization");
  if (secret !== process.env.BLOG_INGEST_SECRET && secret !== `Bearer ${process.env.BLOG_INGEST_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();

    const {
      id: arvowId,
      title,
      markdown,
      html,
      tags,
      thumbnail_url,
      thumbnail_alt,
      meta_description,
      focus_keyword,
    } = body;

    if (!title || !markdown) {
      return NextResponse.json({ error: "title and markdown are required" }, { status: 400 });
    }

    // Generate slug from title
    const slug = title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 120);

    // Get current week start for grouping
    const now = new Date();
    const day = now.getDay();
    const diff = now.getDate() - day + (day === 0 ? -6 : 1);
    const monday = new Date(now);
    monday.setDate(diff);
    const weekStart = monday.toISOString().split("T")[0];

    await db.insert(schema.blogPosts).values({
      slug,
      title,
      content: markdown,
      contentHtml: html || null,
      metaDescription: meta_description || null,
      focusKeyword: focus_keyword || null,
      tags: tags || null,
      thumbnailUrl: thumbnail_url || null,
      thumbnailAlt: thumbnail_alt || null,
      arvowId: arvowId ? String(arvowId) : null,
      weekStart,
      status: "published",
    });

    const url = `https://shiporskip.io/blog/${slug}`;

    return NextResponse.json({ url, slug, success: true });
  } catch (error: any) {
    // Handle duplicate slug
    if (error?.code === "23505") {
      return NextResponse.json({ error: "Article already exists" }, { status: 409 });
    }
    console.error("[blog/ingest] Error:", error);
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}
