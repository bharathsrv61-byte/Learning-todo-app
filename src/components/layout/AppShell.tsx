"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  LayoutDashboard,
  Map as MapIcon,
  CalendarCheck,
  ListTodo,
  Calendar,
  GitFork,
  FolderKanban,
  Sigma,
  FileSpreadsheet,
  Library,
  NotebookPen,
  RefreshCw,
  Bot,
  Timer,
  BarChart3,
  Trophy,
  Settings,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Sun,
  Moon,
  Menu,
  X,
  Sparkles,
} from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { cn } from "@/lib/utils";
import { calculateDashboardMetrics } from "@/lib/calculations";
import { CommandPalette } from "./CommandPalette";
import { Skeleton } from "@/components/ui/primitives";

const NAV_ITEMS = [
  { label: "Dashboard", href: "/", icon: LayoutDashboard },
  { label: "My Roadmap", href: "/roadmap", icon: MapIcon },
  { label: "Today's Tasks", href: "/today", icon: CalendarCheck },
  { label: "All Tasks", href: "/tasks", icon: ListTodo },
  { label: "Learning Calendar", href: "/calendar", icon: Calendar },
  { label: "Skill Tree", href: "/skill-tree", icon: GitFork },
  { label: "Projects", href: "/projects", icon: FolderKanban },
  { label: "AI Mathematics", href: "/math", icon: Sigma },
  { label: "Research Papers", href: "/papers", icon: FileSpreadsheet },
  { label: "Learning Resources", href: "/resources", icon: Library },
  { label: "My Notes", href: "/notes", icon: NotebookPen },
  { label: "Revision Center", href: "/revision", icon: RefreshCw },
  { label: "AI Mentor", href: "/mentor", icon: Bot },
  { label: "Focus Timer", href: "/timer", icon: Timer },
  { label: "Analytics", href: "/analytics", icon: BarChart3 },
  { label: "Achievements", href: "/achievements", icon: Trophy },
  { label: "Settings", href: "/settings", icon: Settings },
] as const;

