import { Truck } from "lucide-react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/src/components/ui/card";
import type { AdminCampaignRegistrationDetailDTO } from "@/src/lib/types/dto/admin-campaign-registration-detail.dto";
import { formatAddress } from "./registration-detail-shared";

type DeliveryAddressCardProps = {
  address: AdminCampaignRegistrationDetailDTO["deliveryAddress"];
};

export function DeliveryAddressCard({ address }: DeliveryAddressCardProps) {
  const formattedAddress = formatAddress(address);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Truck className="h-5 w-5" />
          Delivery address
        </CardTitle>
      </CardHeader>

      <CardContent>
        <p className="text-sm font-medium">
          {formattedAddress || "No delivery address provided."}
        </p>
      </CardContent>
    </Card>
  );
}
