import Link from "next/link";
import { Heart } from "lucide-react";
import { Logo } from "@/components/logo";
const groups = [
  {
    title: "Explore",
    links: [
      ["Explore stays", "/explore"],
      ["Map", "/map"],
      ["Recommendations", "/recommendations"],
      ["Trip planner", "/ai-trip-planner"],
    ],
  },
  {
    title: "Hosting",
    links: [
      ["Become a host", "/become-a-host"],
      ["Host application", "/become-a-host/apply"],
      ["Host dashboard", "/host/dashboard"],
    ],
  },
  {
    title: "Support",
    links: [
      ["Help center", "/help"],
      ["Contact", "/contact"],
      ["Trust & safety", "/features"],
    ],
  },
  {
    title: "Legal",
    links: [
      ["Privacy", "/privacy"],
      ["Terms", "/terms"],
    ],
  },
];
export function Footer() {
  return (
    <footer className="border-border bg-card border-t">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-2 lg:grid-cols-[1.4fr_repeat(4,.65fr)] lg:px-8">
        <div>
          <Logo />
          <p className="text-muted-foreground mt-5 max-w-sm text-sm leading-6">
            Discover Nepal through trusted local hospitality, respectful
            cultural exchange, and the people who call each place home.
          </p>
          <p className="text-primary mt-6 text-sm font-semibold">
            Atithi means “guest” — welcomed with care.
          </p>
        </div>
        {groups.map((group) => (
          <nav key={group.title} aria-label={`${group.title} links`}>
            <h2 className="text-sm font-bold">{group.title}</h2>
            <ul className="mt-4 space-y-3">
              {group.links.map(([label, href]) => (
                <li key={href}>
                  <Link
                    href={href}
                    className="text-muted-foreground hover:text-foreground text-sm transition-colors"
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className="border-border text-muted-foreground border-t px-5 py-5 text-center text-xs">
        Made with{" "}
        <Heart
          className="fill-primary text-primary mx-1 inline size-3"
          aria-label="care"
        />{" "}
        in Nepal · © {new Date().getFullYear()} Atithi. A BCA final-year
        project.
      </div>
    </footer>
  );
}
