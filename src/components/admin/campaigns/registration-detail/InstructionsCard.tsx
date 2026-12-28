"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  FileText,
  Paperclip,
  MessageSquare,
  CalendarDays,
  User,
  Trash2,
  Loader2,
  CheckCircle2,
  RotateCcw,
} from "lucide-react";

import { Button } from "@/src/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/src/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/src/components/ui/dialog";
import { Input } from "@/src/components/ui/input";
import { Label } from "@/src/components/ui/label";
import { Textarea } from "@/src/components/ui/textarea";

import FileUpload, {
  type UploadedAsset,
} from "@/src/components/shared/FileUpload";

import type { AdminCampaignRegistrationDetailDTO } from "@/src/lib/types/dto/admin-campaign-registration-detail.dto";
import { formatDate, StatusBadge } from "./registration-detail-shared";

import { createSubmissionInstructionAction } from "@/src/actions/admin/registration-instruction/registration-instructions";
import { deleteSubmissionInstructionAction } from "@/src/actions/admin/registration-instruction/delete-submission-instruction";
import { reviewInstructionResponseAction } from "@/src/actions/admin/registration-instruction/review-instruction-response";

import FanImagePreview from "@/src/components/fan/tracking/FanImagePreview";

type InstructionsCardProps = {
  campaignId: string;
  submissionId: string;
  instructions: AdminCampaignRegistrationDetailDTO["instructions"];
};

type InstructionMode = "INFORMATIONAL" | "REQUIRES_RESPONSE";
type InstructionResponseType = "TEXT" | "FILE" | "TEXT_AND_FILE";
type ReviewDecision = "ACCEPTED" | "ACTION_REQUIRED";

const responseTypeLabels: Record<InstructionResponseType, string> = {
  TEXT: "Written response",
  FILE: "File attachment",
  TEXT_AND_FILE: "Written response and file attachment",
};

