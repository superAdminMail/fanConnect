import { getCurrentUser } from "@/src/lib/session/getCurrentUser";

export default async function ModeratorDashboardPage() {
  const currentUser = await getCurrentUser();

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <p className="text-sm font-medium text-muted-foreground">
          Moderator workspace
        </p>

        <h1 className="text-3xl font-bold tracking-tight">
          Welcome back, {currentUser?.name}
        </h1>

        <p className="text-muted-foreground">
          Welcome to your moderator dashboard. Manage your assigned platform
          responsibilities from here.
        </p>
      </div>

      <div className="rounded-xl border bg-card p-6">
        <h2 className="font-semibold">Your workspace</h2>

        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          Your moderation tools and assigned activities will appear here.
        </p>
      </div>
    </div>
  );
}
