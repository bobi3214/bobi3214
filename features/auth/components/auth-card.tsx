import Link from "next/link";
import type { ReactNode } from "react";

export function AuthCard({
  title,
  description,
  children,
  footer,
}: {
  title: string;
  description: string;
  children: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <section className="border-border bg-card mx-auto w-full max-w-md rounded-3xl border p-7 shadow-sm">
      <h1 className="font-display text-3xl font-semibold">{title}</h1>
      <p className="text-muted-foreground mt-2 text-sm">{description}</p>
      <div className="mt-6">{children}</div>
      {footer && (
        <div className="text-muted-foreground mt-6 text-center text-sm">
          {footer}
        </div>
      )}
    </section>
  );
}

export const AuthLink = ({
  href,
  children,
}: {
  href: string;
  children: ReactNode;
}) => (
  <Link className="text-primary font-semibold hover:underline" href={href}>
    {children}
  </Link>
);
