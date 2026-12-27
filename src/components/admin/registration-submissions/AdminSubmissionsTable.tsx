"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Eye, CheckCircle2, XCircle, Trophy, Gift, Plus } from "lucide-react";
import { Button } from "@/src/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/src/components/ui/card";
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
import {
  approveSubmissionAction,
  rejectSubmissionAction,
  markSubmissionNotSelectedAction,
  assignSubmissionPrizeAction,
} from "@/src/actions/admin/Registration-submissions/reviewRegistrationSubmissions";

type AdminSubmissionsTableProps = {
  submissions: AdminSubmissionDTO[];
};

type PrizeType = "CAR" | "GIFT_BOX" | "CASH_GIFT" | "OTHER_PHYSICAL";

const prizeTypes: { value: PrizeType; label: string }[] = [
  { value: "CAR", label: "Car" },
  { value: "GIFT_BOX", label: "Gift box" },
  { value: "CASH_GIFT", label: "Cash gift" },
  { value: "OTHER_PHYSICAL", label: "Other physical prize" },
];

function formatDate(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Not available";

  return new Intl.DateTimeFormat("en", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

export function AdminSubmissionsTable({
  submissions,
}: AdminSubmissionsTableProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const [activeSubmissionId, setActiveSubmissionId] = useState<string | null>(
    null,
  );
  const [rejectingSubmissionId, setRejectingSubmissionId] = useState<
    string | null
  >(null);
  const [assigningPrizeSubmissionId, setAssigningPrizeSubmissionId] = useState<
    string | null
  >(null);

  const [rejectionReason, setRejectionReason] = useState("");

  const [prizeName, setPrizeName] = useState("");
  const [prizeDescription, setPrizeDescription] = useState("");
  const [prizeType, setPrizeType] = useState<PrizeType>("GIFT_BOX");
  const [prizeQuantity, setPrizeQuantity] = useState("1");
  const [prizeImageFileAssetId, setPrizeImageFileAssetId] = useState("");

  const canReview = (status: AdminSubmissionDTO["status"]) =>
    status === "PENDING" || status === "UNDER_REVIEW";

  const resetPrizeForm = () => {
    setAssigningPrizeSubmissionId(null);
    setPrizeName("");
    setPrizeDescription("");
    setPrizeType("GIFT_BOX");
    setPrizeQuantity("1");
    setPrizeImageFileAssetId("");
  };

  const handleApprove = (submissionId: string) => {
    if (
      !window.confirm("Are you sure you want to approve this registration?")
    ) {
      return;
    }

    setActiveSubmissionId(submissionId);

    startTransition(async () => {
      const result = await approveSubmissionAction(submissionId);

      window.alert(result.message);

      if (result.success) {
        router.refresh();
      }

      setActiveSubmissionId(null);
    });
  };

  const handleReject = (submissionId: string) => {
    const reason = rejectionReason.trim();

    if (!reason) {
      window.alert("Please provide a reason for rejecting this registration.");
      return;
    }

    setActiveSubmissionId(submissionId);

    startTransition(async () => {
      const result = await rejectSubmissionAction(submissionId, reason);

      window.alert(result.message);

      if (result.success) {
        setRejectingSubmissionId(null);
        setRejectionReason("");
        router.refresh();
      }

      setActiveSubmissionId(null);
    });
  };

  const handleNotSelected = (submissionId: string) => {
    if (
      !window.confirm(
        "Mark this approved registration as not selected for a prize?",
      )
    ) {
      return;
    }

    setActiveSubmissionId(submissionId);

    startTransition(async () => {
      const result = await markSubmissionNotSelectedAction(submissionId);

      window.alert(result.message);

      if (result.success) {
        router.refresh();
      }

      setActiveSubmissionId(null);
    });
  };

  const handleAssignPrize = (submissionId: string) => {
    const name = prizeName.trim();
    const quantity = Number(prizeQuantity);

    if (!name) {
      window.alert("Please enter the prize name.");
      return;
    }

    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 1000) {
      window.alert("Enter a valid prize quantity between 1 and 1000.");
      return;
    }

    setActiveSubmissionId(submissionId);

    startTransition(async () => {
      const result = await assignSubmissionPrizeAction({
        submissionId,
        name,
        description: prizeDescription.trim() || undefined,
        type: prizeType,
        quantity,
        imageFileAssetId: prizeImageFileAssetId.trim() || undefined,
      });

      window.alert(result.message);

      if (result.success) {
        resetPrizeForm();
        router.refresh();
      }

      setActiveSubmissionId(null);
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>All registrations</CardTitle>
        <p className="text-sm text-muted-foreground">
          Review registrations, determine giveaway winners and assign prizes.
        </p>
      </CardHeader>

      <CardContent>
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
                  const isAssigningPrize =
                    assigningPrizeSubmissionId === submission.id;

                  const isGiveaway = submission.campaign.type === "GIVEAWAY";

                  const isApproved = submission.status === "APPROVED";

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
                                    {prize.image?.url && (
                                      <a
                                        href={prize.image.url}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="mb-2 block"
                                      >
                                        <img
                                          src={prize.image.url}
                                          alt={prize.name}
                                          className="h-20 w-full rounded object-cover"
                                        />
                                      </a>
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
                        {submission.campaign.type === "EVENT" ? (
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

                          {reviewable && !isRejecting && (
                            <div className="flex gap-2">
                              <Button
                                size="sm"
                                disabled={isPending}
                                onClick={() => handleApprove(submission.id)}
                              >
                                <CheckCircle2 className="mr-2 size-4" />
                                Approve
                              </Button>

                              <Button
                                size="sm"
                                variant="destructive"
                                disabled={isPending}
                                onClick={() => {
                                  setRejectingSubmissionId(submission.id);
                                  setRejectionReason("");
                                }}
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
                                  setRejectionReason(event.target.value)
                                }
                                maxLength={1000}
                                rows={3}
                                placeholder="Enter the reason for rejection..."
                                className="w-full resize-y rounded-md border bg-background px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
                              />

                              <p className="text-right text-xs text-muted-foreground">
                                {rejectionReason.length}/1000
                              </p>

                              <div className="flex justify-end gap-2">
                                <Button
                                  size="sm"
                                  variant="outline"
                                  disabled={isPending}
                                  onClick={() => {
                                    setRejectingSubmissionId(null);
                                    setRejectionReason("");
                                  }}
                                >
                                  Cancel
                                </Button>

                                <Button
                                  size="sm"
                                  variant="destructive"
                                  disabled={
                                    isPending || !rejectionReason.trim()
                                  }
                                  onClick={() => handleReject(submission.id)}
                                >
                                  {isActive
                                    ? "Rejecting..."
                                    : "Confirm rejection"}
                                </Button>
                              </div>
                            </div>
                          )}

                          {canDetermineWinner && !isAssigningPrize && (
                            <div className="flex w-full flex-col gap-2">
                              <Button
                                size="sm"
                                disabled={isPending}
                                onClick={() => {
                                  setAssigningPrizeSubmissionId(submission.id);
                                }}
                              >
                                <Trophy className="mr-2 size-4" />
                                Assign prize
                              </Button>

                              <Button
                                size="sm"
                                variant="outline"
                                disabled={isPending}
                                onClick={() => handleNotSelected(submission.id)}
                              >
                                Mark not selected
                              </Button>
                            </div>
                          )}

                          {canAssignPrize && !isAssigningPrize && (
                            <Button
                              size="sm"
                              variant="outline"
                              disabled={isPending}
                              onClick={() =>
                                setAssigningPrizeSubmissionId(submission.id)
                              }
                            >
                              <Plus className="mr-2 size-4" />
                              Add another prize
                            </Button>
                          )}

                          {isAssigningPrize && (
                            <div className="w-full min-w-64 space-y-3 rounded-md border p-3">
                              <p className="text-sm font-semibold">
                                Assign winning prize
                              </p>

                              <div className="space-y-1">
                                <label className="text-xs font-medium">
                                  Prize name
                                </label>
                                <input
                                  value={prizeName}
                                  onChange={(event) =>
                                    setPrizeName(event.target.value)
                                  }
                                  maxLength={150}
                                  placeholder="e.g. Premium gift package"
                                  className="w-full rounded-md border bg-background px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                />
                              </div>

                              <div className="space-y-1">
                                <label className="text-xs font-medium">
                                  Description
                                </label>
                                <textarea
                                  value={prizeDescription}
                                  onChange={(event) =>
                                    setPrizeDescription(event.target.value)
                                  }
                                  maxLength={2000}
                                  rows={2}
                                  placeholder="Describe the prize..."
                                  className="w-full resize-y rounded-md border bg-background px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                />
                              </div>

                              <div className="space-y-1">
                                <label className="text-xs font-medium">
                                  Prize type
                                </label>
                                <select
                                  value={prizeType}
                                  onChange={(event) =>
                                    setPrizeType(
                                      event.target.value as PrizeType,
                                    )
                                  }
                                  className="w-full rounded-md border bg-background px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                >
                                  {prizeTypes.map((type) => (
                                    <option key={type.value} value={type.value}>
                                      {type.label}
                                    </option>
                                  ))}
                                </select>
                              </div>

                              <div className="space-y-1">
                                <label className="text-xs font-medium">
                                  Quantity
                                </label>
                                <input
                                  type="number"
                                  min={1}
                                  max={1000}
                                  step={1}
                                  value={prizeQuantity}
                                  onChange={(event) =>
                                    setPrizeQuantity(event.target.value)
                                  }
                                  className="w-full rounded-md border bg-background px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                />
                              </div>

                              <div className="space-y-1">
                                <label className="text-xs font-medium">
                                  Image file asset ID (optional)
                                </label>
                                <input
                                  value={prizeImageFileAssetId}
                                  onChange={(event) =>
                                    setPrizeImageFileAssetId(event.target.value)
                                  }
                                  placeholder="Existing file asset ID"
                                  className="w-full rounded-md border bg-background px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                />
                              </div>

                              <div className="flex justify-end gap-2">
                                <Button
                                  size="sm"
                                  variant="outline"
                                  disabled={isPending}
                                  onClick={resetPrizeForm}
                                >
                                  Cancel
                                </Button>

                                <Button
                                  size="sm"
                                  disabled={
                                    isPending ||
                                    !prizeName.trim() ||
                                    !prizeQuantity
                                  }
                                  onClick={() =>
                                    handleAssignPrize(submission.id)
                                  }
                                >
                                  {isActive ? "Assigning..." : "Confirm prize"}
                                </Button>
                              </div>
                            </div>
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
      </CardContent>
    </Card>
  );
}