const MOBILE_TABS = [
  { label: "Home", href: "/", icon: LayoutDashboard },
  { label: "Today", href: "/today", icon: CalendarCheck },
  { label: "Tasks", href: "/tasks", icon: ListTodo },
  { label: "Timer", href: "/timer", icon: Timer },
  { label: "Mentor", href: "/mentor", icon: Bot },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(() => new QueryClient());
  const pathname = usePathname();
  const { data, hydrated, init, updateSettings, setCommandPaletteOpen } = useAppStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    void init();
  }, [init]);

  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {
        // Ignore service worker registration errors in dev
      });
    }
  }, []);

  const collapsed = data?.settings.sidebarCollapsed ?? false;
  const theme = data?.settings.theme ?? "dark";
  const metrics = data ? calculateDashboardMetrics(data) : null;

  return (
    <QueryClientProvider client={queryClient}>
      <div className="flex min-h-screen bg-background text-foreground">
        {/* Desktop Sidebar */}
        <aside
          className={cn(
            "hidden md:flex flex-col border-r border-border bg-card/70 backdrop-blur-xl transition-all duration-200 sticky top-0 h-screen shrink-0",
            collapsed ? "w-[68px]" : "w-[248px]"
          )}
        >
          {/* Brand Header */}
          <div className="flex h-14 items-center justify-between border-b border-border px-3">
            {!collapsed && (
              <Link href="/" className="flex items-center gap-2.5 min-w-0">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-[#8B5CF6] to-[#06B6D4] text-white shadow-sm">
                  <Sparkles className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <div className="truncate text-sm font-semibold tracking-tight">AI Mastery 365</div>
                  <div className="truncate text-[10px] text-muted">Personal AI OS</div>
                </div>
              </Link>
            )}
            <button
              type="button"
              onClick={() => updateSettings({ sidebarCollapsed: !collapsed })}
              aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              className="rounded-lg p-1.5 text-muted hover:bg-card-elevated hover:text-foreground transition-colors mx-auto md:mx-0"
            >
              {collapsed ? (
                <PanelLeftOpen className="h-4 w-4" />
              ) : (
                <PanelLeftClose className="h-4 w-4" />
              )}
            </button>
          </div>

          {/* Nav Links */}
          <nav className="flex-1 overflow-y-auto px-2 py-3 space-y-0.5" aria-label="Primary navigation">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive =
                item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  title={collapsed ? item.label : undefined}
                  className={cn(
                    "flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] font-medium transition-all",
                    isActive
                      ? "bg-[#8B5CF6]/15 text-[#A78BFA] border border-[#8B5CF6]/25 shadow-sm"
                      : "text-muted hover:bg-card-elevated hover:text-foreground border border-transparent",
                    collapsed && "justify-center px-0"
                  )}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  {!collapsed && <span className="truncate">{item.label}</span>}
                </Link>
              );
            })}
          </nav>

          {/* User Profile Footer */}
          <div className="border-t border-border p-3">
            {collapsed ? (
              <div
                title={`${data?.profile.name ?? "Bharath M"} · ${data?.profile.targetRole ?? "Full Stack AI Engineer"}`}
                className="mx-auto flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-[#8B5CF6] to-[#06B6D4] text-xs font-bold text-white"
              >
                BM
              </div>
            ) : (
              <div className="rounded-lg border border-border bg-card-elevated/60 p-2.5">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#8B5CF6] to-[#06B6D4] text-xs font-bold text-white">
                    BM
                  </div>
                  <div className="min-w-0">
                    <div className="truncate text-xs font-semibold text-foreground">
                      {data?.profile.name ?? "Bharath M"}
                    </div>
                    <div className="truncate text-[11px] text-[#06B6D4]">
                      {data?.profile.targetRole ?? "Full Stack AI Engineer"}
                    </div>
                  </div>
                </div>
                <div className="mt-2 space-y-0.5 text-[10px] text-muted border-t border-border/60 pt-2">
                  <div className="truncate">{data?.profile.specialization ?? "Agentic AI and Generative AI"}</div>
                  <div className="flex justify-between">
                    <span>{data?.profile.learningDurationDays ?? 365} Days</span>
                    <span>{Math.round((data?.profile.dailyTargetMinutes ?? 180) / 60)} Hours/day</span>
                  </div>
                  {metrics && (
                    <div className="flex justify-between text-[#A78BFA] font-medium pt-0.5">
                      <span>Lv.{metrics.currentLevel.level} {metrics.currentLevel.title}</span>
                      <span>{metrics.totalXp} XP</span>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </aside>

        {/* Main Content Column */}
        <div className="flex flex-1 flex-col min-w-0 pb-16 md:pb-0">
          {/* Top Bar */}
          <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-3 border-b border-border bg-background/85 px-4 backdrop-blur-md">
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Open navigation menu"
                className="rounded-lg p-1.5 text-muted hover:bg-card-elevated hover:text-foreground md:hidden"
              >
                <Menu className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={() => setCommandPaletteOpen(true)}
                className="flex h-9 w-48 sm:w-72 items-center justify-between rounded-lg border border-border bg-card px-3 text-xs text-muted hover:border-[#8B5CF6]/40 hover:text-foreground transition-colors"
              >
                <span className="flex items-center gap-2 truncate">
                  <Search className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">Search topics, tasks, notes...</span>
                </span>
                <kbd className="hidden sm:inline-flex items-center rounded border border-border bg-card-elevated px-1.5 py-0.5 text-[10px] font-mono">
                  Ctrl+K
                </kbd>
              </button>
            </div>

            <div className="flex items-center gap-2">
              {metrics && (
                <div className="hidden lg:flex items-center gap-3 rounded-lg border border-border bg-card px-3 py-1.5 text-xs">
                  <span className="text-muted">
                    Streak: <strong className="text-foreground">{metrics.currentStreak}d</strong>
                  </span>
                  <span className="h-3 w-px bg-border" />
                  <span className="text-muted">
                    Progress:{" "}
                    <strong className="text-[#8B5CF6]">{metrics.overallProgressPercent}%</strong>
                  </span>
                  <span className="h-3 w-px bg-border" />
                  <span className="text-muted">
                    XP: <strong className="text-[#06B6D4]">{metrics.totalXp}</strong>
                  </span>
                </div>
              )}

              <Link
                href="/timer"
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border bg-card px-3 text-xs font-medium text-foreground hover:bg-card-elevated transition-colors"
              >
                <Timer className="h-3.5 w-3.5 text-[#06B6D4]" />
                <span className="hidden sm:inline">Focus</span>
              </Link>

              <button
                type="button"
                onClick={() => updateSettings({ theme: theme === "dark" ? "light" : "dark" })}
                aria-label="Toggle dark/light theme"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-card text-muted hover:text-foreground hover:bg-card-elevated transition-colors"
              >
                {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              </button>
            </div>
          </header>

          {/* Page Content */}
          <main className="flex-1 p-4 md:p-6 max-w-[1600px] w-full mx-auto">
            {!hydrated || !data ? (
              <div className="space-y-4">
                <Skeleton className="h-16 w-full" />
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <Skeleton className="h-28" />
                  <Skeleton className="h-28" />
                  <Skeleton className="h-28" />
                  <Skeleton className="h-28" />
                </div>
                <Skeleton className="h-80 w-full" />
              </div>
            ) : (
              children
            )}
          </main>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 flex md:hidden bg-black/70 backdrop-blur-sm">
            <div className="flex w-72 flex-col bg-card border-r border-border h-full p-3">
              <div className="flex items-center justify-between pb-3 border-b border-border">
                <span className="font-semibold text-sm">AI Mastery 365</span>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close navigation menu"
                  className="rounded-lg p-1 text-muted hover:text-foreground"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <nav className="flex-1 overflow-y-auto py-3 space-y-1">
                {NAV_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const isActive =
                    item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className={cn(
                        "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium",
                        isActive
                          ? "bg-[#8B5CF6]/15 text-[#A78BFA]"
                          : "text-muted hover:bg-card-elevated hover:text-foreground"
                      )}
                    >
                      <Icon className="h-4 w-4" />
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
              </nav>
            </div>
            <div className="flex-1" onClick={() => setMobileMenuOpen(false)} />
          </div>
        )}

        {/* Mobile Bottom Navigation */}
        <nav
          className="fixed bottom-0 left-0 right-0 z-40 flex h-14 items-center justify-around border-t border-border bg-card/95 backdrop-blur-md md:hidden"
          aria-label="Mobile quick navigation"
        >
          {MOBILE_TABS.map((tab) => {
            const Icon = tab.icon;
            const active = tab.href === "/" ? pathname === "/" : pathname.startsWith(tab.href);
            return (
              <Link
                key={tab.href}
                href={tab.href}
                className={cn(
                  "flex flex-col items-center justify-center gap-0.5 px-3 py-1 text-[10px] font-medium",
                  active ? "text-[#8B5CF6]" : "text-muted"
                )}
              >
                <Icon className="h-4 w-4" />
                <span>{tab.label}</span>
              </Link>
            );
          })}
        </nav>

        <CommandPalette />
      </div>
    </QueryClientProvider>
  );
}
