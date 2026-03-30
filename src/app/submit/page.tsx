"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";

export default function SubmitPage() {
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const form = e.currentTarget;
    const data = {
      name: (form.elements.namedItem("name") as HTMLInputElement).value,
      url: (form.elements.namedItem("url") as HTMLInputElement).value,
      category: (form.elements.namedItem("category") as HTMLInputElement).value,
      reason: (form.elements.namedItem("why") as HTMLTextAreaElement).value,
      email: (form.elements.namedItem("email") as HTMLInputElement).value,
    };

    try {
      const res = await fetch("/api/submissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Failed to submit");
      }

      setSubmitted(true);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto space-y-10">
      <section className="pt-8">
        <p className="text-sm font-mono text-muted-foreground uppercase tracking-widest mb-3">
          Submit a Tool
        </p>
        <h1 className="text-3xl font-bold tracking-tight">
          Know an AI tool worth reviewing?
        </h1>
        <p className="mt-3 text-muted-foreground leading-relaxed">
          Submit it and our panel of AI critics will give their verdict. We
          review one tool per day — the most requested tools get prioritized.
        </p>
      </section>

      {submitted ? (
        <div className="rounded-lg border border-border bg-card p-8 text-center">
          <p className="text-2xl font-bold mb-2">Submitted</p>
          <p className="text-muted-foreground">
            We&apos;ll review your submission and add it to the queue. Follow{" "}
            <a
              href="https://x.com/scottshapiro__"
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:underline"
            >
              @scottshapiro__
            </a>{" "}
            for daily reviews.
          </p>
          <Button
            variant="outline"
            className="mt-4"
            onClick={() => setSubmitted(false)}
          >
            Submit another
          </Button>
        </div>
      ) : (
        <form className="space-y-5" onSubmit={handleSubmit}>
          <div className="space-y-2">
            <Label htmlFor="name">Tool name</Label>
            <Input
              id="name"
              name="name"
              placeholder="e.g. Cursor, Bolt.new, ElevenLabs"
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="url">Website URL</Label>
            <Input
              id="url"
              name="url"
              type="url"
              placeholder="https://..."
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="category">Category</Label>
            <Input
              id="category"
              name="category"
              placeholder="e.g. Developer Tools, Audio, Design, No-Code"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="why">
              Why should we review this?{" "}
              <span className="text-muted-foreground font-normal">
                (optional)
              </span>
            </Label>
            <Textarea
              id="why"
              name="why"
              placeholder="What makes this tool interesting? Is it new, underrated, overhyped?"
              rows={3}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="email">
              Your email{" "}
              <span className="text-muted-foreground font-normal">
                (optional — we&apos;ll notify you when reviewed)
              </span>
            </Label>
            <Input
              id="email"
              name="email"
              type="email"
              placeholder="you@example.com"
            />
          </div>
          {error && (
            <p className="text-sm text-destructive">{error}</p>
          )}
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? "Submitting..." : "Submit for review"}
          </Button>
        </form>
      )}
    </div>
  );
}
