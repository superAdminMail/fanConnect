"use client";

import { Building2, Copy, HeartHandshake, Wallet } from "lucide-react";
import { toast } from "sonner";

import type {
  FanTrackingPaymentMethodAssignmentDTO,
  FanTrackingDTO,
} from "@/src/lib/types/dto/fan-tracking.dto";
import type { ImagePreviewProps } from "./tracking-shared";
import SupportReceiptSection from "./SupportReceiptSection";
import SupportContributionThankYou from "./SupportContributionThankYou";
import type { SupportReceiptSubmission } from "./SupportReceiptDialog";

export type EventSupport = {
  enabled: boolean;
  description: string | null;
  suggestedAmount: number | null;
  currency: string;
};

type EventSupportSectionProps = ImagePreviewProps & {
  support: EventSupport;
  status: string;
  paymentMethodAssignment: FanTrackingPaymentMethodAssignmentDTO;
  supportPayments: FanTrackingDTO["supportPayments"];
  isSubmittingReceipt?: boolean;
  onSubmitReceipt: (data: SupportReceiptSubmission) => Promise<void>;
};

export default function EventSupportSection({
  support,
  status,
  paymentMethodAssignment,
  supportPayments,
  onPreview,
  isSubmittingReceipt = false,
  onSubmitReceipt,
}: EventSupportSectionProps) {
  async function copyValue(value: string, label: string) {
    try {
      await navigator.clipboard.writeText(value);
      toast.success(`${label} copied.`);
    } catch {
      toast.error(`Unable to copy ${label.toLowerCase()}.`);
    }
  }

  if (!support.enabled) return null;

  const isApproved = status === "APPROVED";

  const approvedPayment =
    supportPayments.find((payment) => payment.status === "APPROVED") ?? null;

  const latestPayment = supportPayments[0] ?? null;

  const hasApprovedPayment = Boolean(approvedPayment);

  const receiptStatus =
    latestPayment?.status === "PENDING"
      ? "PENDING"
      : latestPayment?.status === "APPROVED"
        ? "APPROVED"
        : latestPayment?.status === "REJECTED"
          ? "REJECTED"
          : null;

  const formatAmount = (amount: number) =>
    new Intl.NumberFormat("en", {
      style: "currency",
      currency: support.currency,
    }).format(amount);

  const bankAccount =
    paymentMethodAssignment?.paymentMethod === "BANK_TRANSFER"
      ? paymentMethodAssignment.bankAccount
      : null;

  const cryptoWallet =
    paymentMethodAssignment?.paymentMethod === "CRYPTO"
      ? paymentMethodAssignment.cryptoWallet
      : null;

  const additionalBankDetails = bankAccount
    ? [
        ["Account type", bankAccount.accountType],
        ["Routing number", bankAccount.routingNumber],
        ["SWIFT code", bankAccount.swiftCode],
        ["IBAN", bankAccount.iban],
        ["Sort code", bankAccount.sortCode],
        ["Bank code", bankAccount.bankCode],
        ["Branch code", bankAccount.branchCode],
        ["Branch name", bankAccount.branchName],
        ["Bank address", bankAccount.bankAddress],
        ["Beneficiary address", bankAccount.beneficiaryAddress],
        ["Intermediary bank", bankAccount.intermediaryBankName],
        ["Intermediary bank SWIFT", bankAccount.intermediaryBankSwiftCode],
        [
          "Intermediary account number",
          bankAccount.intermediaryBankAccountNumber,
        ],
      ].filter((field): field is [string, string] => Boolean(field[1]))
    : [];

  return (
    <section className="mt-6 rounded-2xl border border-violet-100 bg-white p-6 shadow-sm sm:p-8">
      <div className="flex items-center gap-3">
        <div className="flex size-10 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
          <HeartHandshake className="size-5" />
        </div>

        <div>
          <h2 className="font-bold">
            {hasApprovedPayment ? "Your event support" : "Support this event"}
          </h2>
          <p className="mt-1 text-xs text-gray-500">
            {hasApprovedPayment
              ? "Your contribution has been confirmed."
              : "Payment information assigned to your registration."}
          </p>
        </div>
      </div>

      {!hasApprovedPayment && support.description ? (
        <p className="mt-5 text-sm leading-6 text-gray-600">
          {support.description}
        </p>
      ) : (
        <></>
      )}

      {hasApprovedPayment && approvedPayment ? (
        <div className="mt-6">
          <SupportContributionThankYou
            amount={approvedPayment.amount}
            currency={approvedPayment.currency}
            reviewedAt={approvedPayment.reviewedAt}
          />
        </div>
      ) : (
        <>
          {support.suggestedAmount !== null && (
            <div className="mt-4 rounded-xl bg-gray-50 p-4">
              <p className="text-xs font-medium text-gray-500">
                Minimum contribution
              </p>
              <p className="mt-1 text-xl font-bold">
                {formatAmount(support.suggestedAmount)}
              </p>
              <p className="mt-1 text-xs text-gray-500">
                You may contribute this amount or more.
              </p>
            </div>
          )}

          {!isApproved ? (
            <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-4">
              <p className="font-semibold text-amber-800">
                Awaiting registration approval
              </p>
              <p className="mt-1 text-sm leading-6 text-amber-700">
                Your registration must be approved before payment details can be
                assigned and displayed here.
              </p>
            </div>
          ) : !paymentMethodAssignment ? (
            <div className="mt-6 rounded-xl bg-gray-50 p-4">
              <p className="font-semibold text-gray-700">
                Payment method not yet assigned
              </p>
              <p className="mt-1 text-sm leading-6 text-gray-500">
                Your registration has been approved. The event organiser has not
                assigned a payment destination to your registration yet. Please
                check back later.
              </p>
            </div>
          ) : bankAccount ? (
            <div className="mt-7">
              <div className="flex items-center gap-2">
                <Building2 className="size-5 text-violet-600" />
                <h3 className="font-semibold">Bank transfer</h3>
              </div>

              <div className="mt-4 rounded-xl border border-gray-200 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className="font-semibold">{bankAccount.displayName}</h4>
                  <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-600">
                    {bankAccount.currency}
                  </span>
                </div>

                <div className="mt-4 space-y-3 text-sm">
                  <div>
                    <p className="text-xs text-gray-400">Bank name</p>
                    <p className="mt-1 font-medium">{bankAccount.bankName}</p>
                  </div>

                  <div>
                    <p className="text-xs text-gray-400">Account name</p>
                    <p className="mt-1 font-medium">
                      {bankAccount.accountName}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-xs text-gray-400">Account number</p>
                      <p className="mt-1 break-all font-mono font-semibold">
                        {bankAccount.accountNumber}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        copyValue(bankAccount.accountNumber, "Account number")
                      }
                      className="inline-flex shrink-0 items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-xs font-semibold transition hover:bg-gray-50"
                    >
                      <Copy className="size-3.5" />
                      Copy
                    </button>
                  </div>

                  {bankAccount.country && (
                    <div>
                      <p className="text-xs text-gray-400">Country</p>
                      <p className="mt-1">{bankAccount.country}</p>
                    </div>
                  )}

                  {additionalBankDetails.map(([label, value]) => (
                    <div key={label}>
                      <p className="text-xs text-gray-400">{label}</p>
                      <p className="mt-1 break-words font-medium">{value}</p>
                    </div>
                  ))}
                </div>

                {bankAccount.instructions && (
                  <div className="mt-4 rounded-lg bg-gray-50 p-3">
                    <p className="text-xs font-semibold text-gray-600">
                      Transfer instructions
                    </p>
                    <p className="mt-1 whitespace-pre-line text-sm leading-6 text-gray-500">
                      {bankAccount.instructions}
                    </p>
                  </div>
                )}
              </div>
            </div>
          ) : cryptoWallet ? (
            <div className="mt-7">
              <div className="flex items-center gap-2">
                <Wallet className="size-5 text-violet-600" />
                <h3 className="font-semibold">Cryptocurrency</h3>
              </div>

              <div className="mt-4 rounded-xl border border-gray-200 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className="font-semibold">{cryptoWallet.displayName}</h4>
                  <span className="rounded-full bg-violet-50 px-3 py-1 text-xs font-semibold text-violet-700">
                    {cryptoWallet.coinSymbol}
                  </span>
                </div>

                <div className="mt-4 space-y-3 text-sm">
                  <div>
                    <p className="text-xs text-gray-400">Coin</p>
                    <p className="mt-1 font-medium">
                      {cryptoWallet.coinName} ({cryptoWallet.coinSymbol})
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-gray-400">Network</p>
                    <p className="mt-1 font-medium">{cryptoWallet.network}</p>
                  </div>

                  <div>
                    <p className="text-xs text-gray-400">Wallet address</p>
                    <div className="mt-2 flex items-start gap-2">
                      <p className="min-w-0 flex-1 break-all rounded-lg bg-gray-50 p-3 font-mono text-xs leading-6">
                        {cryptoWallet.walletAddress}
                      </p>

                      <button
                        type="button"
                        onClick={() =>
                          copyValue(
                            cryptoWallet.walletAddress,
                            "Wallet address",
                          )
                        }
                        className="inline-flex shrink-0 items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-xs font-semibold transition hover:bg-gray-50"
                      >
                        <Copy className="size-3.5" />
                        Copy
                      </button>
                    </div>
                  </div>
                </div>

                {cryptoWallet.qrCode && (
                  <div className="mt-4">
                    <p className="mb-2 text-xs font-medium text-gray-500">
                      Scan QR code to access wallet address
                    </p>

                    <button
                      type="button"
                      onClick={() => onPreview(cryptoWallet.qrCode!)}
                      className="rounded-xl border border-gray-200 bg-white p-3 transition hover:border-violet-300"
                    >
                      <img
                        src={cryptoWallet.qrCode.url}
                        alt={`${cryptoWallet.coinSymbol} wallet QR code`}
                        className="size-40 object-contain"
                      />
                      <span className="mt-2 block text-xs font-medium text-violet-600">
                        View QR code
                      </span>
                    </button>
                  </div>
                )}

                {cryptoWallet.instructions && (
                  <div className="mt-4 rounded-lg bg-gray-50 p-3">
                    <p className="text-xs font-semibold text-gray-600">
                      Payment instructions
                    </p>
                    <p className="mt-1 whitespace-pre-line text-sm leading-6 text-gray-500">
                      {cryptoWallet.instructions}
                    </p>
                  </div>
                )}
              </div>
            </div>
          ) : null}

          {isApproved && paymentMethodAssignment && (
            <SupportReceiptSection
              currency={support.currency}
              receiptStatus={receiptStatus}
              isSubmitting={isSubmittingReceipt}
              onSubmit={onSubmitReceipt}
            />
          )}

          <p className="mt-6 text-xs leading-5 text-gray-400">
            Always verify the payment currency, bank details, cryptocurrency and
            network before making a transfer. Cryptocurrency transactions sent
            through the wrong network may not be recoverable.
          </p>
        </>
      )}
    </section>
  );
}
