import { db, schema } from "@/lib/db";
import { eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const posts = await db.select().from(schema.blogPosts).where(eq(schema.blogPosts.slug, slug)).limit(1);
  if (posts.length === 0) return {};
  const post = posts[0];
  return {
    title: `${post.title} — Ship or Skip`,
    description: post.metaDescription || post.title,
    openGraph: post.thumbnailUrl ? { images: [{ url: post.thumbnailUrl }] } : undefined,
  };
}

export default async function BlogPost({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const posts = await db.select().from(schema.blogPosts).where(eq(schema.blogPosts.slug, slug)).limit(1);
  if (posts.length === 0) notFound();

  const post = posts[0];

  return (
    <article className="max-w-3xl mx-auto">
      <Link href="/blog" className="text-sm text-gray-500 hover:text-[#6366f1] transition-colors mb-6 inline-block">
        ← Back to blog
      </Link>

      {post.thumbnailUrl && (
        <img
          src={post.thumbnailUrl}
          alt={post.thumbnailAlt || post.title}
          className="w-full h-64 object-cover rounded-xl mb-6"
        />
      )}

      <div className="flex items-center gap-2 mb-3">
        {(post.tags as string[] | null)?.slice(0, 5).map((tag) => (
          <span key={tag} className="text-[11px] font-semibold text-[#5558e3] bg-[#eeeefe] rounded-full px-2.5 py-0.5 uppercase tracking-wider">
            {tag}
          </span>
        ))}
      </div>

      <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 tracking-tight leading-tight mb-3">
        {post.title}
      </h1>

      <div className="flex items-center gap-3 text-sm text-gray-500 mb-8 pb-6 border-b border-gray-100">
        <span>Ship or Skip Editorial</span>
        <span>·</span>
        <span>{new Date(post.createdAt).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}</span>
        {post.focusKeyword && (
          <>
            <span>·</span>
            <span className="text-[#6366f1]">{post.focusKeyword}</span>
          </>
        )}
      </div>

      {/* Render markdown content */}
      <div className="text-base text-gray-600 leading-relaxed whitespace-pre-wrap">
        {post.content}
      </div>

      {/* CTA */}
      <div className="mt-12 rounded-xl border border-gray-200 bg-white p-6 text-center">
        <p className="text-lg font-semibold text-gray-900 mb-2">Want the daily verdict?</p>
        <p className="text-sm text-gray-500 mb-4">We review one AI tool every day. No hype, just honest verdicts.</p>
        <Link
          href="/"
          className="inline-flex rounded-full bg-[#6366f1] hover:bg-[#5558e3] text-white px-6 py-2.5 text-sm font-semibold transition-colors"
        >
          See today&#39;s review
        </Link>
      </div>
    </article>
  );
}
