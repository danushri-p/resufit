"use client";

import { Suspense, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import {
  History,
  House,
  LogOut,
  Menu,
  ScanSearch,
  Settings,
  X,
  type LucideIcon,
} from "lucide-react";
import { Logo } from "@/components/Logo";
import { InstallAppButton } from "@/components/pwa/InstallAppButton";
import { STANDALONE_PATHS } from "@/lib/auth/routes";
import { signOut, useUser } from "@/lib/auth/useUser";

interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  /** For links into a view of the analyze page, e.g. ?view=cover-letter. */
  view?: string;
}

const MAIN_ITEMS: NavItem[] = [
  { href: "/home", label: "Home", icon: House },
  { href: "/analyze", label: "Analyze", icon: ScanSearch },
  { href: "/history", label: "History", icon: History },
];

const NAV_VIEWS = new Set(MAIN_ITEMS.flatMap((item) => (item.view ? [item.view] : [])));

const ITEM_CLASS =
  "flex min-h-10 items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring";

/** Desktop masthead tabs: mono small caps, with a red-pen underline on the current page. */
const TAB_CLASS =
  "relative flex h-11 items-center gap-2 whitespace-nowrap px-1 font-mono text-[0.72rem] font-medium uppercase tracking-[0.06em] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring after:absolute after:inset-x-0 after:-bottom-px after:h-[3px] after:rounded-full after:transition-colors";

function isActive(item: NavItem, pathname: string, view: string | null): boolean {
  const path = item.href.split("?")[0];
  if (path !== pathname) return false;
  if (item.view) return view === item.view;
  // The plain Analyze link is active unless a sidebar view (cover letter, interview) is open.
  return path !== "/analyze" || !view || !NAV_VIEWS.has(view);
}

