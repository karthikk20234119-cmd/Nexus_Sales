import { ReactNode } from "react";
import { useLocation } from "react-router-dom";
import { MobileNav } from "./MobileNav";
import { DesktopSidebar } from "./DesktopSidebar";
import { TopHeader } from "./TopHeader";
import { useAuthStore } from "@/stores/auth-store";

interface AppLayoutProps {
  children: ReactNode;
}

export function AppLayout({ children }: AppLayoutProps) {
  const { isAuthenticated } = useAuthStore();
  const location = useLocation();

  const isAuthPage =
    location.pathname.startsWith("/login") ||
    location.pathname.startsWith("/forgot-password");

  if (isAuthPage || !isAuthenticated) {
    return <>{children}</>;
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-slate-950 text-gray-900 dark:text-white">
      <DesktopSidebar />
      <div className="lg:ml-64 flex flex-col min-h-screen">
        <TopHeader />
        <main className="flex-1 p-4 pb-24 lg:pb-4 overflow-auto">
          {children}
        </main>
        <MobileNav />
      </div>
    </div>
  );
}
