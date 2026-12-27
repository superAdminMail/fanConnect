import { CheckCircle2, Clock3, FileText, Gift, Wallet } from "lucide-react";
import { Card, CardContent } from "@/src/components/ui/card";
import type { AdminCampaignRegistrationDetailDTO } from "@/src/lib/types/dto/admin-campaign-registration-detail.dto";
import { formatDate } from "./registration-detail-shared";

type RegistrationSummaryCardsProps = {
  registration: Pick<
    AdminCampaignRegistrationDetailDTO,
    | "submittedAt"
    | "updatedAt"
    | "reviewedAt"
    | "campaign"
    | "prizes"
    | "supportPayments"
  >;
};

export function RegistrationSummaryCards({
  registration,
}: RegistrationSummaryCardsProps) {
  const isGiveaway = registration.campaign.type === "GIVEAWAY";

  const items = [
    {
      label: "Submitted",
      value: formatDate(registration.submittedAt),
      icon: FileText,
    },
    {
      label: "Last updated",
      value: formatDate(registration.updatedAt),
      icon: Clock3,
    },
    {
      label: "Reviewed",
      value: formatDate(registration.reviewedAt),
      icon: CheckCircle2,
    },
    {
      label: isGiveaway ? "Assigned prizes" : "Support payments",
      value: String(
        isGiveaway
          ? registration.prizes.length
          : registration.supportPayments.length,
      ),
      icon: isGiveaway ? Gift : Wallet,
    },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {items.map(({ label, value, icon: Icon }) => (
        <Card key={label}>
          <CardContent className="flex items-center gap-3 p-5">
            <div className="rounded-lg bg-primary/10 p-3">
              <Icon className="h-5 w-5 text-primary" />
            </div>

            <div className="min-w-0">
              <p className="text-sm text-muted-foreground">{label}</p>
              <p className="text-sm font-semibold">{value}</p>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
