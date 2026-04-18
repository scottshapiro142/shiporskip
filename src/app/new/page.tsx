import { Hero } from "@/components/new-home/hero";
import { NewTools } from "@/components/new-home/new-tools";
import { NewsSection } from "@/components/new-home/news-section";
import { NewHomeLayout } from "@/components/new-home/new-home-layout";
import { getLatestToolsForNewHome, getLatestNewsForNewHome } from "@/lib/db/queries";

// Force dynamic rendering to fetch fresh data
export const dynamic = 'force-dynamic';

export default async function NewHomePage() {
  const [tools, articles] = await Promise.all([
    getLatestToolsForNewHome(),
    getLatestNewsForNewHome(),
  ]);

  return (
    <NewHomeLayout>
      <Hero />
      <NewTools tools={tools} />
      <NewsSection articles={articles} />
    </NewHomeLayout>
  );
}
