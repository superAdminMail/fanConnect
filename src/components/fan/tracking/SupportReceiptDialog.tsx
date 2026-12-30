"use client";

import { useState, type FormEvent } from "react";
import { FileImage, FileText, Loader2, Trash2, Upload, X } from "lucide-react";
import { toast } from "sonner";
import { UploadButton } from "@/src/utils/uploadthing";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/src/components/ui/alert-dialog";
import { Button } from "@/src/components/ui/button";
import { Input } from "@/src/components/ui/input";
import { Label } from "@/src/components/ui/label";
import { deleteFanReceiptAction } from "@/src/actions/files/deleteFanReceipt";

export type SupportReceiptSubmission = {
  amount: number;
  paymentReference: string;
  fanNote: string;
  proofFileAssetId: string;
};

type ReceiptFile = {
  assetId: string;
  name: string;
  url: string;
  type: string;
};

type SupportReceiptDialogProps = {
  currency: string;
  isOpen: boolean;
  isSubmitting?: boolean;
  onClose: () => void;
  onSubmit: (data: SupportReceiptSubmission) => Promise<void>;
};

export default function SupportReceiptDialog({
  currency,
  isOpen,
  isSubmitting = false,
  onClose,
  onSubmit,
}: SupportReceiptDialogProps) {
  const [amount, setAmount] = useState("");
  const [paymentReference, setPaymentReference] = useState("");
  const [fanNote, setFanNote] = useState("");
  const [receipt, setReceipt] = useState<ReceiptFile | null>(null);
  const [originalReceipt, setOriginalReceipt] = useState<ReceiptFile | null>(
    null,
  );
  const [isReplacing, setIsReplacing] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isSubmittingForm, setIsSubmittingForm] = useState(false);

  const isBusy = isSubmitting || isSubmittingForm || isUploading || isDeleting;

  const resetForm = () => {
    setAmount("");
    setPaymentReference("");
    setFanNote("");
    setReceipt(null);
    setOriginalReceipt(null);
    setIsReplacing(false);
    setIsUploading(false);
    setIsDeleting(false);
  };

  const handleOpenChange = (open: boolean) => {
    if (open || isBusy) return;

    resetForm();
    onClose();
  };

  const handleChangeReceipt = () => {
    if (!receipt || isBusy) return;

    setOriginalReceipt(receipt);
    setIsReplacing(true);
  };

  const handleCancelReplacement = () => {
    if (isBusy) return;

    setReceipt(originalReceipt);
    setOriginalReceipt(null);
    setIsReplacing(false);
  };

  const handleRemoveReceipt = async () => {
    if (!receipt || isBusy) return;

    setIsDeleting(true);

    try {
      const result = await deleteFanReceiptAction(receipt.assetId);

      if ("error" in result) {
        toast.error(result.error);
        return;
      }

      setReceipt(null);
      setOriginalReceipt(null);
      setIsReplacing(false);

      toast.success("Receipt removed successfully.");
    } catch {
      toast.error("Unable to remove the receipt. Please try again.");
    } finally {
      setIsDeleting(false);
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (isBusy) return;

    const parsedAmount = Number(amount);

    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      toast.error("Enter a valid contribution amount.");
      return;
    }

    if (!receipt) {
      toast.error("Please upload your payment receipt.");
      return;
    }

    if (isReplacing) {
      toast.error("Please finish replacing your receipt first.");
      return;
    }

    setIsSubmittingForm(true);

    try {
      await onSubmit({
        amount: parsedAmount,
        paymentReference: paymentReference.trim(),
        fanNote: fanNote.trim(),
        proofFileAssetId: receipt.assetId,
      });

      resetForm();
    } finally {
      setIsSubmittingForm(false);
    }
  };

  const showUploader = !receipt || isReplacing;

  return (
    <AlertDialog open={isOpen} onOpenChange={handleOpenChange}>
      <AlertDialogContent className="max-h-[90vh] overflow-y-auto border border-[#C8C0B0] bg-[#F5F2EB] sm:max-w-lg">
        <AlertDialogHeader>
          <AlertDialogTitle className="text-[#1D2D50]">
            Submit Support Receipt
          </AlertDialogTitle>
          <AlertDialogDescription className="text-[#706B60]">
            Enter the amount you contributed and upload your payment receipt for
            verification.
          </AlertDialogDescription>
        </AlertDialogHeader>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-2">
            <Label htmlFor="support-amount" className="text-[#25251F]">
              Contribution Amount ({currency})
            </Label>
            <Input
              id="support-amount"
              type="number"
              min="0.01"
              step="0.01"
              inputMode="decimal"
              placeholder="Enter amount"
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
              disabled={isBusy}
              required
              className="border-[#C8C0B0] bg-white text-[#25251F] placeholder:text-[#817968] focus-visible:ring-[#1D2D50]"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="payment-reference" className="text-[#25251F]">
              Transaction Reference
              <span className="ml-1 font-normal text-[#817968]">
                (Optional)
              </span>
            </Label>
            <Input
              id="payment-reference"
              placeholder="Enter your transaction reference"
              value={paymentReference}
              onChange={(event) => setPaymentReference(event.target.value)}
              disabled={isBusy}
              maxLength={150}
              className="border-[#C8C0B0] bg-white text-[#25251F] placeholder:text-[#817968] focus-visible:ring-[#1D2D50]"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="fan-note" className="text-[#25251F]">
              Additional Note
              <span className="ml-1 font-normal text-[#817968]">
                (Optional)
              </span>
            </Label>
            <textarea
              id="fan-note"
              value={fanNote}
              onChange={(event) => setFanNote(event.target.value)}
              disabled={isBusy}
              maxLength={1000}
              rows={3}
              placeholder="Add any information about your payment..."
              className="w-full rounded-md border border-[#C8C0B0] bg-white px-3 py-2 text-sm text-[#25251F] outline-none placeholder:text-[#817968] focus-visible:ring-2 focus-visible:ring-[#1D2D50] disabled:cursor-not-allowed disabled:opacity-50"
            />
          </div>

          <div className="space-y-2">
            <Label className="text-[#25251F]">Payment Receipt</Label>

            <div className="space-y-4 rounded-lg border border-dashed border-[#C8C0B0] bg-[#E8E3D7]/50 p-4">
              {receipt && (
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    {receipt.type === "application/pdf" ? (
                      <FileText className="size-8 shrink-0 text-[#1D2D50]" />
                    ) : (
                      <FileImage className="size-8 shrink-0 text-[#1D2D50]" />
                    )}

                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-[#25251F]">
                        {receipt.name}
                      </p>
                      <p className="text-xs text-[#817968]">
                        Receipt uploaded successfully
                      </p>
                    </div>
                  </div>

                  {receipt.type === "application/pdf" ? (
                    <iframe
                      src={receipt.url}
                      title="Payment receipt PDF preview"
                      className="h-80 w-full rounded-lg border border-[#C8C0B0] bg-white"
                    />
                  ) : (
                    <a
                      href={receipt.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block overflow-hidden rounded-lg border border-[#C8C0B0] bg-white"
                    >
                      <img
                        src={receipt.url}
                        alt="Uploaded payment receipt"
                        className="max-h-80 w-full object-contain"
                      />
                    </a>
                  )}

                  {!isReplacing && (
                    <div className="flex flex-wrap gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={isBusy}
                        onClick={handleChangeReceipt}
                        className="border-[#C8C0B0] bg-[#F5F2EB] text-[#1D2D50] hover:bg-[#DCD5C6]"
                      >
                        <Upload className="mr-2 size-4" />
                        Change
                      </Button>

                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={isBusy}
                        onClick={handleRemoveReceipt}
                        className="border-[#C8C0B0] bg-[#F5F2EB] text-red-700 hover:bg-red-50 hover:text-red-800"
                      >
                        {isDeleting ? (
                          <Loader2 className="mr-2 size-4 animate-spin" />
                        ) : (
                          <Trash2 className="mr-2 size-4" />
                        )}
                        {isDeleting ? "Removing..." : "Remove"}
                      </Button>
                    </div>
                  )}
                </div>
              )}

              {showUploader && (
                <div className="flex flex-col items-center gap-3 text-center">
                  <Upload className="size-8 text-[#817968]" />

                  <div>
                    <p className="text-sm font-medium text-[#1D2D50]">
                      {isReplacing
                        ? "Upload a replacement receipt"
                        : "Upload your payment receipt"}
                    </p>
                    <p className="text-xs text-[#817968]">
                      JPG, PNG or PDF. Maximum size: 4MB.
                    </p>
                  </div>

                  <UploadButton
                    endpoint="fanReceipt"
                    onUploadBegin={() => setIsUploading(true)}
                    onClientUploadComplete={(files) => {
                      setIsUploading(false);

                      const uploadedFile = files[0];

                      if (
                        !uploadedFile?.serverData?.assetId ||
                        !uploadedFile.serverData.url
                      ) {
                        toast.error(
                          "The receipt uploaded, but its file details could not be retrieved.",
                        );
                        return;
                      }

                      setReceipt({
                        assetId: uploadedFile.serverData.assetId,
                        name: uploadedFile.serverData.name,
                        url: uploadedFile.serverData.url,
                        type: uploadedFile.serverData.type,
                      });

                      setOriginalReceipt(null);
                      setIsReplacing(false);

                      toast.success("Receipt uploaded successfully.");
                    }}
                    onUploadError={(error) => {
                      setIsUploading(false);
                      toast.error(error.message || "Receipt upload failed.");
                    }}
                    appearance={{
                      button:
                        "rounded-md bg-[#1D2D50] px-4 py-2 text-sm font-medium text-[#F5F2EB] hover:bg-[#2A3D62]",
                      allowedContent: "text-xs text-[#817968]",
                    }}
                  />

                  {isReplacing && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      disabled={isBusy}
                      onClick={handleCancelReplacement}
                      className="text-[#706B60] hover:bg-[#DCD5C6] hover:text-[#1D2D50]"
                    >
                      <X className="mr-2 size-4" />
                      Cancel replacement
                    </Button>
                  )}
                </div>
              )}
            </div>
          </div>

          <AlertDialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={isBusy}
              onClick={() => handleOpenChange(false)}
              className="border-[#C8C0B0] bg-transparent text-[#25251F] hover:bg-[#E8E3D7]"
            >
              Cancel
            </Button>

            <Button
              type="submit"
              disabled={isBusy || !receipt || isReplacing}
              className="bg-[#1D2D50] text-[#F5F2EB] hover:bg-[#2A3D62] disabled:opacity-50"
            >
              {isSubmitting || isSubmittingForm ? (
                <>
                  <Loader2 className="mr-2 size-4 animate-spin" />
                  Submitting...
                </>
              ) : (
                "Submit Receipt"
              )}
            </Button>
          </AlertDialogFooter>
        </form>
      </AlertDialogContent>
    </AlertDialog>
  );
}
