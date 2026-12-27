import CreateCampaignForm from "@/src/components/admin/campaigns/CreateCampaignForm";

export default function CreateCampaignPage() {
  return (
    <div className="mx-auto max-w-5xl space-y-6 p-6">
      <div>
        <h1 className="text-2xl font-semibold">Create campaign</h1>
        <p className="text-sm text-muted-foreground">
          Set up a new giveaway or event campaign.
        </p>
      </div>

      <CreateCampaignForm />
    </div>
  );
}
