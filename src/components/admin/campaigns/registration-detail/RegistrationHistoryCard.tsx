import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/src/components/ui/card";
import type { AdminCampaignRegistrationDetailDTO } from "@/src/lib/types/dto/admin-campaign-registration-detail.dto";
import { formatDate, StatusBadge } from "./registration-detail-shared";

type RegistrationHistoryCardProps = {
  history: AdminCampaignRegistrationDetailDTO["statusHistory"];
};

export function RegistrationHistoryCard({
  history,
}: RegistrationHistoryCardProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Registration history</CardTitle>
      </CardHeader>

      <CardContent>
        {history.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No status history available.
          </p>
        ) : (
          <div className="space-y-5">
            {history.map((item) => (
              <div
                key={item.id}
                className="relative border-l-2 border-muted pb-1 pl-5 last:border-transparent"
              >
                <span className="absolute -left-[7px] top-1 h-3 w-3 rounded-full bg-primary" />

                <div className="flex flex-wrap items-center gap-2">
                  {item.previousStatus && (
                    <>
                      <StatusBadge status={item.previousStatus} />
                      <span className="text-xs text-muted-foreground">to</span>
                    </>
                  )}

                  <StatusBadge status={item.newStatus} />
                </div>

                <p className="mt-2 text-xs text-muted-foreground">
                  {formatDate(item.createdAt)}
                </p>

                <p className="mt-1 text-sm">{item.note || "Status updated."}</p>

                <p className="mt-1 text-xs text-muted-foreground">
                  By {item.changedBy?.name || "System"}
                </p>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
