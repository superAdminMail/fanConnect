import Link from "next/link";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/src/components/ui/card";
import type { AdminCampaignRegistrationDetailDTO } from "@/src/lib/types/dto/admin-campaign-registration-detail.dto";
import { formatDate, StatusBadge } from "./registration-detail-shared";

type ProgressStagesCardProps = {
  registrationId: string;
  stages: AdminCampaignRegistrationDetailDTO["stages"];
};

export function ProgressStagesCard({
  registrationId,
  stages,
}: ProgressStagesCardProps) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between gap-4">
        <CardTitle>Progress Stages</CardTitle>

        <Link
          href={`/account/dashboard/admin/progress?registrationId=${encodeURIComponent(registrationId)}`}
          className="inline-flex h-9 shrink-0 items-center justify-center rounded-md bg-primary px-3 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
        >
          Update progress
        </Link>
      </CardHeader>

      <CardContent>
        {stages.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No progress stages have been configured for this registration.
          </p>
        ) : (
          <div className="space-y-5">
            {stages.map((stage, index) => (
              <div
                key={stage.id}
                className="relative space-y-3 rounded-lg border p-4"
              >
                <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                  <div className="space-y-1">
                    <p className="text-xs font-medium text-muted-foreground">
                      Stage {index + 1}
                      {stage.isRequired ? " · Required" : " · Optional"}
                    </p>
                    <h3 className="font-medium">{stage.title}</h3>
                    {stage.description && (
                      <p className="text-sm text-muted-foreground">
                        {stage.description}
                      </p>
                    )}
                  </div>

                  <StatusBadge status={stage.status} />
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <p className="text-xs text-muted-foreground">Assigned to</p>
                    <p className="text-sm font-medium">
                      {stage.assignedTo || "Not assigned"}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-muted-foreground">Started</p>
                    <p className="text-sm font-medium">
                      {formatDate(stage.startedAt)}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-muted-foreground">Completed</p>
                    <p className="text-sm font-medium">
                      {formatDate(stage.completedAt)}
                    </p>
                  </div>
                </div>

                {stage.adminNotes && (
                  <div className="rounded-md bg-muted/50 p-3">
                    <p className="mb-1 text-xs font-medium text-muted-foreground">
                      Admin notes
                    </p>
                    <p className="whitespace-pre-wrap text-sm">
                      {stage.adminNotes}
                    </p>
                  </div>
                )}

                {stage.activities.length > 0 && (
                  <div className="space-y-3 border-t pt-3">
                    <h4 className="text-sm font-medium">Activity history</h4>

                    <div className="space-y-3">
                      {stage.activities.map((activity) => (
                        <div key={activity.id} className="flex gap-3">
                          <div className="mt-1.5 size-2 shrink-0 rounded-full bg-muted-foreground" />

                          <div className="min-w-0 flex-1 space-y-1">
                            <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                              <p className="text-sm font-medium">
                                {activity.action.replaceAll("_", " ")}
                              </p>
                              <p className="text-xs text-muted-foreground">
                                {formatDate(activity.createdAt)}
                              </p>
                            </div>

                            {(activity.previousStatus ||
                              activity.newStatus) && (
                              <p className="text-xs text-muted-foreground">
                                {activity.previousStatus
                                  ? activity.previousStatus.replaceAll("_", " ")
                                  : "Initial"}{" "}
                                →{" "}
                                {activity.newStatus
                                  ? activity.newStatus.replaceAll("_", " ")
                                  : "No status"}
                              </p>
                            )}

                            {activity.note && (
                              <p className="whitespace-pre-wrap text-sm text-muted-foreground">
                                {activity.note}
                              </p>
                            )}

                            {activity.user && (
                              <p className="text-xs text-muted-foreground">
                                By {activity.user}
                              </p>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