function NavLinks({ view, onNavigate }: { view: string | null; onNavigate?: () => void }) {
  const pathname = usePathname();
  return (
    <ul className="grid gap-1">
      {MAIN_ITEMS.map((item) => {
        const active = isActive(item, pathname, view);
        const Icon = item.icon;
        return (
          <li key={item.href}>
            <Link
              href={item.href}
              aria-current={active ? "page" : undefined}
              onClick={onNavigate}
              className={`${ITEM_CLASS} ${
                active
                  ? "bg-sidebar-primary text-sidebar-primary-foreground"
                  : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
              }`}
            >
              <Icon aria-hidden="true" className="size-4.5 shrink-0" />
              {item.label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

function NavLinksWithView({ onNavigate }: { onNavigate?: () => void }) {
  const view = useSearchParams().get("view");
  return <NavLinks view={view} onNavigate={onNavigate} />;
}

function TabLinks({ view }: { view: string | null }) {
  const pathname = usePathname();
  return (
    <ul className="flex gap-8">
      {MAIN_ITEMS.map((item, index) => {
        const active = isActive(item, pathname, view);
        return (
          <li key={item.href}>
            <Link
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={`${TAB_CLASS} ${
                active
                  ? "text-stone-900 after:bg-indigo-600"
                  : "text-stone-600 after:bg-transparent hover:text-stone-900 hover:after:bg-stone-300"
              }`}
            >
              <span aria-hidden="true" className={active ? "text-indigo-600" : "text-stone-400"}>
                {String(index + 1).padStart(2, "0")}
              </span>
              {item.label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

function TabLinksWithView() {
  const view = useSearchParams().get("view");
  return <TabLinks view={view} />;
}

function Dateline() {
  return (
    <p className="hidden border-l border-stone-300 pl-6 font-mono text-xs uppercase tracking-[0.12em] text-stone-600 xl:block">
      The honest resume review
    </p>
  );
}

function DesktopAccount() {
  const pathname = usePathname();
  const { user } = useUser();
  const link =
    "inline-flex min-h-9 items-center gap-2 rounded-md px-2.5 text-sm font-medium text-stone-700 hover:bg-stone-100 hover:text-stone-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";
  return (
    <div className="flex items-center gap-1">
      <Link href="/data" aria-current={pathname === "/data" ? "page" : undefined} className={`${link} aria-[current=page]:text-indigo-700`}>
        <Settings aria-hidden="true" className="size-4" />
        Your data
      </Link>
      <InstallAppButton className={link} />
      {user && (
        <div className="ml-2 flex items-center gap-2 border-l border-stone-300 pl-3">
          <span
            aria-hidden="true"
            className="inline-flex size-8 items-center justify-center rounded-full bg-indigo-100 font-display text-sm font-semibold text-stone-900"
          >
            {user.name
              .split(/\s+/)
              .slice(0, 2)
              .map((part) => part.charAt(0).toUpperCase())
              .join("")}
          </span>
          <span className="max-w-40 truncate text-sm font-medium text-stone-800">{user.name}</span>
          <button
            type="button"
            onClick={() => void signOut()}
            className="inline-flex size-9 items-center justify-center rounded-md text-stone-600 hover:bg-stone-100 hover:text-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <LogOut aria-hidden="true" className="size-4" />
            <span className="sr-only">Log out</span>
          </button>
        </div>
      )}
    </div>
  );
}

function UserMenu() {
  const { user } = useUser();
  if (!user) return null;
  const initials = user.name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");
  return (
    <div className="mt-2 flex items-center gap-3 rounded-lg bg-sidebar-accent px-3 py-2.5">
      <span
        aria-hidden="true"
        className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-sidebar-primary text-sm font-semibold text-sidebar-primary-foreground"
      >
        {initials}
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold text-sidebar-accent-foreground">{user.name}</p>
        <p className="truncate text-xs text-sidebar-foreground">{user.email}</p>
      </div>
      <button
        type="button"
        onClick={() => void signOut()}
        className="inline-flex size-9 shrink-0 items-center justify-center rounded-lg text-sidebar-foreground hover:bg-sidebar-primary hover:text-sidebar-primary-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring"
      >
        <LogOut aria-hidden="true" className="size-4.5" />
        <span className="sr-only">Log out</span>
      </button>
    </div>
  );
}

function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  return (
    <>
      <nav aria-label="Main navigation" className="flex-1">
        <Suspense fallback={<NavLinks view={null} onNavigate={onNavigate} />}>
          <NavLinksWithView onNavigate={onNavigate} />
        </Suspense>
      </nav>
      <div className="grid gap-1 border-t border-sidebar-border pt-4">
        <Link
          href="/data"
          aria-current={pathname === "/data" ? "page" : undefined}
          onClick={onNavigate}
          className={`${ITEM_CLASS} ${
            pathname === "/data"
              ? "bg-sidebar-primary text-sidebar-primary-foreground"
              : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
          }`}
        >
          <Settings aria-hidden="true" className="size-4.5 shrink-0" />
          Your data
        </Link>
        <InstallAppButton
          className={`${ITEM_CLASS} text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground`}
        />
        <UserMenu />
      </div>
    </>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const pathname = usePathname();

  // The landing and account pages have their own full-width layout.
  if (STANDALONE_PATHS.includes(pathname)) {
    return (
      <div id="content" className="flex min-h-screen min-w-0 flex-col">
        {children}
      </div>
    );
  }

  return (
    <>
      <a
        href="#content"
        className="sr-only z-50 rounded-md bg-white px-4 py-2 text-sm font-medium text-stone-900 focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to content
      </a>

      <header className="sticky top-0 z-30 hidden border-b border-stone-200 bg-background/90 backdrop-blur lg:block print:hidden">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-6 px-8 pt-4 pb-3">
          <div className="flex items-center gap-6">
            <Link
              href="/home"
              aria-label="ResuFit home"
              className="inline-flex rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Logo size={30} />
            </Link>
            <Dateline />
          </div>
          <DesktopAccount />
        </div>
        <nav aria-label="Main navigation" className="mx-auto max-w-6xl overflow-x-auto overflow-y-hidden border-t border-stone-200 px-8 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <Suspense fallback={<TabLinks view={null} />}>
            <TabLinksWithView />
          </Suspense>
        </nav>
      </header>

      <div className="sticky top-0 z-30 bg-sidebar lg:hidden print:hidden">
        <div className="flex items-center justify-between gap-3 px-4 py-3">
          <Link
            href="/home"
            aria-label="ResuFit home"
            className="inline-flex min-w-0 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring"
          >
            <Logo size={28} tone="onDark" />
          </Link>
          <button
            type="button"
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            onClick={() => setMenuOpen((open) => !open)}
            className="inline-flex size-10 items-center justify-center rounded-lg text-sidebar-foreground hover:bg-sidebar-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring"
          >
            {menuOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
            <span className="sr-only">{menuOpen ? "Close menu" : "Open menu"}</span>
          </button>
        </div>
        {menuOpen && (
          <div
            id="mobile-menu"
            className="flex max-h-[calc(100vh-4rem)] flex-col gap-4 overflow-y-auto border-t border-sidebar-border px-4 pb-5 pt-3"
          >
            <SidebarContent onNavigate={() => setMenuOpen(false)} />
          </div>
        )}
      </div>

      <div id="content" className="flex min-h-screen min-w-0 flex-col print:min-h-0">
        {children}
      </div>
    </>
  );
}
