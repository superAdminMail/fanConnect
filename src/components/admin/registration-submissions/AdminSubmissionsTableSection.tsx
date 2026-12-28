"use client";

import Link from "next/link";
import {
  CheckCircle2,
  Eye,
  Gift,
  Plus,
  Trophy,
  Wallet,
  XCircle,
} from "lucide-react";

import { Button } from "@/src/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/src/components/ui/table";
import type { AdminSubmissionDTO } from "@/src/lib/types/dto/admin-submissions.dto";
import { StatusBadge } from "@/src/components/admin/campaigns/registration-detail/registration-detail-shared";

type ConfirmationType = "APPROVE" | "NOT_SELECTED";

type AdminSubmissionsTableSectionProps = {
  submissions: AdminSubmissionDTO[];
  isPending: boolean;
  activeSubmissionId: string | null;
  rejectingSubmissionId: string | null;
  rejectionReason: string;
  validationError: string;
  onRequestConfirmation: (
    type: ConfirmationType,
    submission: AdminSubmissionDTO,
  ) => void;
  onStartReject: (submissionId: string) => void;
  onCancelReject: () => void;
  onRejectionReasonChange: (value: string) => void;
  onReject: (submissionId: string) => void;
  onAssignPrize: (submissionId: string) => void;
  onAddPayment: (submissionId: string) => void;
};

