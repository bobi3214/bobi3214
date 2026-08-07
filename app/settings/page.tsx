import { ConnectedAccounts } from "@/features/auth/components/connected-accounts";
import { getConnectedAccounts } from "@/features/auth/services/connected-accounts";
import { requireVerifiedUser } from "@/lib/auth/current-user";
import { serverEnv } from "@/lib/env/server";
import Link from "next/link";

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ connected?: string }>;
}) {
  const user = await requireVerifiedUser("/settings");
  const connected = await getConnectedAccounts(user.id);
  const googleConnected =
    connected?.accounts.some((account) => account.provider === "google") ??
    false;
  const linked = (await searchParams).connected === "google" && googleConnected;
  return (
    <main className="mx-auto grid max-w-4xl gap-6 px-5 py-12">
      <header>
        <p className="text-primary text-sm font-semibold">Account</p>
        <h1 className="font-display mt-2 text-4xl font-semibold">Settings</h1>
        <p className="text-muted-foreground mt-2">
          Manage trusted sign-in methods for your Atithi account.
        </p>
      </header>
      {linked && (
        <p
          role="status"
          className="border-primary/30 bg-primary/10 rounded-2xl border p-4 text-sm"
        >
          Google connected successfully.
        </p>
      )}
      <ConnectedAccounts
        googleConnected={googleConnected}
        canDisconnectGoogle={connected?.canDisconnectGoogle ?? false}
        googleConfigured={Boolean(
          serverEnv.AUTH_GOOGLE_ID && serverEnv.AUTH_GOOGLE_SECRET,
        )}
      />
      <Link
        href="/settings/notifications"
        className="border-border bg-card rounded-3xl border p-6"
      >
        <strong className="text-lg">Notification preferences</strong>
        <p className="text-muted-foreground mt-1 text-sm">
          Choose in-app and email updates.
        </p>
      </Link>
    </main>
  );
}
