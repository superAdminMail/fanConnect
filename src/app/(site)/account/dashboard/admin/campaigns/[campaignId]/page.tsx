"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  CalendarDays,
  ClipboardList,
  Gift,
  Link2,
  Loader2,
  RefreshCw,
  Users,
} from "lucide-react";
import { toast } from "sonner";

import { getAdminCampaignByIdAction } from "@/src/actions/admin/campaigns/campaign-list";
import type { AdminCampaignDTO } from "@/src/lib/services/fetch-admin-campaigns";

import CampaignAccessManager from "@/src/components/admin/campaigns/CampaignAccessManager";

import { Button } from "@/src/components/ui/button";
import { Badge } from "@/src/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/src/components/ui/card";
import CampaignPublishingSection from "@/src/components/admin/campaigns/CampaignPublishingSection";

function getStatusVariant(
  status: string,
): "default" | "secondary" | "outline" | "destructive" {
  switch (status) {
    case "ACTIVE":
      return "default";
    case "DRAFT":
      return "secondary";
    case "COMPLETED":
      return "outline";
    case "CANCELLED":
      return "destructive";
    default:
      return "secondary";
  }
}

function formatDate(value: string | null) {
  if (!value) return "Not scheduled";

  return new Intl.DateTimeFormat("en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

export default function CampaignDetailsPage() {
  const params = useParams<{ campaignId: string }>();
  const router = useRouter();

  const campaignId = params.campaignId;

  const [campaign, setCampaign] = useState<AdminCampaignDTO | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const loadCampaign = useCallback(async () => {
    setIsLoading(true);

    const result = await getAdminCampaignByIdAction(campaignId);

    if (!result.success) {
      setCampaign(null);
      toast.error(result.message);
      setIsLoading(false);
      return;
    }

    setCampaign(result.campaign);
    setIsLoading(false);
  }, [campaignId]);

  useEffect(() => {
    void loadCampaign();
  }, [loadCampaign]);

  if (isLoading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Loader2 className="size-7 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!campaign) {
    return (
      <div className="flex min-h-[50vh] flex-col items-center justify-center gap-4 text-center">
        <h2 className="text-xl font-semibold">Campaign not found</h2>

        <p className="text-sm text-muted-foreground">
          The campaign may have been deleted or you may not have permission to
          view it.
        </p>

        <Button
          variant="outline"
          render={<Link href="/account/dashboard/admin/campaigns" />}
        >
          <ArrowLeft className="mr-2 size-4" />
          Back to campaigns
        </Button>
      </div>
    );
  }

  const stats = [
    {
      label: "Registrations",
      value: campaign.registrationCount,
      icon: Users,
    },
    {
      label: "Access links",
      value: campaign.accessLinkCount,
      icon: Link2,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => router.push("/account/dashboard/admin/campaigns")}
          >
            <ArrowLeft className="mr-2 size-4" />
            Back to campaigns
          </Button>

          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-semibold tracking-tight">
                {campaign.title}
              </h1>

              <Badge variant={getStatusVariant(campaign.status)}>
                {campaign.status.replaceAll("_", " ")}
              </Badge>
            </div>

            <p className="mt-1 text-sm text-muted-foreground">
              Manage your {campaign.type.toLowerCase()} campaign.
            </p>
          </div>
        </div>

        <Button
          variant="outline"
          onClick={() => void loadCampaign()}
          disabled={isLoading}
        >
          <RefreshCw className="mr-2 size-4" />
          Refresh
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <Card key={stat.label}>
              <CardContent className="flex items-center justify-between p-5">
                <div>
                  <p className="text-sm text-muted-foreground">{stat.label}</p>

                  <p className="mt-2 text-2xl font-semibold">
                    {stat.value.toLocaleString()}
                  </p>
                </div>

                <div className="rounded-lg bg-muted p-3">
                  <Icon className="size-5 text-muted-foreground" />
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <ClipboardList className="size-5 text-muted-foreground" />
            <CardTitle>Campaign overview</CardTitle>
          </div>

          <CardDescription>
            General information about this campaign.
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-5">
          <div>
            <p className="text-sm font-medium text-muted-foreground">
              Campaign type
            </p>

            <div className="mt-1 flex items-center gap-2">
              {campaign.type === "GIVEAWAY" ? (
                <Gift className="size-4" />
              ) : (
                <CalendarDays className="size-4" />
              )}

              <span className="font-medium">
                {campaign.type === "GIVEAWAY" ? "Giveaway" : "Event"}
              </span>
            </div>
          </div>

          <div>
            <p className="text-sm font-medium text-muted-foreground">
              Description
            </p>

            <p className="mt-1 whitespace-pre-wrap text-sm">
              {campaign.description || "No description provided."}
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <p className="text-sm font-medium text-muted-foreground">
                Start date
              </p>

              <p className="mt-1 text-sm">{formatDate(campaign.startsAt)}</p>
            </div>

            <div>
              <p className="text-sm font-medium text-muted-foreground">
                End date
              </p>

              <p className="mt-1 text-sm">{formatDate(campaign.endsAt)}</p>
            </div>

            <div>
              <p className="text-sm font-medium text-muted-foreground">
                Created
              </p>

              <p className="mt-1 text-sm">{formatDate(campaign.createdAt)}</p>
            </div>

            <div>
              <p className="text-sm font-medium text-muted-foreground">
                Campaign ID
              </p>

              <p className="mt-1 break-all font-mono text-xs">{campaign.id}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <CampaignPublishingSection
        campaignId={campaign.id}
        status={campaign.status}
      />

      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Link2 className="size-5 text-muted-foreground" />
            <CardTitle>Registration access links</CardTitle>
          </div>

          <CardDescription>
            Generate and manage the registration links shared with fans.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <CampaignAccessManager campaignId={campaign.id} />
        </CardContent>
      </Card>
    </div>
  );
}
