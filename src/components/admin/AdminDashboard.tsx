import Link from "next/link";
import { ArrowRight, ClipboardCheck, Receipt, ShieldCheck } from "lucide-react";

import PendingSupportReceiptsSection from "@/src/components/admin/PendingSupportReceiptsSection";
import type { getPendingSupportReceipts } from "@/src/lib/services/admin/pending-support-receipts";

type PendingReceiptsResult = Awaited<
  ReturnType<typeof getPendingSupportReceipts>
>;

type AdminDashboardProps = {
  pendingReceipts: PendingReceiptsResult;
};

const AdminDashboard = ({ pendingReceipts }: AdminDashboardProps) => {
  const totalPending = pendingReceipts.success
    ? pendingReceipts.data.totalPending
    : 0;

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-medium text-muted-foreground">
            Administration
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight">Dashboard</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Manage your platform activities and keep track of important updates.
          </p>
        </div>

        <div className="inline-flex w-fit items-center gap-2 rounded-full border bg-background px-3 py-2 text-xs font-medium text-muted-foreground">
          <ShieldCheck className="size-4 text-emerald-600" />
          Admin workspace
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="rounded-xl border bg-background p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-muted-foreground">
              Pending support receipts
            </p>
            <div className="flex size-10 items-center justify-center rounded-lg bg-amber-50 text-amber-600 dark:bg-amber-950">
              <Receipt className="size-5" />
            </div>
          </div>

          <p className="mt-4 text-3xl font-bold tabular-nums">
            {pendingReceipts.success ? totalPending : "—"}
          </p>

          <p className="mt-1 text-xs text-muted-foreground">
            Contributions awaiting payment confirmation
          </p>

          <Link
            href="/account/dashboard/admin/payments/review"
            className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline"
          >
            Review receipts
            <ArrowRight className="size-4" />
          </Link>
        </div>

        <div className="rounded-xl border bg-background p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-muted-foreground">
              Payment management
            </p>
            <div className="flex size-10 items-center justify-center rounded-lg bg-violet-50 text-violet-600 dark:bg-violet-950">
              <ClipboardCheck className="size-5" />
            </div>
          </div>

          <p className="mt-4 text-lg font-semibold">Payment operations</p>

          <p className="mt-1 text-xs text-muted-foreground">
            Review contributions and manage payment destinations.
          </p>

          <Link
            href="/account/dashboard/admin/payments"
            className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline"
          >
            Manage payments
            <ArrowRight className="size-4" />
          </Link>
        </div>

        <div className="rounded-xl border bg-background p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-muted-foreground">
              Administration
            </p>
            <div className="flex size-10 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600 dark:bg-emerald-950">
              <ShieldCheck className="size-5" />
            </div>
          </div>

          <p className="mt-4 text-lg font-semibold">Platform workspace</p>

          <p className="mt-1 text-xs text-muted-foreground">
            Access your administrative tools and manage platform activities.
          </p>
        </div>
      </div>

      <div className="space-y-4">
        <div>
          <h2 className="text-lg font-semibold tracking-tight">
            Awaiting attention
          </h2>
          <p className="text-sm text-muted-foreground">
            Items that may require your review or action.
          </p>
        </div>

        {pendingReceipts.success ? (
          <PendingSupportReceiptsSection data={pendingReceipts.data} />
        ) : (
          <div className="rounded-xl border border-destructive/20 bg-destructive/5 p-5">
            <p className="text-sm font-medium">
              Unable to load pending receipts
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              {pendingReceipts.message}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
