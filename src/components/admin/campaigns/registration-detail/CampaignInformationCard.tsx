import { FileText } from "lucide-react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/src/components/ui/card";
import type { AdminCampaignRegistrationDetailDTO } from "@/src/lib/types/dto/admin-campaign-registration-detail.dto";
import { DetailItem, formatDate } from "./registration-detail-shared";

type CampaignInformationCardProps = {
  campaign: AdminCampaignRegistrationDetailDTO["campaign"];
};

export function CampaignInformationCard({
  campaign,
}: CampaignInformationCardProps) {
  const event = campaign.eventDetails;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <FileText className="h-5 w-5" />
          Campaign information
        </CardTitle>
      </CardHeader>

      <CardContent className="grid gap-5 sm:grid-cols-2">
        <DetailItem label="Campaign" value={campaign.title} />
        <DetailItem label="Campaign type" value={campaign.type} />

        {event && (
          <>
            <DetailItem label="Tour / event name" value={event.tourName} />
            <DetailItem label="Venue" value={event.venue} />

            <DetailItem
              label="Location"
              value={[event.city, event.state, event.country]
                .filter(Boolean)
                .join(", ")}
            />

            <DetailItem label="Timezone" value={event.timezone} />

            <DetailItem
              label="Event starts"
              value={formatDate(event.eventStartsAt)}
            />

            <DetailItem
              label="Event ends"
              value={formatDate(event.eventEndsAt)}
            />

            <DetailItem
              label="Support enabled"
              value={event.supportEnabled ? "Yes" : "No"}
            />

            {event.supportEnabled && (
              <>
                <DetailItem
                  label="Suggested support amount"
                  value={
                    event.suggestedAmount
                      ? `${event.supportCurrency} ${event.suggestedAmount}`
                      : "No suggested amount"
                  }
                />

                <div className="sm:col-span-2">
                  <DetailItem
                    label="Support description"
                    value={event.supportDescription}
                  />
                </div>
              </>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}
