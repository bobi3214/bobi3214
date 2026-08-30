"use client";

import Link from "next/link";
import {
  ChevronDown,
  LayoutDashboard,
  Menu,
  Settings,
  UserRound,
  X,
} from "lucide-react";
import { useState } from "react";
import { Logo } from "@/components/logo";
import { LogoutButton } from "@/components/logout-button";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { NotificationBell } from "@/features/notifications/components/notification-bell";

const links = [
  { href: "/explore", label: "Explore" },
  { href: "/map", label: "Map" },
  { href: "/recommendations", label: "For you" },
  { href: "/become-a-host", label: "Become a host" },
  { href: "/help", label: "Help" },
];
export function Navbar({
  user,
}: {
  user?: {
    name?: string | null;
    username?: string | null;
    role?: string;
  } | null;
}) {
  const [open, setOpen] = useState(false);
  const initials =
    user?.name
      ?.split(" ")
      .map((part) => part[0])
      .join("")
      .slice(0, 2)
      .toUpperCase() || "AT";
  return (
    <header className="border-border/70 bg-background/90 sticky top-0 z-50 border-b backdrop-blur-xl">
      <div className="mx-auto flex h-18 max-w-7xl items-center justify-between px-5 sm:px-8">
        <Logo />
        <nav
          className="hidden items-center gap-6 lg:flex"
          aria-label="Primary navigation"
        >
          {links
            .filter(
              (link) => link.href !== "/become-a-host" || user?.role !== "HOST",
            )
            .map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="text-muted-foreground hover:text-foreground text-sm font-medium transition-colors"
              >
                {link.label}
              </Link>
            ))}
        </nav>
        <div className="hidden items-center gap-2 lg:flex">
          <ThemeToggle />
          {user ? (
            <>
              <NotificationBell />
              {user.role === "HOST" && (
                <Link
                  href="/host/dashboard"
                  className={cn(
                    buttonVariants({ variant: "ghost", size: "sm" }),
                  )}
                >
                  Host Dashboard
                </Link>
              )}
              <Link
                href="/dashboard"
                className={cn(buttonVariants({ variant: "ghost", size: "sm" }))}
              >
                Dashboard
              </Link>
              <details className="group relative">
                <summary className="border-border bg-card focus-visible:ring-ring flex cursor-pointer list-none items-center gap-2 rounded-full border p-1 pr-3 text-sm font-semibold focus-visible:ring-2 focus-visible:outline-none">
                  <span className="bg-secondary text-secondary-foreground grid size-8 place-items-center rounded-full text-xs">
                    {initials}
                  </span>
                  <span className="max-w-28 truncate">
                    {user.name ?? "Member"}
                  </span>
                  <ChevronDown className="size-3.5 transition-transform group-open:rotate-180" />
                </summary>
                <div className="border-border bg-card absolute right-0 mt-2 w-48 rounded-2xl border p-2 shadow-xl">
                  {user.username && (
                    <Link
                      href={`/u/${user.username}`}
                      className="hover:bg-muted flex items-center gap-2 rounded-xl px-3 py-2 text-sm"
                    >
                      <UserRound className="size-4" /> View public profile
                    </Link>
                  )}
                  <Link
                    href="/profile/edit"
                    className="hover:bg-muted flex items-center gap-2 rounded-xl px-3 py-2 text-sm"
                  >
                    <Settings className="size-4" /> Edit profile
                  </Link>
                  <Link
                    href="/dashboard"
                    className="hover:bg-muted flex items-center gap-2 rounded-xl px-3 py-2 text-sm"
                  >
                    <LayoutDashboard className="size-4" /> Dashboard
                  </Link>
                  <Link
                    href="/settings"
                    className="hover:bg-muted flex items-center gap-2 rounded-xl px-3 py-2 text-sm"
                  >
                    <Settings className="size-4" /> Settings
                  </Link>
                  <div className="border-border mt-1 border-t pt-1">
                    <LogoutButton />
                  </div>
                </div>
              </details>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className={cn(buttonVariants({ variant: "ghost", size: "sm" }))}
              >
                Log in
              </Link>
              <Link
                href="/register"
                className={cn(buttonVariants({ size: "sm" }))}
              >
                Sign up
              </Link>
            </>
          )}
        </div>
        <div className="flex items-center gap-1 lg:hidden">
          <ThemeToggle />
          <Button
            variant="ghost"
            size="icon"
            aria-label="Toggle navigation"
            aria-expanded={open}
            aria-controls="mobile-navigation"
            onClick={() => setOpen(!open)}
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </Button>
        </div>
      </div>
      {open && (
        <nav
          id="mobile-navigation"
          className="border-border bg-background border-t px-5 py-5 lg:hidden"
          aria-label="Mobile navigation"
        >
          <div className="mx-auto flex max-w-7xl flex-col gap-1">
            {links
              .filter(
                (link) =>
                  link.href !== "/become-a-host" || user?.role !== "HOST",
              )
              .map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setOpen(false)}
                  className="hover:bg-muted rounded-xl px-3 py-3 font-medium"
                >
                  {link.label}
                </Link>
              ))}
            <div className="border-border my-3 border-t" />
            {user ? (
              <>
                <Link
                  href="/notifications"
                  onClick={() => setOpen(false)}
                  className="hover:bg-muted rounded-xl px-3 py-3 font-medium"
                >
                  Notifications
                </Link>
                <div className="text-muted-foreground mb-2 flex items-center gap-3 px-3 text-sm">
                  <span className="bg-secondary text-secondary-foreground grid size-9 place-items-center rounded-full font-bold">
                    {initials}
                  </span>
                  {user.name ?? "Member"}
                </div>
                <Link
                  href="/dashboard"
                  onClick={() => setOpen(false)}
                  className={cn(buttonVariants(), "mt-2")}
                >
                  Dashboard
                </Link>
                {user.role === "HOST" && (
                  <Link
                    href="/host/dashboard"
                    onClick={() => setOpen(false)}
                    className="hover:bg-muted rounded-xl px-3 py-3 font-medium"
                  >
                    Host Dashboard
                  </Link>
                )}
                {user.username && (
                  <Link
                    href={`/u/${user.username}`}
                    onClick={() => setOpen(false)}
                    className="hover:bg-muted rounded-xl px-3 py-3 font-medium"
                  >
                    View public profile
                  </Link>
                )}
                <Link
                  href="/profile/edit"
                  onClick={() => setOpen(false)}
                  className="hover:bg-muted rounded-xl px-3 py-3 font-medium"
                >
                  Edit profile
                </Link>
                <LogoutButton />
              </>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                <Link
                  href="/login"
                  onClick={() => setOpen(false)}
                  className={cn(buttonVariants({ variant: "outline" }))}
                >
                  Log in
                </Link>
                <Link
                  href="/register"
                  onClick={() => setOpen(false)}
                  className={cn(buttonVariants())}
                >
                  Sign up
                </Link>
              </div>
            )}
          </div>
        </nav>
      )}
    </header>
  );
}
