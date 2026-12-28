"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  FileText,
  ImageIcon,
  Loader2,
  Receipt,
  Wallet,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import type { getSupportReceiptsForReview } from "@/src/lib/services/receipts/support-receipts-review";
import { reviewSupportReceiptAction } from "@/src/actions/admin/receipts/reviewSupportReceipt";

type ReviewResult = Awaited<ReturnType<typeof getSupportReceiptsForReview>>;

type ReviewData = Extract<ReviewResult, { success: true }>["data"];
type ReceiptItem = ReviewData[number];

type SupportReceiptsReviewProps = {
  receipts: ReviewData;
};

const formatAmount = (amount: string, currency: string) => {
  const value = Number(amount);

  if (!Number.isFinite(value)) {
    return `${currency} ${amount}`;
  }

  return `${currency} ${value.toLocaleString("en-NG", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
};

const formatDate = (date: string) =>
  new Intl.DateTimeFormat("en-NG", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(date));

const SupportReceiptCard = ({ receipt }: { receipt: ReceiptItem }) => {
  const router = useRouter();
  const [adminNote, setAdminNote] = useState("");
  const [isPending, startTransition] = useTransition();

  const handleReview = (decision: "APPROVED" | "REJECTED") => {
    startTransition(async () => {
      const result = await reviewSupportReceiptAction({
        paymentId: receipt.id,
        decision,
        adminNote,
      });

      if (!result.success) {
        toast.error(result.message);
        return;
      }

      toast.success(result.message);
      router.refresh();
    });
  };

  return (
    <article className="space-y-5 rounded-xl border bg-background p-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-semibold">{receipt.submission.fan.name}</h3>
            <span className="rounded-full bg-amber-100 px-2.5 py-1 text-xs font-medium text-amber-800 dark:bg-amber-950 dark:text-amber-300">
              Pending review
            </span>
          </div>

          <p className="text-sm text-muted-foreground">
            {receipt.submission.campaign.title}
          </p>

          <p className="text-xs text-muted-foreground">
            Reference: {receipt.submission.referenceCode}
          </p>
        </div>

        <div className="sm:text-right">
          <p className="text-lg font-semibold tabular-nums">
            {formatAmount(receipt.amount, receipt.currency)}
          </p>
          <p className="text-xs text-muted-foreground">
            Submitted {formatDate(receipt.submittedAt)}
          </p>
        </div>
      </div>

      <div className="grid gap-4 rounded-lg bg-muted/40 p-4 sm:grid-cols-2">
        <div className="space-y-1">
          <p className="text-xs font-medium uppercase text-muted-foreground">
            Fan contact
          </p>
          <p className="text-sm">
            {receipt.submission.fan.email || "No email provided"}
          </p>
          <p className="text-sm">
            {receipt.submission.fan.phone || "No phone provided"}
          </p>
        </div>

        <div className="space-y-1">
          <p className="text-xs font-medium uppercase text-muted-foreground">
            Payment method
          </p>
          <p className="inline-flex items-center gap-2 text-sm font-medium">
            <Wallet className="size-4" />
            {receipt.paymentMethod === "BANK_TRANSFER"
              ? "Bank transfer"
              : "Cryptocurrency"}
          </p>
          {receipt.paymentReference && (
            <p className="break-all text-sm text-muted-foreground">
              Reference: {receipt.paymentReference}
            </p>
          )}
        </div>
      </div>

      {receipt.bankAccount && (
        <div className="space-y-2 rounded-lg border p-4">
          <p className="text-sm font-semibold">Bank account used</p>
          <div className="grid gap-2 text-sm sm:grid-cols-2">
            <p>
              <span className="text-muted-foreground">Destination: </span>
              {receipt.bankAccount.displayName}
            </p>
            <p>
              <span className="text-muted-foreground">Bank: </span>
              {receipt.bankAccount.bankName}
            </p>
            <p>
              <span className="text-muted-foreground">Account name: </span>
              {receipt.bankAccount.accountName}
            </p>
            <p>
              <span className="text-muted-foreground">Account number: </span>
              {receipt.bankAccount.accountNumber}
            </p>
          </div>
        </div>
      )}

      {receipt.cryptoWallet && (
        <div className="space-y-2 rounded-lg border p-4">
          <p className="text-sm font-semibold">Crypto wallet used</p>
          <div className="space-y-2 text-sm">
            <p>
              <span className="text-muted-foreground">Wallet: </span>
              {receipt.cryptoWallet.displayName}
            </p>
            <p>
              <span className="text-muted-foreground">Asset: </span>
              {receipt.cryptoWallet.coinName} ({receipt.cryptoWallet.coinSymbol}
              )
            </p>
            <p>
              <span className="text-muted-foreground">Network: </span>
              {receipt.cryptoWallet.network}
            </p>
            <p className="break-all">
              <span className="text-muted-foreground">Address: </span>
              {receipt.cryptoWallet.walletAddress}
            </p>
          </div>
        </div>
      )}

      {receipt.fanNote && (
        <div className="space-y-1">
          <p className="text-sm font-semibold">Fan note</p>
          <p className="whitespace-pre-wrap text-sm text-muted-foreground">
            {receipt.fanNote}
          </p>
        </div>
      )}

      <div className="space-y-2">
        <p className="text-sm font-semibold">Submitted receipt</p>

        {receipt.proof.url ? (
          <div className="overflow-hidden rounded-lg border">
            {receipt.proof.mimeType.startsWith("image/") ? (
              <a
                href={receipt.proof.url}
                target="_blank"
                rel="noreferrer"
                className="block"
              >
                <img
                  src={receipt.proof.url}
                  alt="Submitted payment receipt"
                  className="max-h-[420px] w-full object-contain"
                />
              </a>
            ) : (
              <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex min-w-0 items-center gap-3">
                  <FileText className="size-8 shrink-0 text-muted-foreground" />
                  <p className="truncate text-sm font-medium">
                    {receipt.proof.name}
                  </p>
                </div>
                <a
                  href={receipt.proof.url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex shrink-0 items-center justify-center rounded-md border px-3 py-2 text-sm font-medium hover:bg-muted"
                >
                  Open PDF
                </a>
              </div>
            )}
          </div>
        ) : (
          <p className="rounded-lg border border-dashed p-4 text-sm text-muted-foreground">
            Receipt file is unavailable.
          </p>
        )}

        {receipt.proof.url && (
          <a
            href={receipt.proof.url}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline"
          >
            {receipt.proof.mimeType.startsWith("image/") ? (
              <ImageIcon className="size-4" />
            ) : (
              <FileText className="size-4" />
            )}
            Open original file
          </a>
        )}
      </div>

      <div className="space-y-2">
        <label
          htmlFor={`admin-note-${receipt.id}`}
          className="text-sm font-medium"
        >
          Admin note (optional)
        </label>
        <textarea
          id={`admin-note-${receipt.id}`}
          value={adminNote}
          onChange={(event) => setAdminNote(event.target.value)}
          disabled={isPending}
          maxLength={1000}
          rows={3}
          placeholder="Add an internal review note..."
          className="w-full rounded-md border bg-background px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
        />
      </div>

      <div className="flex flex-col gap-2 border-t pt-4 sm:flex-row sm:justify-end">
        <button
          type="button"
          disabled={isPending}
          onClick={() => handleReview("REJECTED")}
          className="inline-flex items-center justify-center gap-2 rounded-md border border-destructive/30 px-4 py-2 text-sm font-medium text-destructive transition-colors hover:bg-destructive/10 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isPending ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <XCircle className="size-4" />
          )}
          Reject receipt
        </button>

        <button
          type="button"
          disabled={isPending}
          onClick={() => handleReview("APPROVED")}
          className="inline-flex items-center justify-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isPending ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <CheckCircle2 className="size-4" />
          )}
          Confirm payment received
        </button>
      </div>
    </article>
  );
};

const SupportReceiptsReview = ({ receipts }: SupportReceiptsReviewProps) => {
  return (
    <div className="space-y-5">
      {receipts.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed px-4 py-16 text-center">
          <Receipt className="mb-3 size-10 text-muted-foreground" />
          <h2 className="font-semibold">No pending receipts</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            There are no fan contribution receipts awaiting review.
          </p>
        </div>
      ) : (
        receipts.map((receipt) => (
          <SupportReceiptCard key={receipt.id} receipt={receipt} />
        ))
      )}
    </div>
  );
};

export default SupportReceiptsReview;
