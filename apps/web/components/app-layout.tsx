"use client";

import { Button } from "@workspace/ui/components/button";
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@workspace/ui/components/sidebar";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { usePathname } from "next/navigation";
import * as React from "react";
import { AppSidebar } from "./app-sidebar";
import { OrganizationSwitcher } from "./organization-switcher";
import { TeamSelector } from "./team-selector";

// Memoized header to prevent re-renders
const AppHeader = React.memo(function AppHeader() {
  const { theme, setTheme } = useTheme();

  return (
    <header className="flex h-16 items-center gap-4 border-b border-border bg-background px-4 lg:px-6">
      <SidebarTrigger />

      <div className="flex flex-1 items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <OrganizationSwitcher />
          <TeamSelector />
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          >
            <Sun className="h-5 w-5 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
            <Moon className="absolute h-5 w-5 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
            <span className="sr-only">Toggle theme</span>
          </Button>
        </div>
      </div>
    </header>
  );
});

// Stable sidebar layout that doesn't re-render on navigation
const SidebarLayout = React.memo(function SidebarLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <AppHeader />
        {/* Page content */}
        <main className="flex-1 overflow-y-auto p-4 lg:p-6">{children}</main>
      </SidebarInset>
    </SidebarProvider>
  );
});

export function AppLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  // Don't show sidebar on onboarding page
  const isOnboarding = React.useMemo(
    () => pathname?.startsWith("/onboarding"),
    [pathname]
  );

  if (isOnboarding) {
    return <>{children}</>;
  }

  return <SidebarLayout>{children}</SidebarLayout>;
}
