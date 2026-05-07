import { db, schema } from "@/lib/db";
import { desc, eq } from "drizzle-orm";
import Link from "next/link";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Blog — Ship or Skip",
  description: "Weekly trends, analysis, and insights from the Ship or Skip AI tool review panel.",
};

export default async function BlogPage() {
  const posts = await db
    .select()
    .from(schema.blogPosts)
    .where(eq(schema.blogPosts.status, "published"))
    .orderBy(desc(schema.blogPosts.createdAt));

  return (
    <div className="max-w-3xl mx-auto">
      <div className="mb-8">
        <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-widest mb-1.5">Blog</p>
        <h1 className="text-2xl sm:text-4xl font-bold text-gray-900 tracking-tight">Insights & Analysis</h1>
        <p className="text-[15px] text-gray-500 mt-2">
          Weekly trends, connections, and hot takes from the Ship or Skip panel.
        </p>
      </div>

      {posts.length === 0 ? (
        <div className="rounded-xl border border-gray-200 bg-white p-12 text-center">
          <p className="text-gray-500">No blog posts yet. Check back after the first weekly roundup.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {posts.map((post) => (
            <Link
              key={post.slug}
              href={`/blog/${post.slug}`}
              className="group block rounded-xl border border-gray-200 bg-white p-5 hover:border-gray-300 hover:shadow-md transition-all"
            >
              {post.thumbnailUrl && (
                <img
                  src={post.thumbnailUrl}
                  alt={post.thumbnailAlt || post.title}
                  className="w-full h-48 object-cover rounded-lg mb-4"
                />
              )}
              <div className="flex items-center gap-2 mb-2">
                {(post.tags as string[] | null)?.slice(0, 3).map((tag) => (
                  <span key={tag} className="text-[11px] font-semibold text-[#5558e3] bg-[#eeeefe] rounded-full px-2.5 py-0.5 uppercase tracking-wider">
                    {tag}
                  </span>
                ))}
                <span className="text-xs text-gray-400 ml-auto">
                  {new Date(post.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                </span>
              </div>
              <h2 className="text-lg font-semibold text-gray-900 group-hover:text-[#6366f1] transition-colors leading-snug">
                {post.title}
              </h2>
              {post.metaDescription && (
                <p className="text-sm text-gray-500 mt-1.5 leading-relaxed line-clamp-2">
                  {post.metaDescription}
                </p>
              )}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
