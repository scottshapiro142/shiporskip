import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Ship or Skip - AI Tool Reviews",
  description: "Discover the best AI tools with honest reviews from expert panelists.",
};

export default function NewLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <div className="force-light-mode">{children}</div>;
}
