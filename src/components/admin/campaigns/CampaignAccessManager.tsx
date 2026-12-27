"use client";

import { useState } from "react";

import CampaignAccessGenerator from "@/src/components/admin/campaigns/CampaignAccessGenerator";
import CampaignAccessList from "@/src/components/admin/campaigns/CampaignAccessList";

type CampaignAccessManagerProps = {
  campaignId: string;
};

export default function CampaignAccessManager({
  campaignId,
}: CampaignAccessManagerProps) {
  const [refreshKey, setRefreshKey] = useState(0);

  return (
    <div className="space-y-6">
      <CampaignAccessGenerator
        campaignId={campaignId}
        onCreated={() => setRefreshKey((current) => current + 1)}
      />

      <div className="border-t pt-6">
        <h3 className="mb-4 text-sm font-semibold">Existing access links</h3>
        <CampaignAccessList campaignId={campaignId} refreshKey={refreshKey} />
      </div>
    </div>
  );
}
