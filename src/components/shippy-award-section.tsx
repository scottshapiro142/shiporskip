"use client";

import { useState } from "react";
import { Check, Copy, Trophy } from "lucide-react";

const BASE_URL = "https://ship-or-skip-kappa.vercel.app";

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);

  return (
    <button
      onClick={() => {
        navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }}
      className="shrink-0 text-xs text-muted-foreground hover:text-foreground transition-colors flex items-center gap-1"
    >
      {copied ? <Check className="size-3" /> : <Copy className="size-3" />}
      {copied ? "Copied" : "Copy"}
    </button>
  );
}

export function ShippyAwardSection({
  toolName,
  slug,
  shipCount,
  totalReviews,
  awardYear,
}: {
  toolName: string;
  slug: string;
  shipCount: number;
  totalReviews: number;
  awardYear: number;
}) {
  const [activeTab, setActiveTab] = useState<"html" | "markdown" | "url">("html");

  const badgeUrl = `${BASE_URL}/api/og/award/${slug}`;
  const toolUrl = `${BASE_URL}/tool/${slug}`;

  const embedHtml = `<a href="${toolUrl}"><img src="${badgeUrl}" alt="Shippy Award ${awardYear} - ${toolName}" width="600" /></a>`;
  const embedMarkdown = `[![Shippy Award ${awardYear} - ${toolName}](${badgeUrl})](${toolUrl})`;

  const tweetText = encodeURIComponent(
    `${toolName} earned the Shippy Award ${awardYear} on @ShipOrSkip! ${shipCount}/${totalReviews} reviewers shipped it.`,
  );
  const tweetUrl = `https://twitter.com/intent/tweet?text=${tweetText}&url=${encodeURIComponent(toolUrl)}`;

  const tabs = [
    { key: "html" as const, label: "HTML" },
    { key: "markdown" as const, label: "Markdown" },
    { key: "url" as const, label: "Image URL" },
  ];

  const snippets = {
    html: embedHtml,
    markdown: embedMarkdown,
    url: badgeUrl,
  };

  return (
    <section className="mb-8">
      <h2 className="text-sm font-mono text-foreground uppercase tracking-widest mb-4 flex items-center gap-2">
        <Trophy className="size-4 text-amber-500" />
        Shippy Award
      </h2>

      <div className="rounded-lg border border-amber-500/30 bg-card p-4 space-y-4">
        {/* Badge preview */}
        <div className="rounded-lg overflow-hidden border border-border">
          <img
            src={`/api/og/award/${slug}`}
            alt={`Shippy Award ${awardYear} - ${toolName}`}
            className="w-full"
          />
        </div>

        {/* Embed tabs */}
        <div>
          <div className="flex gap-1 mb-2">
            {tabs.map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`text-xs px-3 py-1.5 rounded transition-colors ${
                  activeTab === tab.key
                    ? "bg-muted text-foreground font-medium"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex items-start gap-2 rounded-md bg-muted/50 border border-border p-3">
            <code className="flex-1 text-xs text-muted-foreground break-all font-mono leading-relaxed">
              {snippets[activeTab]}
            </code>
            <CopyButton text={snippets[activeTab]} />
          </div>
        </div>

        {/* Share on X */}
        <a
          href={tweetUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 text-sm font-medium bg-foreground text-background px-4 py-2 rounded-md hover:opacity-90 transition-opacity"
        >
          Share on X
        </a>
      </div>
    </section>
  );
}
