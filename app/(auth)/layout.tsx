export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <div className="bg-muted/30 px-5 py-16 sm:py-24">{children}</div>;
}
