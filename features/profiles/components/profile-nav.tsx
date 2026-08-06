"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
const links = [
  ["/profile", "Overview"],
  ["/profile/edit", "Edit profile"],
  ["/profile/preferences", "Preferences"],
  ["/profile/privacy", "Privacy"],
] as const;
export function ProfileNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="Profile management" className="mb-8 flex flex-wrap gap-2">
      {links.map(([href, label]) => {
        const active = pathname === href;
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "border-border hover:bg-muted rounded-full border px-4 py-2 text-sm font-medium",
              active && "bg-primary text-primary-foreground border-primary",
            )}
          >
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
