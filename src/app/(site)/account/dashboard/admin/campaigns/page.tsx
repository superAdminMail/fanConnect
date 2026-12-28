"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  CalendarDays,
  Gift,
  Loader2,
  Plus,
  RefreshCw,
  Users,
  Link2,
  CalendarCheck,
  Copy,
  Pencil,
} from "lucide-react";
import { toast } from "sonner";

import { getAdminCampaignsAction } from "@/src/actions/admin/campaigns/campaign-list";
import type { AdminCampaignDTO } from "@/src/lib/services/fetch-admin-campaigns";
import { Button } from "@/src/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/src/components/ui/card";
import { Badge } from "@/src/components/ui/badge";

function formatDate(value: string | null) {
  if (!value) return "Not scheduled";

  return new Intl.DateTimeFormat("en-GB", {
    dateStyle: "medium",
  }).format(new Date(value));
}

function getStatusVariant(status: string) {
  switch (status) {
    case "ACTIVE":
      return "default";
    case "DRAFT":
      return "secondary";
    case "PAUSED":
      return "outline";
    case "CLOSED":
      return "destructive";
    case "ARCHIVED":
      return "secondary";
    default:
      return "secondary";
  }
}

export default function AdminCampaignsPage() {
  const [campaigns, setCampaigns] = useState<AdminCampaignDTO[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const loadCampaigns = useCallback(async () => {
    setIsLoading(true);

    const result = await getAdminCampaignsAction();

    if (!result.success) {
      toast.error(result.message);
      setIsLoading(false);
      return;
    }

    setCampaigns(result.campaigns);
    setIsLoading(false);
  }, []);

  useEffect(() => {
    void loadCampaigns();
  }, [loadCampaigns]);

  async function copyRegistrationLink(registrationUrl: string | null) {
    if (!registrationUrl) {
      toast.error("No active registration link is available.");
      return;
    }

    try {
      await navigator.clipboard.writeText(registrationUrl);
      toast.success("Registration link copied successfully.");
    } catch {
      toast.error("Could not copy the registration link.");
    }
  }

  const totalRegistrations = campaigns.reduce(
    (total, campaign) => total + campaign.registrationCount,
    0,
  );

  const activeCampaigns = campaigns.filter(
    (campaign) => campaign.status === "ACTIVE",
  ).length;

  const eventCampaigns = campaigns.filter(
    (campaign) => campaign.type === "EVENT",
  ).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Campaigns</h1>
          <p className="text-sm text-muted-foreground">
            Create and manage giveaways and events.
          </p>
        </div>

        <div className="flex gap-2">
          <Button
            variant="outline"
            size="icon"
            onClick={() => void loadCampaigns()}
            disabled={isLoading}
            aria-label="Refresh campaigns"
          >
            <RefreshCw
              className={`h-4 w-4 ${isLoading ? "animate-spin" : ""}`}
            />
          </Button>

          <Button
            variant="outline"
            render={<Link href="/account/dashboard/admin/campaigns/new" />}
          >
            <Plus className="mr-2 h-4 w-4" />
            New campaign
          </Button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">
              Total campaigns
            </CardTitle>
            <Gift className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{campaigns.length}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">
              Active campaigns
            </CardTitle>
            <CalendarCheck className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{activeCampaigns}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Registrations</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{totalRegistrations}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">
              Event campaigns
            </CardTitle>
            <CalendarDays className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{eventCampaigns}</p>
          </CardContent>
        </Card>
      </div>

      <div className="space-y-4">
        <div>
          <h2 className="text-lg font-semibold">All campaigns</h2>
          <p className="text-sm text-muted-foreground">
            Manage your campaign details and registration links.
          </p>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-16">
            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
          </div>
        ) : campaigns.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center py-16 text-center">
              <Gift className="mb-4 h-10 w-10 text-muted-foreground" />
              <h3 className="font-semibold">No campaigns yet</h3>
              <p className="mt-1 max-w-sm text-sm text-muted-foreground">
                Create your first giveaway or event campaign to start accepting
                fan registrations.
              </p>
              <Button
                variant="outline"
                className="mt-5"
                render={<Link href="/account/dashboard/admin/campaigns/new" />}
              >
                <Plus className="mr-2 h-4 w-4" />
                Create campaign
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4">
            {campaigns.map((campaign) => {
              const registrationUrl = campaign.registrationUrl;

              return (
                <Card key={campaign.id}>
                  <CardContent className="p-5">
                    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                      <div className="min-w-0 space-y-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <Badge variant="outline">
                            {campaign.type === "GIVEAWAY"
                              ? "Giveaway"
                              : "Event"}
                          </Badge>

                          <Badge variant={getStatusVariant(campaign.status)}>
                            {campaign.status.replaceAll("_", " ")}
                          </Badge>
                        </div>

                        <div>
                          <h3 className="text-lg font-semibold">
                            {campaign.title}
                          </h3>

                          {campaign.description && (
                            <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
                              {campaign.description}
                            </p>
                          )}
                        </div>

                        <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted-foreground">
                          <span className="flex items-center gap-1.5">
                            <Users className="h-4 w-4" />
                            {campaign.registrationCount} registrations
                          </span>

                          <span className="flex items-center gap-1.5">
                            <Link2 className="h-4 w-4" />
                            {campaign.accessLinkCount} registration links
                          </span>

                          <span className="flex items-center gap-1.5">
                            <CalendarDays className="h-4 w-4" />
                            {formatDate(campaign.startsAt)}
                          </span>
                        </div>
                      </div>

                      <div className="flex shrink-0 flex-wrap gap-2">
                        <Button
                          type="button"
                          variant="outline"
                          disabled={!registrationUrl}
                          onClick={() =>
                            void copyRegistrationLink(registrationUrl)
                          }
                        >
                          <Copy className="mr-2 h-4 w-4" />
                          Copy link
                        </Button>

                        <Button
                          variant="outline"
                          render={
                            <Link
                              href={`/account/dashboard/admin/campaigns/${campaign.id}/edit`}
                            />
                          }
                        >
                          <Pencil className="mr-2 h-4 w-4" />
                          Edit
                        </Button>

                        <Button
                          variant="secondary"
                          render={
                            <Link
                              href={`/account/dashboard/admin/campaigns/${campaign.id}`}
                            />
                          }
                        >
                          Manage campaign
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
