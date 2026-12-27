import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/src/components/ui/button";
import { Badge } from "@/src/components/ui/badge";
import type { AdminCampaignRegistrationDetailDTO } from "@/src/lib/types/dto/admin-campaign-registration-detail.dto";
import { StatusBadge } from "./registration-detail-shared";

type RegistrationDetailHeaderProps = {
  campaignId: string;
  registration: Pick<
    AdminCampaignRegistrationDetailDTO,
    "referenceCode" | "status" | "winningStatus" | "campaign"
  >;
};

export function RegistrationDetailHeader({
  campaignId,
  registration,
}: RegistrationDetailHeaderProps) {
  const isGiveaway = registration.campaign.type === "GIVEAWAY";

  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="space-y-2">
        <Button
          variant="ghost"
          size="sm"
          render={
            <Link
              href={`/account/dashboard/admin/campaigns/${campaignId}/registrations`}
            />
          }
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to registrations
        </Button>

        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight">
              Registration details
            </h1>
            <StatusBadge status={registration.status} />
          </div>

          <p className="mt-1 text-sm text-muted-foreground">
            Reference:{" "}
            <span className="font-semibold text-foreground">
              {registration.referenceCode}
            </span>
          </p>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        <Badge variant="outline">{registration.campaign.type}</Badge>
        {isGiveaway && <StatusBadge status={registration.winningStatus} />}
      </div>
    </div>
  );
}
