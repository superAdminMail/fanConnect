"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/src/components/ui/card";

import type { AdminSubmissionDTO } from "@/src/lib/types/dto/admin-submissions.dto";

import {
  approveSubmissionAction,
  rejectSubmissionAction,
  markSubmissionNotSelectedAction,
} from "@/src/actions/admin/Registration-submissions/reviewRegistrationSubmissions";
import { AssignPrizeSection } from "@/src/components/admin/registration-submissions/AssignPrizeSection";

import { AddPaymentDialog } from "../payments/AddPaymentMethdDialog";
import { AdminSubmissionsTableSection } from "./AdminSubmissionsTableSection";
import { SubmissionConfirmationDialog } from "./SubmissionConfirmationDialog";
import { SubmissionFeedbackDialog } from "./SubmissionFeedbackDialog";

type AdminSubmissionsTableProps = {
  submissions: AdminSubmissionDTO[];
};

type ConfirmationType = "APPROVE" | "NOT_SELECTED";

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
  const [paymentSubmissionId, setPaymentSubmissionId] = useState<string | null>(
    null,
  );

  const [rejectionReason, setRejectionReason] = useState("");
  const [validationError, setValidationError] = useState("");

  const [confirmation, setConfirmation] = useState<{
    type: ConfirmationType;
    submission: AdminSubmissionDTO;
  } | null>(null);

  const [feedback, setFeedback] = useState<{
    title: string;
    message: string;
    success: boolean;
  } | null>(null);

  const canReview = (status: AdminSubmissionDTO["status"]) =>
    status === "PENDING" || status === "UNDER_REVIEW";

  const showFeedback = (message: string, success: boolean) => {
    setFeedback({
      title: success ? "Action completed" : "Action unsuccessful",
      message,
      success,
    });
  };

  const requestConfirmation = (
    type: ConfirmationType,
    submission: AdminSubmissionDTO,
  ) => {
    setConfirmation({ type, submission });
  };

  const handleConfirmAction = () => {
    if (!confirmation) return;

    const { type, submission } = confirmation;

    setActiveSubmissionId(submission.id);

    startTransition(async () => {
      try {
        const result =
          type === "APPROVE"
            ? await approveSubmissionAction(submission.id)
            : await markSubmissionNotSelectedAction(submission.id);

        setConfirmation(null);
        showFeedback(result.message, result.success);

        if (result.success) {
          router.refresh();
        }
      } catch {
        setConfirmation(null);
        showFeedback("Something went wrong. Please try again.", false);
      } finally {
        setActiveSubmissionId(null);
      }
    });
  };

  const handleReject = (submissionId: string) => {
    const reason = rejectionReason.trim();

    if (!reason) {
      setValidationError(
        "Please provide a reason for rejecting this registration.",
      );
      return;
    }

    setValidationError("");
    setActiveSubmissionId(submissionId);

    startTransition(async () => {
      try {
        const result = await rejectSubmissionAction(submissionId, reason);

        if (result.success) {
          setRejectingSubmissionId(null);
          setRejectionReason("");
          router.refresh();
        }

        showFeedback(result.message, result.success);
      } catch {
        showFeedback("Something went wrong. Please try again.", false);
      } finally {
        setActiveSubmissionId(null);
      }
    });
  };

  const handlePrizeSuccess = (message: string) => {
    showFeedback(message, true);
    router.refresh();
  };

  const selectedPrizeSubmission =
    submissions.find(
      (submission) => submission.id === assigningPrizeSubmissionId,
    ) ?? null;

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle>All registrations</CardTitle>
          <p className="text-sm text-muted-foreground">
            Review registrations, determine giveaway winners and assign prizes.
          </p>
        </CardHeader>

        <CardContent>
          <AdminSubmissionsTableSection
            submissions={submissions}
            isPending={isPending}
            activeSubmissionId={activeSubmissionId}
            rejectingSubmissionId={rejectingSubmissionId}
            rejectionReason={rejectionReason}
            validationError={validationError}
            onRequestConfirmation={requestConfirmation}
            onStartReject={(submissionId) => {
              setRejectingSubmissionId(submissionId);
              setRejectionReason("");
              setValidationError("");
            }}
            onCancelReject={() => {
              setRejectingSubmissionId(null);
              setRejectionReason("");
              setValidationError("");
            }}
            onRejectionReasonChange={(value) => {
              setRejectionReason(value);
              setValidationError("");
            }}
            onReject={handleReject}
            onAssignPrize={(submissionId) => {
              setAssigningPrizeSubmissionId(submissionId);
              setValidationError("");
            }}
            onAddPayment={setPaymentSubmissionId}
          />
        </CardContent>
      </Card>

      <AddPaymentDialog
        open={paymentSubmissionId !== null}
        submissionId={paymentSubmissionId ?? ""}
        onOpenChange={(open) => {
          if (!open) setPaymentSubmissionId(null);
        }}
        onSuccess={() => router.refresh()}
      />

      <AssignPrizeSection
        open={assigningPrizeSubmissionId !== null}
        submission={selectedPrizeSubmission}
        onOpenChange={(open) => {
          if (!open) {
            setAssigningPrizeSubmissionId(null);
          }
        }}
        onSuccess={handlePrizeSuccess}
      />

      <SubmissionConfirmationDialog
        open={confirmation !== null}
        type={confirmation?.type ?? null}
        submission={confirmation?.submission ?? null}
        isPending={isPending}
        onOpenChange={(open: boolean) => {
          if (!open && !isPending) {
            setConfirmation(null);
          }
        }}
        onConfirm={handleConfirmAction}
      />

      <SubmissionFeedbackDialog
        open={feedback !== null}
        title={feedback?.title ?? ""}
        message={feedback?.message ?? ""}
        onClose={() => setFeedback(null)}
      />
    </>
  );
}
