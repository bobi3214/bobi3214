import Link from "next/link";
import { Heart } from "lucide-react";
import { Logo } from "@/components/logo";

export function Footer() {
  return (
    <footer className="border-border bg-card border-t">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-12 sm:px-8 md:grid-cols-[1fr_auto] md:items-end">
        <div>
          <Logo />
          <p className="text-muted-foreground mt-4 max-w-md text-sm leading-6">
            A community built on generosity, curiosity, and the simple belief
            that every journey is better with a human connection.
          </p>
        </div>
        <nav
          className="text-muted-foreground flex flex-wrap gap-x-6 gap-y-3 text-sm"
          aria-label="Footer navigation"
        >
          <Link href="/#about" className="hover:text-foreground">
            About
          </Link>
          <Link href="/#safety" className="hover:text-foreground">
            Safety
          </Link>
          <Link href="/#community" className="hover:text-foreground">
            Community
          </Link>
        </nav>
      </div>
      <div className="border-border text-muted-foreground border-t px-5 py-5 text-center text-xs">
        Made with{" "}
        <Heart
          className="fill-primary text-primary mx-1 inline size-3"
          aria-label="care"
        />{" "}
        in Nepal · © {new Date().getFullYear()} Atithi
      </div>
    </footer>
  );
}
