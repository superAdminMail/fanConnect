import { UserRound } from "lucide-react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/src/components/ui/card";
import type { AdminCampaignRegistrationDetailDTO } from "@/src/lib/types/dto/admin-campaign-registration-detail.dto";
import { DetailItem, formatAddress } from "./registration-detail-shared";

type FanInformationCardProps = {
  fan: AdminCampaignRegistrationDetailDTO["fan"];
};

export function FanInformationCard({ fan }: FanInformationCardProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <UserRound className="h-5 w-5" />
          Fan information
        </CardTitle>
      </CardHeader>

      <CardContent className="grid gap-5 sm:grid-cols-2">
        <DetailItem
          label="Full name"
          value={`${fan.firstName} ${fan.lastName}`}
        />

        <DetailItem label="Email address" value={fan.email} />

        <DetailItem label="Phone number" value={fan.phone} />

        <DetailItem label="Fan ID" value={fan.id} />

        <div className="sm:col-span-2">
          <DetailItem
            label="Fan profile address"
            value={formatAddress(fan.address)}
          />
        </div>
      </CardContent>
    </Card>
  );
}
