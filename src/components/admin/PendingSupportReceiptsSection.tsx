import Link from "next/link";
import { FileText, ImageIcon, Receipt, Wallet } from "lucide-react";

import type { getPendingSupportReceipts } from "@/src/lib/services/admin/pending-support-receipts";

type PendingReceiptsResult = Awaited<
  ReturnType<typeof getPendingSupportReceipts>
>;

type PendingReceiptsData = Extract<
  PendingReceiptsResult,
  { success: true }
>["data"];

type PendingSupportReceiptsSectionProps = {
  data: PendingReceiptsData;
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

const PendingSupportReceiptsSection = ({
  data,
}: PendingSupportReceiptsSectionProps) => {
  const { totalPending, receipts } = data;

  return (
    <section className="space-y-5 rounded-xl border bg-background p-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Receipt className="size-5 text-muted-foreground" />
            <h2 className="text-lg font-semibold">Pending Support Receipts</h2>
            {totalPending > 0 && (
              <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800 dark:bg-amber-950 dark:text-amber-300">
                {totalPending}
              </span>
            )}
          </div>
          <p className="text-sm text-muted-foreground">
            Review fan contribution receipts awaiting confirmation.
          </p>
        </div>

        <Link
          href="/account/dashboard/admin/payments/review"
          className="inline-flex items-center justify-center rounded-md border px-4 py-2 text-sm font-medium transition-colors hover:bg-muted"
        >
          Review receipts
        </Link>
      </div>

      {receipts.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-lg border border-dashed px-4 py-10 text-center">
          <Receipt className="mb-3 size-9 text-muted-foreground" />
          <p className="font-medium">No pending receipts</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Submitted fan receipts will appear here for review.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {receipts.map((receipt) => (
            <article
              key={receipt.id}
              className="flex flex-col gap-4 rounded-lg border p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0 flex-1 space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-semibold">{receipt.submission.fan.name}</p>
                  <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-800 dark:bg-amber-950 dark:text-amber-300">
                    Pending review
                  </span>
                </div>

                <p className="text-sm text-muted-foreground">
                  {receipt.submission.campaign.title}
                </p>

                <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
                  <span>Ref: {receipt.submission.referenceCode}</span>
                  <span>{formatDate(receipt.submittedAt)}</span>
                  <span className="inline-flex items-center gap-1">
                    <Wallet className="size-3.5" />
                    {receipt.paymentMethod === "BANK_TRANSFER"
                      ? "Bank transfer"
                      : "Crypto"}
                  </span>
                </div>

                {receipt.paymentReference && (
                  <p className="text-xs text-muted-foreground">
                    Payment reference: {receipt.paymentReference}
                  </p>
                )}

                {receipt.fanNote && (
                  <p className="line-clamp-2 text-sm text-muted-foreground">
                    {receipt.fanNote}
                  </p>
                )}
              </div>

              <div className="flex shrink-0 items-center justify-between gap-4 sm:flex-col sm:items-end">
                <p className="font-semibold tabular-nums">
                  {formatAmount(receipt.amount, receipt.currency)}
                </p>

                {receipt.proof.url ? (
                  <a
                    href={receipt.proof.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-md border px-3 py-2 text-sm font-medium transition-colors hover:bg-muted"
                  >
                    {receipt.proof.mimeType.startsWith("image/") ? (
                      <ImageIcon className="size-4" />
                    ) : (
                      <FileText className="size-4" />
                    )}
                    View receipt
                  </a>
                ) : (
                  <span className="text-xs text-muted-foreground">
                    Receipt unavailable
                  </span>
                )}
              </div>
            </article>
          ))}
        </div>
      )}

      {totalPending > receipts.length && (
        <p className="text-center text-sm text-muted-foreground">
          Showing {receipts.length} of {totalPending} pending receipts.
        </p>
      )}
    </section>
  );
};

export default PendingSupportReceiptsSection;
