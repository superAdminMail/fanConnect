"use client";

import { useMemo, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/src/components/ui/card";
import type {
  AdminProgressDTO,
  AdminProgressStageStatus,
} from "@/src/lib/types/dto/admin-progress.dto";

import { StatusBadge } from "@/src/components/admin/campaigns/registration-detail/registration-detail-shared";
import {
  initializeSubmissionProgressAction,
  updateSubmissionStageAction,
  assignSubmissionStageAction,
  addSubmissionStageNoteAction,
} from "@/src/actions/admin/fan-progress/progress";

type AdminProgressClientProps = {
  initialData: AdminProgressDTO;
  selectedRegistrationId?: string;
};

const stageStatuses: {
  value: AdminProgressStageStatus | "ALL";
  label: string;
}[] = [
  { value: "ALL", label: "All stage statuses" },
  { value: "NOT_STARTED", label: "Not started" },
  { value: "IN_PROGRESS", label: "In progress" },
  { value: "PROCESSING", label: "Processing" },
  { value: "COMPLETED", label: "Completed" },
  { value: "BLOCKED", label: "Blocked" },
  { value: "SKIPPED", label: "Skipped" },
];

const editableStageStatuses = stageStatuses.filter(
  (status) => status.value !== "ALL",
);

function formatDate(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Not available";

  return new Intl.DateTimeFormat("en", {
    dateStyle: "medium",
  }).format(date);
}

export function AdminProgressClient({
  initialData,
  selectedRegistrationId,
}: AdminProgressClientProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const [search, setSearch] = useState("");
  const [campaignType, setCampaignType] = useState("ALL");
  const [stageStatus, setStageStatus] = useState<
    AdminProgressStageStatus | "ALL"
  >("ALL");
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({});

  const filteredSubmissions = useMemo(() => {
    const query = search.trim().toLowerCase();

    return initialData.submissions.filter((submission) => {
      const matchesRegistration =
        !selectedRegistrationId || submission.id === selectedRegistrationId;

      const matchesSearch =
        !query ||
        [
          submission.referenceCode,
          submission.campaign.title,
          submission.fan.firstName,
          submission.fan.lastName,
          submission.fan.email,
          submission.fan.phone,
        ]
          .filter(Boolean)
          .some((value) => value?.toLowerCase().includes(query));

      const matchesCampaign =
        campaignType === "ALL" || submission.campaign.type === campaignType;

      const matchesStageStatus =
        stageStatus === "ALL" ||
        submission.stages.some((stage) => stage.status === stageStatus);

      return (
        matchesRegistration &&
        matchesSearch &&
        matchesCampaign &&
        matchesStageStatus
      );
    });
  }, [
    initialData.submissions,
    search,
    campaignType,
    stageStatus,
    selectedRegistrationId,
  ]);

  const stats = [
    {
      label: "Approved registrations",
      value: initialData.submissions.length,
    },
    { label: "Not started", value: initialData.stats.notStarted },
    { label: "In progress", value: initialData.stats.inProgress },
    { label: "Processing", value: initialData.stats.processing },
    { label: "Completed", value: initialData.stats.completed },
    { label: "Blocked", value: initialData.stats.blocked },
  ];

  function runAction(
    action: () => Promise<{ success: boolean; message?: string }>,
  ) {
    startTransition(async () => {
      try {
        const result = await action();

        if (!result.success) {
          window.alert(result.message || "The action could not be completed.");
          return;
        }

        router.refresh();
      } catch (error) {
        window.alert(
          error instanceof Error
            ? error.message
            : "Something went wrong. Please try again.",
        );
      }
    });
  }

  function initializeProgress(submissionId: string) {
    if (
      !window.confirm(
        "Initialize progress stages for this approved registration?",
      )
    ) {
      return;
    }

    runAction(() => initializeSubmissionProgressAction(submissionId));
  }

  function updateStageStatus(
    stageId: string,
    status: AdminProgressStageStatus,
  ) {
    runAction(() => updateSubmissionStageAction(stageId, status));
  }

  function assignManager(stageId: string, assignedToId: string) {
    runAction(() => assignSubmissionStageAction(stageId, assignedToId || null));
  }

  function addStageNote(stageId: string) {
    const note = noteDrafts[stageId]?.trim();

    if (!note) return;

    runAction(async () => {
      const result = await addSubmissionStageNoteAction(stageId, note);

      if (result.success) {
        setNoteDrafts((current) => ({
          ...current,
          [stageId]: "",
        }));
      }

      return result;
    });
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        {stats.map((stat) => (
          <Card key={stat.label}>
            <CardContent className="p-4">
              <p className="text-sm text-muted-foreground">{stat.label}</p>
              <p className="mt-2 text-2xl font-bold tabular-nums">
                {stat.value}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>
            {selectedRegistrationId
              ? "Registration progress"
              : "Approved registrations"}
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            View and manage the progress of approved campaign registrations.
          </p>
        </CardHeader>

        <CardContent className="space-y-4">
          <div className="grid gap-3 md:grid-cols-3">
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search fan, campaign or reference..."
              className="h-10 w-full rounded-md border bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />

            <select
              value={campaignType}
              onChange={(event) => setCampaignType(event.target.value)}
              className="h-10 w-full rounded-md border bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <option value="ALL">All campaign types</option>
              <option value="GIVEAWAY">Giveaways</option>
              <option value="EVENT">Events</option>
            </select>

            <select
              value={stageStatus}
              onChange={(event) =>
                setStageStatus(
                  event.target.value as AdminProgressStageStatus | "ALL",
                )
              }
              className="h-10 w-full rounded-md border bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {stageStatuses.map((status) => (
                <option key={status.value} value={status.value}>
                  {status.label}
                </option>
              ))}
            </select>
          </div>

          {selectedRegistrationId && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border bg-muted/30 p-3">
              <p className="text-sm text-muted-foreground">
                Showing progress for one selected registration.
              </p>
              <Link
                href="/account/dashboard/admin/progress"
                className="text-sm font-medium text-primary hover:underline"
              >
                Show all registrations
              </Link>
            </div>
          )}

          <div className="flex items-center justify-between gap-3">
            <p className="text-sm text-muted-foreground">
              Showing {filteredSubmissions.length} of{" "}
              {initialData.submissions.length} registrations
            </p>

            {(search || campaignType !== "ALL" || stageStatus !== "ALL") && (
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setCampaignType("ALL");
                  setStageStatus("ALL");
                }}
                className="text-sm font-medium text-primary hover:underline"
              >
                Clear filters
              </button>
            )}
          </div>

          {filteredSubmissions.length === 0 ? (
            <div className="rounded-lg border border-dashed py-12 text-center">
              <p className="font-medium">No registrations found</p>
              <p className="mt-1 text-sm text-muted-foreground">
                There are no approved registrations matching these filters.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredSubmissions.map((submission) => {
                const completedStages = submission.stages.filter(
                  (stage) => stage.status === "COMPLETED",
                ).length;

                const totalStages = submission.stages.length;

                const progressPercentage =
                  totalStages === 0
                    ? 0
                    : Math.round((completedStages / totalStages) * 100);

                const hasUninitializedStages = submission.stages.some(
                  (stage) => stage.id === null,
                );

                return (
                  <details
                    key={submission.id}
                    open={submission.id === selectedRegistrationId}
                    className="group rounded-lg border"
                  >
                    <summary className="flex cursor-pointer list-none flex-col gap-4 p-4 md:flex-row md:items-center md:justify-between">
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="font-semibold">
                            {submission.fan.firstName} {submission.fan.lastName}
                          </p>
                          <StatusBadge status={submission.campaign.type} />
                        </div>

                        <p className="text-sm text-muted-foreground">
                          {submission.campaign.title}
                        </p>

                        <p className="font-mono text-xs text-muted-foreground">
                          {submission.referenceCode}
                        </p>
                      </div>

                      <div className="flex flex-col gap-2 md:w-64">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-muted-foreground">
                            Completed stages
                          </span>
                          <span className="font-medium tabular-nums">
                            {completedStages}/{totalStages}
                          </span>
                        </div>

                        <div className="h-2 overflow-hidden rounded-full bg-muted">
                          <div
                            className="h-full rounded-full bg-primary transition-all"
                            style={{ width: `${progressPercentage}%` }}
                          />
                        </div>

                        <p className="text-right text-xs text-muted-foreground">
                          {progressPercentage}% complete
                        </p>
                      </div>

                      <span className="text-sm text-muted-foreground group-open:hidden">
                        View progress ↓
                      </span>
                      <span className="hidden text-sm text-muted-foreground group-open:inline">
                        Hide progress ↑
                      </span>
                    </summary>

                    <div className="border-t bg-muted/20 p-4">
                      <div className="grid gap-6 lg:grid-cols-2">
                        <div className="space-y-3">
                          <div>
                            <h3 className="font-semibold">Progress stages</h3>
                            <p className="text-xs text-muted-foreground">
                              {formatDate(submission.submittedAt)}
                            </p>
                          </div>

                          {hasUninitializedStages && (
                            <button
                              type="button"
                              disabled={isPending}
                              onClick={() => initializeProgress(submission.id)}
                              className="w-full rounded-md bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              Initialize progress stages
                            </button>
                          )}

                          {submission.stages.length === 0 ? (
                            <p className="rounded-md border border-dashed p-4 text-sm text-muted-foreground">
                              No active progress stages have been configured for
                              this campaign.
                            </p>
                          ) : (
                            <div className="space-y-3">
                              {submission.stages.map((stage) => (
                                <div
                                  key={stage.campaignStageId}
                                  className="rounded-md border bg-background p-3"
                                >
                                  <div className="flex flex-wrap items-start justify-between gap-2">
                                    <div>
                                      <p className="text-sm font-medium">
                                        {stage.position + 1}. {stage.title}
                                      </p>
                                      {stage.description && (
                                        <p className="mt-1 text-xs text-muted-foreground">
                                          {stage.description}
                                        </p>
                                      )}
                                    </div>

                                    <StatusBadge status={stage.status} />
                                  </div>

                                  <div className="mt-3 space-y-1 text-xs text-muted-foreground">
                                    <p>
                                      Assigned to:{" "}
                                      {stage.assignedTo?.name || "Unassigned"}
                                    </p>
                                    {stage.startedAt && (
                                      <p>
                                        Started: {formatDate(stage.startedAt)}
                                      </p>
                                    )}
                                    {stage.completedAt && (
                                      <p>
                                        Completed:{" "}
                                        {formatDate(stage.completedAt)}
                                      </p>
                                    )}
                                    {!stage.isRequired && <p>Optional stage</p>}
                                  </div>

                                  {stage.adminNotes && (
                                    <p className="mt-3 whitespace-pre-wrap rounded-md bg-muted p-2 text-xs">
                                      {stage.adminNotes}
                                    </p>
                                  )}

                                  {stage.id ? (
                                    <div className="mt-4 space-y-3 border-t pt-3">
                                      <div className="space-y-1">
                                        <label
                                          htmlFor={`status-${stage.id}`}
                                          className="text-xs font-medium"
                                        >
                                          Update stage status
                                        </label>
                                        <select
                                          id={`status-${stage.id}`}
                                          value={stage.status}
                                          disabled={isPending}
                                          onChange={(event) =>
                                            updateStageStatus(
                                              stage.id!,
                                              event.target
                                                .value as AdminProgressStageStatus,
                                            )
                                          }
                                          className="h-10 w-full rounded-md border bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50"
                                        >
                                          {editableStageStatuses.map(
                                            (status) => (
                                              <option
                                                key={status.value}
                                                value={status.value}
                                              >
                                                {status.label}
                                              </option>
                                            ),
                                          )}
                                        </select>
                                      </div>

                                      <div className="space-y-1">
                                        <label
                                          htmlFor={`manager-${stage.id}`}
                                          className="text-xs font-medium"
                                        >
                                          Assign manager
                                        </label>
                                        <select
                                          id={`manager-${stage.id}`}
                                          value={stage.assignedTo?.id ?? ""}
                                          disabled={isPending}
                                          onChange={(event) =>
                                            assignManager(
                                              stage.id!,
                                              event.target.value,
                                            )
                                          }
                                          className="h-10 w-full rounded-md border bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50"
                                        >
                                          <option value="">Unassigned</option>
                                          {initialData.managers.map(
                                            (manager) => (
                                              <option
                                                key={manager.id}
                                                value={manager.id}
                                              >
                                                {manager.name}
                                              </option>
                                            ),
                                          )}
                                        </select>
                                      </div>

                                      <div className="space-y-1">
                                        <label
                                          htmlFor={`note-${stage.id}`}
                                          className="text-xs font-medium"
                                        >
                                          Add progress note
                                        </label>
                                        <textarea
                                          id={`note-${stage.id}`}
                                          rows={3}
                                          value={noteDrafts[stage.id] ?? ""}
                                          disabled={isPending}
                                          onChange={(event) =>
                                            setNoteDrafts((current) => ({
                                              ...current,
                                              [stage.id!]: event.target.value,
                                            }))
                                          }
                                          placeholder="Write an internal progress note..."
                                          className="w-full rounded-md border bg-background px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50"
                                        />
                                        <button
                                          type="button"
                                          disabled={
                                            isPending ||
                                            !noteDrafts[stage.id]?.trim()
                                          }
                                          onClick={() =>
                                            addStageNote(stage.id!)
                                          }
                                          className="rounded-md border px-3 py-2 text-xs font-medium hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50"
                                        >
                                          Add note
                                        </button>
                                      </div>
                                    </div>
                                  ) : (
                                    <p className="mt-3 rounded-md bg-muted p-2 text-xs text-muted-foreground">
                                      Initialize progress to enable stage
                                      management.
                                    </p>
                                  )}
                                </div>
                              ))}
                            </div>
                          )}
                        </div>

                        <div className="space-y-3">
                          <div>
                            <h3 className="font-semibold">Fan instructions</h3>
                            <p className="text-xs text-muted-foreground">
                              Instructions issued to this registration.
                            </p>
                          </div>

                          {submission.instructions.length === 0 ? (
                            <p className="rounded-md border border-dashed p-4 text-sm text-muted-foreground">
                              No instructions have been issued.
                            </p>
                          ) : (
                            <div className="space-y-3">
                              {submission.instructions.map((instruction) => (
                                <div
                                  key={instruction.id}
                                  className="rounded-md border bg-background p-3"
                                >
                                  <div className="flex flex-wrap items-center justify-between gap-2">
                                    <p className="text-sm font-medium">
                                      {instruction.title}
                                    </p>
                                    <StatusBadge status={instruction.status} />
                                  </div>

                                  {instruction.description && (
                                    <p className="mt-2 text-sm text-muted-foreground">
                                      {instruction.description}
                                    </p>
                                  )}

                                  {instruction.details && (
                                    <p className="mt-2 whitespace-pre-wrap text-sm">
                                      {instruction.details}
                                    </p>
                                  )}

                                  <p className="mt-3 text-xs text-muted-foreground">
                                    Issued {formatDate(instruction.issuedAt)}
                                    {instruction.settledAt &&
                                      ` · Settled ${formatDate(instruction.settledAt)}`}
                                  </p>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </details>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