export function InstructionsCard({
  campaignId,
  submissionId,
  instructions,
}: InstructionsCardProps) {
  const router = useRouter();

  const [open, setOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [instructionToDelete, setInstructionToDelete] = useState<string | null>(
    null,
  );
  const [deletingInstructionId, setDeletingInstructionId] = useState<
    string | null
  >(null);

  const [reviewDialogOpen, setReviewDialogOpen] = useState(false);
  const [responseToReview, setResponseToReview] = useState<string | null>(null);
  const [adminFeedback, setAdminFeedback] = useState("");
  const [reviewingResponseId, setReviewingResponseId] = useState<string | null>(
    null,
  );

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [details, setDetails] = useState("");
  const [mode, setMode] = useState<InstructionMode>("INFORMATIONAL");
  const [responseType, setResponseType] =
    useState<InstructionResponseType>("TEXT");
  const [dueAt, setDueAt] = useState("");
  const [attachments, setAttachments] = useState<UploadedAsset[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  function resetForm() {
    setTitle("");
    setDescription("");
    setDetails("");
    setMode("INFORMATIONAL");
    setResponseType("TEXT");
    setDueAt("");
    setAttachments([]);
  }

  function handleOpenChange(nextOpen: boolean) {
    if (!nextOpen && (isSubmitting || attachments.length > 0)) {
      if (attachments.length > 0 && !isSubmitting) {
        toast.error(
          "Remove the uploaded attachments before closing this form.",
        );
      }
      return;
    }

    setOpen(nextOpen);

    if (!nextOpen) {
      resetForm();
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!title.trim()) {
      toast.error("Enter an instruction title.");
      return;
    }

    setIsSubmitting(true);

    try {
      const result = await createSubmissionInstructionAction({
        campaignId,
        submissionId,
        title: title.trim(),
        description: description.trim() || null,
        details: details.trim() || null,
        mode,
        responseType: mode === "REQUIRES_RESPONSE" ? responseType : null,
        dueAt:
          mode === "REQUIRES_RESPONSE" && dueAt
            ? new Date(`${dueAt}T23:59:59`)
            : null,
        position: instructions.length,
        attachmentFileAssetIds: attachments.map((file) => file.id),
      });

      if (!result.success) {
        toast.error(result.message);
        return;
      }

      toast.success(result.message);
      setOpen(false);
      resetForm();
      router.refresh();
    } catch {
      toast.error("Unable to add this instruction. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleDeleteInstruction() {
    if (!instructionToDelete) return;

    setDeletingInstructionId(instructionToDelete);

    try {
      const result =
        await deleteSubmissionInstructionAction(instructionToDelete);

      if (!result.success) {
        toast.error(result.message);
        return;
      }

      toast.success(result.message);
      setDeleteDialogOpen(false);
      setInstructionToDelete(null);
      router.refresh();
    } catch {
      toast.error("Unable to delete this instruction. Please try again.");
    } finally {
      setDeletingInstructionId(null);
    }
  }

  function openDeleteDialog(instructionId: string) {
    setInstructionToDelete(instructionId);
    setDeleteDialogOpen(true);
  }

  function handleDeleteDialogChange(nextOpen: boolean) {
    if (deletingInstructionId) return;

    setDeleteDialogOpen(nextOpen);

    if (!nextOpen) {
      setInstructionToDelete(null);
    }
  }

  function openCorrectionDialog(responseId: string) {
    setResponseToReview(responseId);
    setAdminFeedback("");
    setReviewDialogOpen(true);
  }

  function handleReviewDialogChange(nextOpen: boolean) {
    if (reviewingResponseId) return;

    setReviewDialogOpen(nextOpen);

    if (!nextOpen) {
      setResponseToReview(null);
      setAdminFeedback("");
    }
  }

  async function handleReviewResponse(
    responseId: string,
    decision: ReviewDecision,
    feedback?: string,
  ) {
    if (decision === "ACTION_REQUIRED" && !feedback?.trim()) {
      toast.error("Provide feedback explaining what the fan needs to correct.");
      return;
    }

    setReviewingResponseId(responseId);

    try {
      const result = await reviewInstructionResponseAction({
        responseId,
        decision,
        adminFeedback: decision === "ACTION_REQUIRED" ? feedback?.trim() : null,
      });

      if (!result.success) {
        toast.error(result.message);
        return;
      }

      toast.success(result.message);

      if (decision === "ACTION_REQUIRED") {
        setReviewDialogOpen(false);
        setResponseToReview(null);
        setAdminFeedback("");
      }

      router.refresh();
    } catch {
      toast.error("Unable to review this response. Please try again.");
    } finally {
      setReviewingResponseId(null);
    }
  }

  async function handleAcceptResponse(responseId: string) {
    await handleReviewResponse(responseId, "ACCEPTED");
  }

  async function handleRequestCorrection() {
    if (!responseToReview) return;

    await handleReviewResponse(
      responseToReview,
      "ACTION_REQUIRED",
      adminFeedback,
    );
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between gap-4">
        <CardTitle>Instructions</CardTitle>

        <Dialog open={open} onOpenChange={handleOpenChange}>
          <DialogTrigger render={<Button size="sm">Add instruction</Button>} />

          <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
            <DialogHeader>
              <DialogTitle>Add instruction</DialogTitle>
              <DialogDescription>
                Share an update with the fan or request information or documents
                from them.
              </DialogDescription>
            </DialogHeader>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="instruction-title">Title</Label>
                <Input
                  id="instruction-title"
                  value={title}
                  onChange={(event) => setTitle(event.target.value)}
                  placeholder="e.g. Confirm your delivery address"
                  maxLength={150}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="instruction-mode">Instruction type</Label>
                <select
                  id="instruction-mode"
                  value={mode}
                  onChange={(event) =>
                    setMode(event.target.value as InstructionMode)
                  }
                  className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
                >
                  <option value="INFORMATIONAL">
                    Informational — no response required
                  </option>
                  <option value="REQUIRES_RESPONSE">
                    Requires response — fan must respond
                  </option>
                </select>
              </div>

              {mode === "REQUIRES_RESPONSE" && (
                <div className="space-y-2">
                  <Label htmlFor="instruction-response-type">
                    Required response
                  </Label>

                  <select
                    id="instruction-response-type"
                    value={responseType}
                    onChange={(event) =>
                      setResponseType(
                        event.target.value as InstructionResponseType,
                      )
                    }
                    className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
                  >
                    <option value="TEXT">Written response</option>
                    <option value="FILE">File attachment</option>
                    <option value="TEXT_AND_FILE">
                      Written response and file attachment
                    </option>
                  </select>

                  <p className="text-xs text-muted-foreground">
                    {responseTypeLabels[responseType]}
                  </p>
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="instruction-description">
                  Description (Optional)
                </Label>
                <Input
                  id="instruction-description"
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                  placeholder="Briefly explain the instruction"
                  maxLength={500}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="instruction-details">Details (Optional)</Label>
                <Textarea
                  id="instruction-details"
                  value={details}
                  onChange={(event) => setDetails(event.target.value)}
                  placeholder="Provide additional steps or requirements..."
                  rows={5}
                  maxLength={5000}
                />
              </div>

              {mode === "REQUIRES_RESPONSE" && (
                <div className="space-y-2">
                  <Label htmlFor="instruction-due-date">
                    Response deadline (Optional)
                  </Label>
                  <Input
                    id="instruction-due-date"
                    type="date"
                    value={dueAt}
                    onChange={(event) => setDueAt(event.target.value)}
                    min={new Date().toLocaleDateString("en-CA")}
                  />
                </div>
              )}

              <div className="space-y-2">
                <Label>Attachments (Optional)</Label>
                <FileUpload
                  endpoint="photoManager"
                  multiple
                  maxFiles={5}
                  disabled={isSubmitting}
                  onUploadComplete={(uploadedFiles) => {
                    setAttachments((current) => [...current, ...uploadedFiles]);
                  }}
                  onRemove={(file) => {
                    setAttachments((current) =>
                      current.filter((item) => item.id !== file.id),
                    );
                  }}
                />
                <p className="text-xs text-muted-foreground">
                  Attach supporting images for the fan to view.
                </p>
              </div>

              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  disabled={isSubmitting}
                  onClick={() => handleOpenChange(false)}
                >
                  Cancel
                </Button>

                <Button
                  type="submit"
                  disabled={isSubmitting || attachments.length > 5}
                >
                  {isSubmitting ? "Adding..." : "Add instruction"}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </CardHeader>

      <CardContent>
        {instructions.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No instructions have been issued.
          </p>
        ) : (
          <div className="space-y-5">
            {instructions.map((instruction) => (
              <div
                key={instruction.id}
                className="space-y-4 rounded-lg border p-4"
              >
                <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                  <div className="space-y-1">
                    <p className="text-xs font-medium text-muted-foreground">
                      Instruction {instruction.position + 1}
                    </p>
                    <h3 className="font-medium">{instruction.title}</h3>
                  </div>

                  <div className="flex items-center gap-2">
                    <StatusBadge
                      status={
                        instruction.status ??
                        (instruction.mode === "INFORMATIONAL"
                          ? "INFORMATIONAL"
                          : "PENDING")
                      }
                    />

                    <Button
                      type="button"
                      size="icon-sm"
                      variant="ghost"
                      className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                      disabled={deletingInstructionId === instruction.id}
                      onClick={() => openDeleteDialog(instruction.id)}
                      aria-label={`Delete ${instruction.title}`}
                      title="Delete instruction"
                    >
                      {deletingInstructionId === instruction.id ? (
                        <Loader2 className="size-4 animate-spin" />
                      ) : (
                        <Trash2 className="size-4" />
                      )}
                    </Button>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  <span className="rounded-full bg-muted px-2.5 py-1 text-xs font-medium">
                    {instruction.mode === "INFORMATIONAL"
                      ? "Informational"
                      : "Response required"}
                  </span>

                  {instruction.responseType && (
                    <span className="rounded-full bg-muted px-2.5 py-1 text-xs font-medium">
                      {responseTypeLabels[instruction.responseType]}
                    </span>
                  )}
                </div>

                {instruction.description && (
                  <p className="text-sm text-muted-foreground">
                    {instruction.description}
                  </p>
                )}

                {instruction.details && (
                  <div className="whitespace-pre-wrap rounded-md bg-muted/50 p-3 text-sm">
                    {instruction.details}
                  </div>
                )}

                {instruction.attachments.length > 0 && (
                  <div className="space-y-3">
                    <p className="flex items-center gap-2 text-sm font-medium">
                      <Paperclip className="size-4" />
                      Instruction attachments
                    </p>

                    <FanImagePreview
                      images={instruction.attachments
                        .filter(
                          (attachment) =>
                            attachment.url &&
                            attachment.mimeType.startsWith("image/"),
                        )
                        .map((attachment, index) => ({
                          id: attachment.id,
                          url: attachment.url!,
                          name: `Item ${index + 1}`,
                        }))}
                    />

                    {instruction.attachments
                      .filter(
                        (attachment) =>
                          !attachment.mimeType.startsWith("image/"),
                      )
                      .map((attachment) => (
                        <a
                          key={attachment.id}
                          href={attachment.url ?? "#"}
                          target="_blank"
                          rel="noreferrer"
                          className="flex items-center gap-2 rounded-md border p-2 text-sm hover:bg-muted"
                        >
                          <FileText className="size-4 shrink-0" />
                          <span className="truncate">
                            {attachment.originalName}
                          </span>
                        </a>
                      ))}
                  </div>
                )}

                {instruction.dueAt && (
                  <p className="flex items-center gap-2 text-sm text-muted-foreground">
                    <CalendarDays className="size-4" />
                    Response deadline: {formatDate(instruction.dueAt)}
                  </p>
                )}

                {instruction.responses.length > 0 && (
                  <div className="space-y-3 border-t pt-4">
                    <div className="flex items-center gap-2">
                      <MessageSquare className="size-4" />
                      <h4 className="text-sm font-semibold">
                        Fan responses ({instruction.responses.length})
                      </h4>
                    </div>

                    {instruction.responses.map((response, index) => (
                      <div
                        key={response.id}
                        className="space-y-3 rounded-md bg-muted/40 p-3"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <p className="text-xs font-medium text-muted-foreground">
                            Response attempt{" "}
                            {instruction.responses.length - index}
                          </p>
                          <StatusBadge status={response.status} />
                        </div>

                        {response.message && (
                          <div className="rounded-md border bg-background p-3">
                            <p className="mb-1 text-xs font-semibold">
                              Fan's response
                            </p>
                            <p className="whitespace-pre-wrap text-sm">
                              {response.message}
                            </p>
                          </div>
                        )}

                        {response.attachments.length > 0 && (
                          <div className="space-y-3">
                            <p className="flex items-center gap-2 text-xs font-semibold">
                              <Paperclip className="size-3.5" />
                              Supporting attachments
                            </p>

                            <FanImagePreview
                              images={response.attachments
                                .filter(
                                  (attachment) =>
                                    attachment.url &&
                                    attachment.mimeType.startsWith("image/"),
                                )
                                .map((attachment, attachmentIndex) => ({
                                  id: attachment.id,
                                  url: attachment.url!,
                                  name: `Item ${attachmentIndex + 1}`,
                                }))}
                            />

                            {response.attachments
                              .filter(
                                (attachment) =>
                                  !attachment.mimeType.startsWith("image/"),
                              )
                              .map((attachment) => (
                                <a
                                  key={attachment.id}
                                  href={attachment.url ?? "#"}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="flex items-center gap-2 rounded-md border bg-background p-2 text-sm hover:bg-muted"
                                >
                                  <FileText className="size-4 shrink-0" />
                                  <span className="truncate">
                                    {attachment.originalName}
                                  </span>
                                </a>
                              ))}
                          </div>
                        )}

                        {response.adminFeedback && (
                          <div className="rounded-md border bg-background p-3">
                            <p className="mb-1 text-xs font-semibold">
                              Admin feedback
                            </p>
                            <p className="whitespace-pre-wrap text-sm text-muted-foreground">
                              {response.adminFeedback}
                            </p>
                          </div>
                        )}

                        <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                          <span>
                            Submitted {formatDate(response.submittedAt)}
                          </span>

                          {response.reviewedAt && (
                            <span>
                              Reviewed {formatDate(response.reviewedAt)}
                            </span>
                          )}

                          {response.reviewedBy && (
                            <span className="flex items-center gap-1">
                              <User className="size-3" />
                              {response.reviewedBy}
                            </span>
                          )}
                        </div>

                        {response.status === "SUBMITTED" && (
                          <div className="flex flex-wrap gap-2 border-t pt-3">
                            <Button
                              type="button"
                              size="sm"
                              disabled={reviewingResponseId !== null}
                              onClick={() => handleAcceptResponse(response.id)}
                            >
                              {reviewingResponseId === response.id ? (
                                <Loader2 className="mr-2 size-4 animate-spin" />
                              ) : (
                                <CheckCircle2 className="mr-2 size-4" />
                              )}
                              Accept response
                            </Button>

                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              disabled={reviewingResponseId !== null}
                              onClick={() => openCorrectionDialog(response.id)}
                            >
                              <RotateCcw className="mr-2 size-4" />
                              Request correction
                            </Button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                <div className="grid gap-3 border-t pt-3 sm:grid-cols-2">
                  <div>
                    <p className="text-xs text-muted-foreground">Issued</p>
                    <p className="text-sm font-medium">
                      {formatDate(instruction.issuedAt)}
                    </p>
                  </div>

                  {instruction.settledAt && (
                    <div>
                      <p className="text-xs text-muted-foreground">Settled</p>
                      <p className="text-sm font-medium">
                        {formatDate(instruction.settledAt)}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>

      <Dialog open={reviewDialogOpen} onOpenChange={handleReviewDialogChange}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Request a correction</DialogTitle>
            <DialogDescription>
              Explain what the fan needs to correct or provide. The fan will be
              able to submit another response after this review.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-2">
            <Label htmlFor="instruction-admin-feedback">
              Correction instructions
            </Label>
            <Textarea
              id="instruction-admin-feedback"
              value={adminFeedback}
              onChange={(event) => setAdminFeedback(event.target.value)}
              placeholder="Explain what needs to be corrected..."
              rows={5}
              maxLength={2000}
              required
            />
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={reviewingResponseId !== null}
              onClick={() => handleReviewDialogChange(false)}
            >
              Cancel
            </Button>

            <Button
              type="button"
              disabled={reviewingResponseId !== null || !adminFeedback.trim()}
              onClick={handleRequestCorrection}
            >
              {reviewingResponseId === responseToReview ? (
                <>
                  <Loader2 className="mr-2 size-4 animate-spin" />
                  Submitting...
                </>
              ) : (
                "Send correction request"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={deleteDialogOpen} onOpenChange={handleDeleteDialogChange}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Delete instruction?</DialogTitle>
            <DialogDescription>
              This will permanently delete this instruction and its attached
              relationship records. Instructions with fan response history
              cannot be deleted.
            </DialogDescription>
          </DialogHeader>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={deletingInstructionId !== null}
              onClick={() => handleDeleteDialogChange(false)}
            >
              Cancel
            </Button>

            <Button
              type="button"
              variant="destructive"
              disabled={deletingInstructionId !== null}
              onClick={handleDeleteInstruction}
            >
              {deletingInstructionId ? (
                <>
                  <Loader2 className="mr-2 size-4 animate-spin" />
                  Deleting...
                </>
              ) : (
                <>
                  <Trash2 className="mr-2 size-4" />
                  Delete instruction
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  );
}
