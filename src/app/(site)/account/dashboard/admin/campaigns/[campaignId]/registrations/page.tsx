import { notFound } from "next/navigation";
import CampaignRegistrationsClient from "@/src/components/admin/campaigns/CampaignRegistrationsClient";
import { getAdminCampaignRegistrations } from "@/src/lib/services/fetch-admin-campaign-registrations";

type CampaignRegistrationsPageProps = {
  params: Promise<{
    campaignId: string;
  }>;
};

export default async function CampaignRegistrationsPage({
  params,
}: CampaignRegistrationsPageProps) {
  const { campaignId } = await params;

  const data = await getAdminCampaignRegistrations(campaignId);

  if (!data) {
    notFound();
  }

  return (
    <CampaignRegistrationsClient campaignId={campaignId} initialData={data} />
  );
}
