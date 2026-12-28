"use client";

import { useCallback, useState, useTransition } from "react";
import { toast } from "sonner";
import {
  Archive,
  CheckCircle2,
  Clock,
  Loader2,
  PauseCircle,
  PlayCircle,
  Rocket,
  XCircle,
} from "lucide-react";

import { updateCampaignStatusAction } from "@/src/actions/admin/campaigns/campaign-list";

import { Badge } from "@/src/components/ui/badge";
import { Button } from "@/src/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/src/components/ui/card";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "../../ui/alert-dialog";

import type { AdminCampaignDTO } from "@/src/lib/services/fetch-admin-campaigns";
import type { CampaignStatus } from "@/src/generated/prisma/enums";
import { useRouter } from "next/navigation";

type CampaignPublishingSectionProps = {
  campaignId: string;
  status: AdminCampaignDTO["status"];
};

type StatusAction = {
  status: CampaignStatus;
  label: string;
  description: string;
  confirmLabel: string;
  icon: typeof Rocket;
  variant: "default" | "secondary" | "destructive" | "outline";
};

export default function CampaignPublishingSection({
  campaignId,
  status,
}: CampaignPublishingSectionProps) {
  const [isPending, startTransition] = useTransition();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedAction, setSelectedAction] = useState<StatusAction | null>(
    null,
  );

  const statusContent = {
    DRAFT: {
      title: "Campaign is still a draft",
      description:
        "This campaign is not yet published. Activate it when it is ready to become publicly available.",
      icon: Clock,
      badge: "Draft",
      variant: "secondary" as const,
    },
    ACTIVE: {
      title: "Campaign is active",
      description:
        "This campaign has been published. Its registration availability is governed by its scheduled dates.",
      icon: CheckCircle2,
      badge: "Active",
      variant: "default" as const,
    },
    PAUSED: {
      title: "Campaign is paused",
      description:
        "This campaign is temporarily suspended. Resume it when you are ready to make it publicly available again.",
      icon: PauseCircle,
      badge: "Paused",
      variant: "secondary" as const,
    },
    CLOSED: {
      title: "Campaign is closed",
      description:
        "This campaign is closed and is no longer accepting registrations. It can still be archived.",
      icon: XCircle,
      badge: "Closed",
      variant: "outline" as const,
    },
    ARCHIVED: {
      title: "Campaign is archived",
      description:
        "This campaign has been archived and is no longer available for normal campaign operations.",
      icon: Archive,
      badge: "Archived",
      variant: "outline" as const,
    },
  } satisfies Record<
    AdminCampaignDTO["status"],
    {
      title: string;
      description: string;
      icon: typeof Clock;
      badge: string;
      variant: "secondary" | "default" | "outline" | "destructive";
    }
  >;

  const router = useRouter();

  const currentStatus = statusContent[status];
  const StatusIcon = currentStatus.icon;

  const actions: Partial<Record<AdminCampaignDTO["status"], StatusAction[]>> = {
    DRAFT: [
      {
        status: "ACTIVE",
        label: "Activate campaign",
        description:
          "This will publish the campaign and make its access link available to fans. Registration will only open according to the campaign's scheduled dates.",
        confirmLabel: "Yes, activate campaign",
        icon: Rocket,
        variant: "default",
      },
    ],
    ACTIVE: [
      {
        status: "PAUSED",
        label: "Pause campaign",
        description:
          "This will temporarily suspend public campaign access. You can resume the campaign later.",
        confirmLabel: "Yes, pause campaign",
        icon: PauseCircle,
        variant: "secondary",
      },
      {
        status: "CLOSED",
        label: "Close campaign",
        description:
          "This will permanently close the campaign to new registrations. You can archive it later.",
        confirmLabel: "Yes, close campaign",
        icon: XCircle,
        variant: "destructive",
      },
    ],
    PAUSED: [
      {
        status: "ACTIVE",
        label: "Resume campaign",
        description:
          "This will reactivate the campaign and restore its public availability, subject to its scheduled dates.",
        confirmLabel: "Yes, resume campaign",
        icon: PlayCircle,
        variant: "default",
      },
      {
        status: "CLOSED",
        label: "Close campaign",
        description:
          "This will permanently close the campaign to new registrations.",
        confirmLabel: "Yes, close campaign",
        icon: XCircle,
        variant: "destructive",
      },
    ],
    CLOSED: [
      {
        status: "ARCHIVED",
        label: "Archive campaign",
        description:
          "This will archive the campaign and remove it from normal campaign operations.",
        confirmLabel: "Yes, archive campaign",
        icon: Archive,
        variant: "secondary",
      },
    ],
    ARCHIVED: [],
  };

  const availableActions = actions[status] ?? [];

  const openConfirmation = useCallback((action: StatusAction) => {
    setSelectedAction(action);
    setDialogOpen(true);
  }, []);

  const handleStatusUpdate = useCallback(() => {
    if (!selectedAction) return;

    startTransition(async () => {
      const result = await updateCampaignStatusAction(
        campaignId,
        selectedAction.status,
      );

      if (!result.success) {
        toast.error(result.message);
        return;
      }

      toast.success(result.message);
      setDialogOpen(false);
      router.refresh();
    });
  }, [campaignId, selectedAction]);

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <Rocket className="size-5 text-muted-foreground" />
          <CardTitle>Campaign publishing</CardTitle>
        </div>

        <CardDescription>
          Control the publishing status and public availability of this
          campaign.
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <div className="rounded-lg bg-muted p-2">
              <StatusIcon className="size-5 text-muted-foreground" />
            </div>

            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <p className="font-medium">{currentStatus.title}</p>
                <Badge variant={currentStatus.variant}>
                  {currentStatus.badge}
                </Badge>
              </div>

              <p className="max-w-xl text-sm text-muted-foreground">
                {currentStatus.description}
              </p>
            </div>
          </div>
        </div>

        {availableActions.length > 0 ? (
          <div className="flex flex-wrap gap-2 border-t pt-4">
            {availableActions.map((action) => {
              const ActionIcon = action.icon;

              return (
                <Button
                  key={action.status}
                  variant={action.variant}
                  disabled={isPending}
                  onClick={() => openConfirmation(action)}
                >
                  <ActionIcon className="mr-2 size-4" />
                  {action.label}
                </Button>
              );
            })}
          </div>
        ) : (
          <div className="border-t pt-4 text-sm text-muted-foreground">
            No further status changes are available for this campaign.
          </div>
        )}

        <AlertDialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>{selectedAction?.label}?</AlertDialogTitle>

              <AlertDialogDescription>
                {selectedAction?.description}
              </AlertDialogDescription>
            </AlertDialogHeader>

            <AlertDialogFooter>
              <AlertDialogCancel disabled={isPending}>Cancel</AlertDialogCancel>

              <AlertDialogAction
                onClick={handleStatusUpdate}
                disabled={isPending || !selectedAction}
              >
                {isPending ? (
                  <>
                    <Loader2 className="mr-2 size-4 animate-spin" />
                    Updating...
                  </>
                ) : (
                  (selectedAction?.confirmLabel ?? "Confirm")
                )}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </CardContent>
    </Card>
  );
}
