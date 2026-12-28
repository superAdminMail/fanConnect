import { notFound } from "next/navigation";
import { getAdminCampaignForEditAction } from "@/src/actions/admin/campaigns/campaign-list";
import { UpdateCampaignForm } from "@/src/components/admin/campaigns/UpdateCampaignForm";

type EditCampaignPageProps = {
  params: Promise<{
    campaignId: string;
  }>;
};

const EditCampaignPage = async ({ params }: EditCampaignPageProps) => {
  const { campaignId } = await params;

  const result = await getAdminCampaignForEditAction(campaignId);

  if (!result.success) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Edit Campaign</h1>
        <p className="text-sm text-muted-foreground">
          Update your campaign details, event information, images, and
          visibility metadata.
        </p>
      </div>

      <UpdateCampaignForm initialData={result.campaign} />
    </div>
  );
};

export default EditCampaignPage;