function formatDate(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Not available";

  return new Intl.DateTimeFormat("en", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

export function AdminSubmissionsTableSection({
  submissions,
  isPending,
  activeSubmissionId,
  rejectingSubmissionId,
  rejectionReason,
  validationError,
  onRequestConfirmation,
  onStartReject,
  onCancelReject,
  onRejectionReasonChange,
  onReject,
  onAssignPrize,
  onAddPayment,
}: AdminSubmissionsTableSectionProps) {
  const canReview = (status: AdminSubmissionDTO["status"]) =>
    status === "PENDING" || status === "UNDER_REVIEW";

  return (
    <>
      {submissions.length === 0 ? (
        <div className="py-10 text-center">
          <p className="font-medium">No registrations found</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Try changing your search or filter criteria.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Fan</TableHead>
                <TableHead>Campaign</TableHead>
                <TableHead>Reference</TableHead>
                <TableHead>Registration</TableHead>
                <TableHead>Winning</TableHead>
                <TableHead>Assigned payment method</TableHead>
                <TableHead>Support payment</TableHead>
                <TableHead>Submitted</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {submissions.map((submission) => {
                const reviewable = canReview(submission.status);
                const isActive = activeSubmissionId === submission.id;
                const isRejecting = rejectingSubmissionId === submission.id;

                const isGiveaway = submission.campaign.type === "GIVEAWAY";
                const isApproved = submission.status === "APPROVED";
                const isEvent = submission.campaign.type === "EVENT";

                const assignment = submission.paymentMethodAssignment;

                const canDetermineWinner =
                  isGiveaway &&
                  isApproved &&
                  submission.winningStatus === "PENDING";

                const canAssignPrize =
                  isGiveaway &&
                  isApproved &&
                  submission.winningStatus !== "NOT_SELECTED";

                return (
                  <TableRow key={submission.id}>
                    <TableCell>
                      <div className="min-w-36 space-y-1">
                        <p className="font-medium">
                          {submission.fan.firstName} {submission.fan.lastName}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {submission.fan.email ||
                            submission.fan.phone ||
                            "No contact"}
                        </p>
                      </div>
                    </TableCell>

                    <TableCell>
                      <div className="min-w-36 space-y-1">
                        <p className="font-medium">
                          {submission.campaign.title}
                        </p>
                        <StatusBadge status={submission.campaign.type} />
                      </div>
                    </TableCell>

                    <TableCell>
                      <span className="whitespace-nowrap font-mono text-xs">
                        {submission.referenceCode}
                      </span>
                    </TableCell>

                    <TableCell>
                      <StatusBadge status={submission.status} />
                    </TableCell>

                    <TableCell>
                      {isGiveaway ? (
                        <div className="min-w-40 space-y-2">
                          <StatusBadge status={submission.winningStatus} />

                          {submission.prizes.length > 0 && (
                            <div className="space-y-2">
                              {submission.prizes.map((prize) => (
                                <div
                                  key={prize.id}
                                  className="rounded-md border p-2"
                                >
                                  {prize.images.length > 0 && (
                                    <div className="mb-2 grid grid-cols-2 gap-2">
                                      {prize.images.map((image) => (
                                        <a
                                          key={image.id}
                                          href={image.url ?? undefined}
                                          target="_blank"
                                          rel="noreferrer"
                                          className="block overflow-hidden rounded"
                                        >
                                          {image.url ? (
                                            <img
                                              src={image.url}
                                              alt={image.name || prize.name}
                                              className="h-20 w-full rounded object-cover"
                                            />
                                          ) : (
                                            <div className="flex h-20 items-center justify-center rounded bg-muted text-xs text-muted-foreground">
                                              Image unavailable
                                            </div>
                                          )}
                                        </a>
                                      ))}
                                    </div>
                                  )}

                                  <p className="flex items-center gap-1 text-sm font-medium">
                                    <Gift className="size-3.5" />
                                    {prize.name}
                                  </p>

                                  <p className="text-xs text-muted-foreground">
                                    {prize.type.replaceAll("_", " ")} · Qty{" "}
                                    {prize.quantity}
                                  </p>

                                  {prize.description && (
                                    <p className="mt-1 text-xs text-muted-foreground">
                                      {prize.description}
                                    </p>
                                  )}
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      ) : (
                        <span className="text-sm text-muted-foreground">
                          Not applicable
                        </span>
                      )}
                    </TableCell>

                    <TableCell>
                      {isEvent ? (
                        assignment ? (
                          <div className="min-w-36 space-y-1">
                            <div className="flex items-center gap-1.5 text-sm font-medium">
                              <Wallet className="size-4 text-muted-foreground" />
                              {assignment.paymentMethod === "BANK_TRANSFER"
                                ? "Bank Transfer"
                                : "Crypto"}
                            </div>
                            <p className="text-xs text-muted-foreground">
                              {assignment.destinationName}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              Assigned {formatDate(assignment.assignedAt)}
                            </p>
                          </div>
                        ) : (
                          <span className="text-sm text-muted-foreground">
                            {isApproved ? "Not assigned" : "Pending approval"}
                          </span>
                        )
                      ) : (
                        <span className="text-sm text-muted-foreground">
                          Not applicable
                        </span>
                      )}
                    </TableCell>

                    <TableCell>
                      {isEvent ? (
                        submission.supportPayment ? (
                          <div className="space-y-1">
                            <StatusBadge
                              status={submission.supportPayment.status}
                            />
                            <p className="text-xs text-muted-foreground">
                              {submission.supportPayment.currency}{" "}
                              {submission.supportPayment.amount}
                            </p>
                          </div>
                        ) : (
                          <span className="text-sm text-muted-foreground">
                            Not submitted
                          </span>
                        )
                      ) : (
                        <span className="text-sm text-muted-foreground">
                          Not applicable
                        </span>
                      )}
                    </TableCell>

                    <TableCell className="whitespace-nowrap text-sm text-muted-foreground">
                      {formatDate(submission.submittedAt)}
                    </TableCell>

                    <TableCell>
                      <div className="flex min-w-56 flex-col items-end gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          render={
                            <Link
                              href={`/account/dashboard/admin/campaigns/${submission.campaign.id}/registrations/${submission.id}`}
                            />
                          }
                        >
                          <Eye className="mr-2 size-4" />
                          View
                        </Button>

                        {isEvent && isApproved && (
                          <Button
                            size="sm"
                            variant="outline"
                            disabled={isPending}
                            onClick={() => onAddPayment(submission.id)}
                          >
                            <Plus className="mr-2 size-4" />
                            {assignment ? "Change Payment" : "Add Payment"}
                          </Button>
                        )}

                        {reviewable && !isRejecting && (
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              disabled={isPending}
                              onClick={() =>
                                onRequestConfirmation("APPROVE", submission)
                              }
                            >
                              <CheckCircle2 className="mr-2 size-4" />
                              Approve
                            </Button>

                            <Button
                              size="sm"
                              variant="destructive"
                              disabled={isPending}
                              onClick={() => onStartReject(submission.id)}
                            >
                              <XCircle className="mr-2 size-4" />
                              Reject
                            </Button>
                          </div>
                        )}

                        {isRejecting && (
                          <div className="w-full min-w-64 space-y-2">
                            <textarea
                              value={rejectionReason}
                              onChange={(event) =>
                                onRejectionReasonChange(event.target.value)
                              }
                              maxLength={1000}
                              rows={3}
                              placeholder="Enter the reason for rejection..."
                              className="w-full resize-y rounded-md border bg-background px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            />

                            <p className="text-right text-xs text-muted-foreground">
                              {rejectionReason.length}/1000
                            </p>

                            {validationError && (
                              <p className="text-xs text-destructive">
                                {validationError}
                              </p>
                            )}

                            <div className="flex justify-end gap-2">
                              <Button
                                size="sm"
                                variant="outline"
                                disabled={isPending}
                                onClick={onCancelReject}
                              >
                                Cancel
                              </Button>

                              <Button
                                size="sm"
                                variant="destructive"
                                disabled={isPending || !rejectionReason.trim()}
                                onClick={() => onReject(submission.id)}
                              >
                                {isActive
                                  ? "Rejecting..."
                                  : "Confirm rejection"}
                              </Button>
                            </div>
                          </div>
                        )}

                        {canDetermineWinner && (
                          <div className="flex w-full flex-col gap-2">
                            <Button
                              size="sm"
                              disabled={isPending}
                              onClick={() => onAssignPrize(submission.id)}
                            >
                              <Trophy className="mr-2 size-4" />
                              Assign prize
                            </Button>

                            <Button
                              size="sm"
                              variant="outline"
                              disabled={isPending}
                              onClick={() =>
                                onRequestConfirmation(
                                  "NOT_SELECTED",
                                  submission,
                                )
                              }
                            >
                              Mark not selected
                            </Button>
                          </div>
                        )}

                        {canAssignPrize && !canDetermineWinner && (
                          <Button
                            size="sm"
                            variant="outline"
                            disabled={isPending}
                            onClick={() => onAssignPrize(submission.id)}
                          >
                            <Plus className="mr-2 size-4" />
                            Add another prize
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      )}
    </>
  );
}
