import type { Metadata, Viewport } from "next";
import { DM_Sans, Fraunces } from "next/font/google";
import { auth } from "@/auth";
import { Footer } from "@/components/footer";
import { Navbar } from "@/components/navbar";
import { Providers } from "@/components/providers";
import { clientEnv } from "@/lib/env/client";
import "./globals.css";

const sans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});
const display = Fraunces({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(clientEnv.NEXT_PUBLIC_APP_URL),
  title: { default: "Atithi — Belong anywhere", template: "%s · Atithi" },
  description:
    "Meet welcoming hosts, share real stories, and experience places through the people who call them home.",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    title: "Atithi — Belong anywhere",
    description: "The world feels closer when someone says welcome.",
    url: "/",
    siteName: "Atithi",
    images: [
      {
        url: "/og-phase4.png",
        width: 1792,
        height: 917,
        alt: "Atithi — travelers sharing tea with a local host in the Himalayas",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Atithi — Belong anywhere",
    description: "The world feels closer when someone says welcome.",
    images: ["/og-phase4.png"],
  },
};
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f8f3e8" },
    { media: "(prefers-color-scheme: dark)", color: "#13231e" },
  ],
};

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const session = await auth();
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${sans.variable} ${display.variable} bg-background text-foreground min-h-screen font-sans antialiased`}
      >
        <Providers>
          <div className="flex min-h-screen flex-col">
            <Navbar user={session?.user} />
            <main className="flex-1">{children}</main>
            <Footer />
          </div>
        </Providers>
      </body>
    </html>
  );
}
