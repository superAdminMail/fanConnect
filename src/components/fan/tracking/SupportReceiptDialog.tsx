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
      <AlertDialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <AlertDialogHeader>
          <AlertDialogTitle>Submit Support Receipt</AlertDialogTitle>
          <AlertDialogDescription>
            Enter the amount you contributed and upload your payment receipt for
            verification.
          </AlertDialogDescription>
        </AlertDialogHeader>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-2">
            <Label htmlFor="support-amount">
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
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="payment-reference">
              Transaction Reference
              <span className="ml-1 text-muted-foreground">(Optional)</span>
            </Label>
            <Input
              id="payment-reference"
              placeholder="Enter your transaction reference"
              value={paymentReference}
              onChange={(event) => setPaymentReference(event.target.value)}
              disabled={isBusy}
              maxLength={150}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="fan-note">
              Additional Note
              <span className="ml-1 text-muted-foreground">(Optional)</span>
            </Label>
            <textarea
              id="fan-note"
              value={fanNote}
              onChange={(event) => setFanNote(event.target.value)}
              disabled={isBusy}
              maxLength={1000}
              rows={3}
              placeholder="Add any information about your payment..."
              className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
            />
          </div>

          <div className="space-y-2">
            <Label>Payment Receipt</Label>

            <div className="space-y-4 rounded-lg border border-dashed p-4">
              {receipt && (
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    {receipt.type === "application/pdf" ? (
                      <FileText className="size-8 shrink-0 text-primary" />
                    ) : (
                      <FileImage className="size-8 shrink-0 text-primary" />
                    )}

                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">
                        {receipt.name}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Receipt uploaded successfully
                      </p>
                    </div>
                  </div>

                  {receipt.type === "application/pdf" ? (
                    <iframe
                      src={receipt.url}
                      title="Payment receipt PDF preview"
                      className="h-80 w-full rounded-lg border bg-muted"
                    />
                  ) : (
                    <a
                      href={receipt.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block overflow-hidden rounded-lg border bg-muted"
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
                        className="text-destructive hover:text-destructive"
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
                  <Upload className="size-8 text-muted-foreground" />

                  <div>
                    <p className="text-sm font-medium">
                      {isReplacing
                        ? "Upload a replacement receipt"
                        : "Upload your payment receipt"}
                    </p>
                    <p className="text-xs text-muted-foreground">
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
                        "rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground",
                      allowedContent: "text-xs text-muted-foreground",
                    }}
                  />

                  {isReplacing && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      disabled={isBusy}
                      onClick={handleCancelReplacement}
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
            >
              Cancel
            </Button>

            <Button type="submit" disabled={isBusy || !receipt || isReplacing}>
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
