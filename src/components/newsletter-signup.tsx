"use client";

import { useState } from "react";

export function NewsletterSignup({ dark = false }: { dark?: boolean }) {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setSubmitted(true);
  };

  const inputClass = dark
    ? "flex-1 min-w-0 rounded-full bg-white/10 border border-white/15 text-white placeholder:text-gray-400 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#6366f1]"
    : "flex-1 min-w-0 rounded-full bg-white border border-gray-200 text-gray-900 placeholder:text-gray-400 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#6366f1]";

  if (submitted) {
    return (
      <p className={`text-sm ${dark ? "text-gray-200" : "text-gray-700"}`}>
        Thanks — we&apos;ll add {email} to the list.
      </p>
    );
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col sm:flex-row gap-2">
      <input
        type="email"
        required
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="you@example.com"
        className={inputClass}
      />
      <button
        type="submit"
        className="rounded-full bg-[#6366f1] hover:bg-[#5558e3] text-white px-5 py-2.5 text-sm font-semibold transition-colors"
      >
        Subscribe
      </button>
    </form>
  );
}
