import Link from "next/link";

const reviewLinks = [
  { href: "/tools", label: "All Reviews" },
  { href: "/tools?category=IDE+Tools", label: "IDE Tools" },
  { href: "/tools?category=Developer+Tools", label: "App Builders" },
  { href: "/tools?category=Developer+Tools", label: "Dev Tools" },
  { href: "/tools?category=Productivity", label: "Productivity" },
  { href: "/tools?category=Developer+Tools", label: "AI Agents" },
];

const companyLinks = [
  { href: "/reviews", label: "About" },
  { href: "/reviews", label: "Review Process" },
  { href: "/awards", label: "Shippy Awards" },
  { href: "/submit", label: "Submit a Tool" },
];

const resourceLinks = [
  { href: "/feed.xml", label: "RSS Feed" },
  { href: "/news", label: "Newsletter" },
  { href: "/ask", label: "API" },
  { href: "/reviews", label: "Privacy Policy" },
  { href: "/reviews", label: "Terms of Service" },
];

export function SiteFooter() {
  return (
    <footer className="border-t border-gray-200 bg-white mt-16">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 py-8 sm:py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div>
            <Link href="/" className="text-xl font-bold tracking-tight text-gray-900">
              Ship <span className="text-[#6c5ce7]">or</span> Skip
            </Link>
            <p className="mt-3 text-sm text-gray-500 leading-relaxed">
              Daily AI tool reviews from a panel of expert critics.
              Three perspectives — Builder, Skeptic, and
              Futurist — so you can make informed decisions
              about which tools to adopt.
            </p>
          </div>

          {/* Reviews */}
          <div>
            <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-4">Reviews</h4>
            <ul className="space-y-2.5">
              {reviewLinks.map((link) => (
                <li key={link.label}>
                  <Link href={link.href} className="text-sm text-gray-600 hover:text-[#6366f1] transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Company */}
          <div>
            <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-4">Company</h4>
            <ul className="space-y-2.5">
              {companyLinks.map((link) => (
                <li key={link.label}>
                  <Link href={link.href} className="text-sm text-gray-600 hover:text-[#6366f1] transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Resources */}
          <div>
            <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-4">Resources</h4>
            <ul className="space-y-2.5">
              {resourceLinks.map((link) => (
                <li key={link.label}>
                  <Link href={link.href} className="text-sm text-gray-600 hover:text-[#6366f1] transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-10 pt-6 border-t border-gray-200 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-gray-400">
            &copy; {new Date().getFullYear()} Ship or Skip. All rights reserved.
          </p>
          <div className="flex items-center gap-5">
            {["Twitter / X", "LinkedIn", "GitHub", "YouTube"].map((label) => (
              <span key={label} className="text-xs text-gray-400 hover:text-gray-600 cursor-pointer transition-colors">
                {label}
              </span>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
