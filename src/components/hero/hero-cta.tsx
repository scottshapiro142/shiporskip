import { ArrowRight } from 'lucide-react';
import Link from 'next/link';

interface HeroCTAProps {
  href: string;
  children: React.ReactNode;
  onClick?: () => void;
}

export function HeroCTA({ href, children, onClick }: HeroCTAProps) {
  return (
    <Link
      href={href}
      onClick={onClick}
      className="group inline-flex items-center gap-1.5 rounded-md bg-foreground text-background px-6 py-3 text-sm font-medium hover:bg-foreground/90 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
    >
      {children}
      <ArrowRight className="size-3.5 group-hover:translate-x-0.5 transition-transform" />
    </Link>
  );
}
