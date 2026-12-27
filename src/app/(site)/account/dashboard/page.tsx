import Link from "next/link";
import { ArrowRight, ClipboardList, Gift, Plus } from "lucide-react";

import { UserRole } from "@/src/generated/prisma/enums";
import { requireRole } from "@/src/lib/auth/require-role";
import { routes } from "@/src/routes";

export default async function AdminDashboardPage() {
  const currentUser = await requireRole({
    roles: [UserRole.ADMIN],
    redirectTo: routes.home,
    roleRedirects: {
      [UserRole.MODERATOR]: routes.moderator.dashboard,
    },
  });

  const dashboardLinks = [
    {
      title: "Campaigns",
      description: "Create, manage, and monitor giveaway and event campaigns.",
      href: routes.admin.campaigns.index,
      icon: Gift,
    },
    {
      title: "Create campaign",
      description: "Set up a new giveaway or event campaign.",
      href: routes.admin.campaigns.create,
      icon: Plus,
    },
    {
      title: "Registrations",
      description: "Review and manage fan registrations across campaigns.",
      href: routes.admin.submissions,
      icon: ClipboardList,
    },
  ];

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <p className="text-sm font-medium text-muted-foreground">
          Administration
        </p>

        <h1 className="text-3xl font-bold tracking-tight">
          Welcome back, {currentUser.name}
        </h1>

        <p className="text-muted-foreground">
          Manage your campaigns, fan registrations, and platform activities.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {dashboardLinks.map((item) => {
          const Icon = item.icon;

          return (
            <Link
              key={item.title}
              href={item.href}
              className="group rounded-xl border bg-card p-5 transition-colors hover:bg-muted/50"
            >
              <div className="flex items-start justify-between">
                <div className="flex size-11 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <Icon className="size-5" />
                </div>

                <ArrowRight className="size-5 text-muted-foreground transition-transform group-hover:translate-x-1" />
              </div>

              <div className="mt-5 space-y-2">
                <h2 className="font-semibold">{item.title}</h2>

                <p className="text-sm leading-6 text-muted-foreground">
                  {item.description}
                </p>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
