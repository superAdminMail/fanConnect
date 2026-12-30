"use client";

import { useEffect, useState } from "react";
import { ArrowRight, Clock, ReceiptText } from "lucide-react";
import { toast } from "sonner";

import SupportReceiptDialog, {
  type SupportReceiptSubmission,
} from "./SupportReceiptDialog";

type ReceiptStatus = "PENDING" | "APPROVED" | "REJECTED" | null;

type SupportReceiptSectionProps = {
  currency: string;
  receiptStatus: ReceiptStatus;
  isSubmitting?: boolean;
  onSubmit: (data: SupportReceiptSubmission) => Promise<void>;
};

export default function SupportReceiptSection({
  currency,
  receiptStatus,
  isSubmitting = false,
  onSubmit,
}: SupportReceiptSectionProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [currentReceiptStatus, setCurrentReceiptStatus] =
    useState<ReceiptStatus>(receiptStatus);

  useEffect(() => {
    setCurrentReceiptStatus(receiptStatus);
  }, [receiptStatus]);

  const isPending = currentReceiptStatus === "PENDING";

  const description = isPending
    ? "Your payment receipt has been submitted successfully and is awaiting review by the event organiser."
    : currentReceiptStatus === "REJECTED"
      ? "Your previous payment receipt was rejected. You can submit a new receipt for review."
      : "Already made your contribution? Submit your payment amount and proof of payment for the event organiser to review.";

  const handleSubmit = async (data: SupportReceiptSubmission) => {
    try {
      await onSubmit(data);
      setCurrentReceiptStatus("PENDING");
      setIsOpen(false);
      toast.success("Your payment receipt has been submitted for review.");
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Unable to submit your payment receipt. Please try again.",
      );
    }
  };

  return (
    <>
      <section className="mt-6 rounded-2xl border border-[#C8C0B0] bg-[#F5F2EB] p-6 shadow-sm sm:p-8">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#E8E3D7] text-[#1D2D50]">
              <ReceiptText className="size-5" />
            </div>

            <div>
              <h2 className="font-bold text-[#1D2D50]">
                Submit payment receipt
              </h2>
              <p className="mt-1 max-w-lg text-sm leading-6 text-[#706B60]">
                {description}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setIsOpen(true)}
            disabled={isPending || isSubmitting}
            className={`inline-flex shrink-0 items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold transition ${
              isPending
                ? "cursor-not-allowed bg-amber-50 text-amber-700"
                : "bg-[#1D2D50] text-[#F5F2EB] hover:bg-[#2A3D62] disabled:cursor-not-allowed disabled:opacity-50"
            }`}
          >
            {isPending ? (
              <>
                <Clock className="size-4" />
                Pending Review
              </>
            ) : (
              <>
                Submit Support Receipt
                <ArrowRight className="size-4" />
              </>
            )}
          </button>
        </div>
      </section>

      {!isPending && (
        <SupportReceiptDialog
          currency={currency}
          isOpen={isOpen}
          isSubmitting={isSubmitting}
          onClose={() => setIsOpen(false)}
          onSubmit={handleSubmit}
        />
      )}
    </>
  );
}
