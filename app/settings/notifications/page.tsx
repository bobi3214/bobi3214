import { NotificationPreferencesForm } from "@/features/notifications/components/notification-preferences-form";
import { requireVerifiedUser } from "@/lib/auth/current-user";
export default async function Page() {
  await requireVerifiedUser("/settings/notifications");
  return (
    <main className="mx-auto max-w-3xl px-5 py-12">
      <p className="text-primary font-semibold">Settings</p>
      <h1 className="font-display mt-2 text-4xl font-semibold">
        Notification preferences
      </h1>
      <p className="text-muted-foreground mt-2 mb-8">
        Choose how Atithi keeps you informed about hospitality, trips, and
        community activity.
      </p>
      <NotificationPreferencesForm />
    </main>
  );
}
