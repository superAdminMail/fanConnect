import { notFound } from "next/navigation";
import { CampaignRegistrationDetailClient } from "@/src/components/admin/campaigns/CampaignRegistrationDetailClient";
import { getAdminCampaignRegistrationDetail } from "@/src/lib/services/fetch-admin-campaign-registration-detail";

type CampaignRegistrationDetailPageProps = {
  params: Promise<{
    campaignId: string;
    registrationId: string;
  }>;
};

export default async function CampaignRegistrationDetailPage({
  params,
}: CampaignRegistrationDetailPageProps) {
  const { campaignId, registrationId } = await params;

  const data = await getAdminCampaignRegistrationDetail(
    campaignId,
    registrationId,
  );

  if (!data) {
    notFound();
  }

  return (
    <CampaignRegistrationDetailClient
      campaignId={campaignId}
      registrationId={registrationId}
      initialData={data}
    />
  );
}
