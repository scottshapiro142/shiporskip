import { Sidebar } from "./sidebar";
import { MobileHeader } from "./mobile-header";

interface NewHomeLayoutProps {
  children: React.ReactNode;
}

export function NewHomeLayout({ children }: NewHomeLayoutProps) {
  return (
    <div className="min-h-screen bg-[#f8fafc]">
      {/* Mobile header */}
      <MobileHeader />

      {/* Desktop sidebar */}
      <Sidebar />

      {/* Main content area */}
      <main className="lg:ml-[260px] pt-14 lg:pt-0">
        {children}
      </main>
    </div>
  );
}
