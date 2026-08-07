import { NotificationList } from "@/features/notifications/components/notification-center";
import { requireVerifiedUser } from "@/lib/auth/current-user";
export default async function Page() {
  await requireVerifiedUser("/notifications");
  return (
    <main className="mx-auto max-w-4xl px-5 py-10">
      <p className="text-primary font-semibold">Your updates</p>
      <h1 className="font-display mt-1 mb-7 text-4xl font-semibold">
        Notifications
      </h1>
      <NotificationList />
    </main>
  );
}
