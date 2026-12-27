import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/src/components/ui/card";
import type { AdminCampaignRegistrationDetailDTO } from "@/src/lib/types/dto/admin-campaign-registration-detail.dto";
import {
  DetailItem,
  formatDate,
  StatusBadge,
} from "./registration-detail-shared";

type RegistrationReviewCardProps = {
  registration: Pick<
    AdminCampaignRegistrationDetailDTO,
    | "status"
    | "reviewedBy"
    | "reviewedAt"
    | "adminNotes"
    | "winningStatus"
    | "winningConfirmedAt"
    | "campaign"
  >;
};

export function RegistrationReviewCard({
  registration,
}: RegistrationReviewCardProps) {
  const isGiveaway = registration.campaign.type === "GIVEAWAY";

  return (
    <Card>
      <CardHeader>
        <CardTitle>Registration review</CardTitle>
      </CardHeader>

      <CardContent className="space-y-5">
        <div className="grid gap-5 sm:grid-cols-2">
          <div className="space-y-1">
            <p className="text-sm text-muted-foreground">Registration status</p>
            <StatusBadge status={registration.status} />
          </div>

          <DetailItem
            label="Reviewed by"
            value={registration.reviewedBy?.name}
          />

          <DetailItem
            label="Review date"
            value={formatDate(registration.reviewedAt)}
          />

          {isGiveaway && (
            <>
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">Winning status</p>
                <StatusBadge status={registration.winningStatus} />
              </div>

              <DetailItem
                label="Winning confirmed"
                value={formatDate(registration.winningConfirmedAt)}
              />
            </>
          )}
        </div>

        <div className="space-y-2">
          <p className="text-sm text-muted-foreground">Admin notes</p>

          <div className="rounded-lg border bg-muted/30 p-4 text-sm whitespace-pre-wrap">
            {registration.adminNotes || "No admin notes have been added."}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
