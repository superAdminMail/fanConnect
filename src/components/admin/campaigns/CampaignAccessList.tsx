"use client";

import { useCallback, useEffect, useState, useTransition } from "react";
import { toast } from "sonner";

import { Copy } from "lucide-react";
import { Button } from "../../ui/button";
import {
  deactivateCampaignAccessAction,
  getCampaignAccessesAction,
} from "@/src/actions/admin/campaigns/campaign-access";
import type { CampaignAccessItem } from "@/src/lib/types/actions";

type CampaignAccessListProps = {
  campaignId: string;
  refreshKey?: number;
};

function formatDate(value: string | null) {
  if (!value) return "Never";

  return new Intl.DateTimeFormat("en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

export default function CampaignAccessList({
  campaignId,
  refreshKey = 0,
}: CampaignAccessListProps) {
  const [accesses, setAccesses] = useState<CampaignAccessItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isPending, startTransition] = useTransition();
  const [selectedAccessId, setSelectedAccessId] = useState<string | null>(null);

  const loadAccesses = useCallback(async () => {
    setIsLoading(true);

    const result = await getCampaignAccessesAction(campaignId);

    if (!result.success) {
      toast.error(result.message);
      setIsLoading(false);
      return;
    }

    setAccesses(result.accesses ?? []);
    setIsLoading(false);
  }, [campaignId, refreshKey]);

  useEffect(() => {
    void loadAccesses();
  }, [loadAccesses]);

  function handleDeactivate(accessId: string) {
    setSelectedAccessId(accessId);

    startTransition(async () => {
      const result = await deactivateCampaignAccessAction(campaignId, accessId);

      if (!result.success) {
        toast.error(result.message);
        setSelectedAccessId(null);
        return;
      }

      toast.success(result.message);
      setAccesses((current) =>
        current.map((access) =>
          access.id === accessId
            ? { ...access, isActive: false, status: "DEACTIVATED" }
            : access,
        ),
      );
      setSelectedAccessId(null);
    });
  }

  async function handleCopy(registrationUrl: string) {
    try {
      await navigator.clipboard.writeText(registrationUrl);
      toast.success("Registration link copied.");
    } catch {
      toast.error("Could not copy the registration link.");
    }
  }

  if (isLoading) {
    return (
      <p className="text-sm text-muted-foreground">Loading campaign links...</p>
    );
  }

  if (accesses.length === 0) {
    return (
      <div className="rounded-lg border p-6 text-center">
        <p className="font-medium">No registration links yet</p>
        <p className="mt-1 text-sm text-muted-foreground">
          Generate a registration link to start accepting fan registrations.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {accesses.map((access) => {
        const active = access.status === "ACTIVE";
        const statusLabel = {
          ACTIVE: "Active",
          DEACTIVATED: "Deactivated",
          EXPIRED: "Expired",
          LIMIT_REACHED: "Limit reached",
          CAMPAIGN_UNAVAILABLE: "Campaign unavailable",
        }[access.status];

        return (
          <div key={access.id} className="rounded-lg border p-4 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="font-medium">Registration link</p>
                <p className="text-xs text-muted-foreground">
                  Created {formatDate(access.createdAt)}
                </p>
              </div>

              <span
                className={`rounded-full px-3 py-1 text-xs font-medium ${
                  active
                    ? "bg-green-100 text-green-700"
                    : "bg-muted text-muted-foreground"
                }`}
              >
                {statusLabel}
              </span>
            </div>

            <div className="grid gap-3 text-sm sm:grid-cols-3">
              <div>
                <p className="text-muted-foreground">Registrations</p>
                <p className="font-medium">
                  {access.usageCount} / {access.maxUses ?? "Unlimited"}
                </p>
              </div>

              <div>
                <p className="text-muted-foreground">Expires</p>
                <p className="font-medium">{formatDate(access.expiresAt)}</p>
              </div>

              <div>
                <p className="text-muted-foreground">Created</p>
                <p className="font-medium">{formatDate(access.createdAt)}</p>
              </div>
            </div>

            <div className="flex justify-end gap-2 border-t pt-3">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => void handleCopy(access.registrationUrl)}
              >
                <Copy className="mr-2 h-4 w-4" />
                Copy link
              </Button>
              {access.isActive && (
                <Button
                  type="button"
                  variant="destructive"
                  size="sm"
                  disabled={isPending}
                  onClick={() => handleDeactivate(access.id)}
                >
                  {isPending && selectedAccessId === access.id
                    ? "Deactivating..."
                    : "Deactivate link"}
                </Button>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
