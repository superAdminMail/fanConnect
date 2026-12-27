import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/src/components/ui/card";
import type { AdminSubmissionsStatsDTO } from "@/src/lib/types/dto/admin-submissions.dto";
import {
  ClipboardList,
  Clock3,
  CheckCircle2,
  XCircle,
  Trophy,
  Wallet,
} from "lucide-react";

type AdminSubmissionsStatsProps = {
  stats: AdminSubmissionsStatsDTO;
};

export function AdminSubmissionsStats({ stats }: AdminSubmissionsStatsProps) {
  const items = [
    {
      title: "Total registrations",
      value: stats.total,
      icon: ClipboardList,
    },
    {
      title: "Pending review",
      value: stats.pending,
      icon: Clock3,
    },
    {
      title: "Under review",
      value: stats.underReview,
      icon: Clock3,
    },
    {
      title: "Approved",
      value: stats.approved,
      icon: CheckCircle2,
    },
    {
      title: "Rejected",
      value: stats.rejected,
      icon: XCircle,
    },
    {
      title: "Winners",
      value: stats.winners,
      icon: Trophy,
    },
    {
      title: "Payments pending",
      value: stats.supportPaymentsPending,
      icon: Wallet,
    },
    {
      title: "Payments approved",
      value: stats.supportPaymentsApproved,
      icon: CheckCircle2,
    },
    {
      title: "Payments rejected",
      value: stats.supportPaymentsRejected,
      icon: XCircle,
    },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {items.map((item) => {
        const Icon = item.icon;

        return (
          <Card key={item.title}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {item.title}
              </CardTitle>
              <Icon className="size-4 text-muted-foreground" />
            </CardHeader>

            <CardContent>
              <p className="text-2xl font-bold">{item.value}</p>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
