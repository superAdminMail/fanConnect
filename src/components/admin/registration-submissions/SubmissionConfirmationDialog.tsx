"use client";

import type { AdminSubmissionDTO } from "@/src/lib/types/dto/admin-submissions.dto";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/src/components/ui/alert-dialog";

type ConfirmationType = "APPROVE" | "NOT_SELECTED";

type SubmissionConfirmationDialogProps = {
  open: boolean;
  type: ConfirmationType | null;
  submission: AdminSubmissionDTO | null;
  isPending: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
};

export function SubmissionConfirmationDialog({
  open,
  type,
  submission,
  isPending,
  onOpenChange,
  onConfirm,
}: SubmissionConfirmationDialogProps) {
  const isApproval = type === "APPROVE";

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>
            {isApproval ? "Approve registration?" : "Mark as not selected?"}
          </AlertDialogTitle>

          <AlertDialogDescription>
            {isApproval
              ? "This will approve the fan's registration and allow you to proceed with the next applicable review stage."
              : "This will mark the approved fan as not selected for a prize. This action updates their winning status."}
          </AlertDialogDescription>
        </AlertDialogHeader>

        {submission && (
          <div className="rounded-lg border bg-muted/40 p-4">
            <p className="font-semibold">
              {submission.fan.firstName} {submission.fan.lastName}
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              {submission.campaign.title}
            </p>
            <p className="mt-2 font-mono text-xs text-muted-foreground">
              {submission.referenceCode}
            </p>
          </div>
        )}

        <AlertDialogFooter>
          <AlertDialogCancel disabled={isPending}>Cancel</AlertDialogCancel>

          <AlertDialogAction
            disabled={isPending || !submission}
            onClick={(event) => {
              event.preventDefault();
              onConfirm();
            }}
          >
            {isPending
              ? "Processing..."
              : isApproval
                ? "Yes, approve registration"
                : "Yes, mark not selected"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
