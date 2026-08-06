import Link from "next/link";
import { Facebook, Heart, Instagram, Twitter } from "lucide-react";
import { Logo } from "@/components/logo";
const groups = [
  {
    title: "Discover",
    links: [
      ["About", "/about"],
      ["Features", "/features"],
      ["Become a host", "/become-a-host"],
      ["Help center", "/help"],
    ],
  },
  {
    title: "Atithi",
    links: [
      ["Contact", "/contact"],
      ["Privacy", "/privacy"],
      ["Terms", "/terms"],
      ["Sign up", "/register"],
    ],
  },
];
export function Footer() {
  return (
    <footer className="border-border bg-card border-t">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 py-14 sm:px-8 lg:grid-cols-[1.4fr_.6fr_.6fr]">
        <div>
          <Logo />
          <p className="text-muted-foreground mt-5 max-w-sm text-sm leading-6">
            A hospitality exchange community built on generosity, curiosity, and
            the belief that every journey is better with a human connection.
          </p>
          <div className="mt-6 flex gap-2">
            {[
              { icon: Instagram, label: "Instagram" },
              { icon: Facebook, label: "Facebook" },
              { icon: Twitter, label: "X" },
            ].map(({ icon: Icon, label }) => (
              <Link
                key={label}
                href="#"
                aria-label={`${label} placeholder`}
                className="border-border text-muted-foreground hover:border-primary hover:text-primary grid size-10 place-items-center rounded-full border transition"
              >
                <Icon className="size-4" />
              </Link>
            ))}
          </div>
        </div>
        {groups.map((group) => (
          <nav key={group.title} aria-label={`${group.title} links`}>
            <h2 className="text-sm font-bold">{group.title}</h2>
            <ul className="mt-4 space-y-3">
              {group.links.map(([label, href]) => (
                <li key={href}>
                  <Link
                    href={href}
                    className="text-muted-foreground hover:text-foreground text-sm"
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
