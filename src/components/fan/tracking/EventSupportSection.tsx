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
import SupporterBenefitsSection from "./SupporterBenefitsSection";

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
    <section className="public-card mt-6 rounded-2xl border border-[#DCD5C6] p-6 shadow-sm sm:p-8">
      <div className="flex items-center gap-3">
        <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-[#1D2D50] text-white">
          <HeartHandshake className="size-5" />
        </div>

        <div>
          <h2 className="public-heading font-bold">
            {hasApprovedPayment ? "Your event support" : "Support this event"}
          </h2>
          <p className="public-description mt-1 text-xs">
            {hasApprovedPayment
              ? "Your contribution has been confirmed."
              : "Payment information assigned to your registration."}
          </p>
        </div>
      </div>

      {!hasApprovedPayment && support.description && (
        <p className="public-description mt-5 text-sm leading-6">
          {support.description}
        </p>
      )}

      <SupporterBenefitsSection />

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
            <div className="mt-5 rounded-xl border border-[#DCD5C6] bg-[#F5F2EB] p-5">
              <p className="public-muted-secondary text-xs font-semibold uppercase tracking-wider">
                Minimum contribution
              </p>
              <p className="public-heading mt-2 text-2xl font-bold">
                {formatAmount(support.suggestedAmount)}
              </p>
              <p className="public-description mt-1 text-xs">
                You may contribute this amount or more.
              </p>
            </div>
          )}

          {!isApproved ? (
            <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-4">
              <p className="font-semibold text-amber-900">
                Awaiting registration approval
              </p>
              <p className="mt-1 text-sm leading-6 text-amber-800">
                Your registration must be approved before payment details can be
                assigned and displayed here.
              </p>
            </div>
          ) : !paymentMethodAssignment ? (
            <div className="mt-6 rounded-xl border border-[#DCD5C6] bg-[#F5F2EB] p-4">
              <p className="public-heading font-semibold">
                Payment method not yet assigned
              </p>
              <p className="public-description mt-1 text-sm leading-6">
                Your registration has been approved. The event organiser has not
                assigned a payment destination to your registration yet. Please
                check back later.
              </p>
            </div>
          ) : bankAccount ? (
            <div className="mt-7 border-t border-[#DCD5C6] pt-6">
              <div className="flex items-center gap-2">
                <Building2 className="size-5 text-[#1D2D50]" />
                <h3 className="public-heading font-semibold">Bank transfer</h3>
              </div>

              <div className="mt-4 rounded-xl border border-[#DCD5C6] bg-white p-4 sm:p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className="public-text font-semibold">
                    {bankAccount.displayName}
                  </h4>
                  <span className="rounded-full bg-[#E8E3D7] px-3 py-1 text-xs font-semibold text-[#1D2D50]">
                    {bankAccount.currency}
                  </span>
                </div>

                <div className="mt-5 divide-y divide-[#E8E3D7] text-sm">
                  <div className="pb-4">
                    <p className="public-muted-secondary text-xs">Bank name</p>
                    <p className="public-text mt-1 font-medium">
                      {bankAccount.bankName}
                    </p>
                  </div>

                  <div className="py-4">
                    <p className="public-muted-secondary text-xs">
                      Account name
                    </p>
                    <p className="public-text mt-1 font-medium">
                      {bankAccount.accountName}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-3 py-4">
                    <div className="min-w-0">
                      <p className="public-muted-secondary text-xs">
                        Account number
                      </p>
                      <p className="public-text mt-2 break-all rounded-lg bg-[#F5F2EB] px-3 py-2 font-mono font-semibold tracking-wide">
                        {bankAccount.accountNumber}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        copyValue(bankAccount.accountNumber, "Account number")
                      }
                      className="public-button-secondary inline-flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold transition"
                    >
                      <Copy className="size-3.5" />
                      Copy
                    </button>
                  </div>

                  {bankAccount.country && (
                    <div className="py-4">
                      <p className="public-muted-secondary text-xs">Country</p>
                      <p className="public-text mt-1">{bankAccount.country}</p>
                    </div>
                  )}

                  {additionalBankDetails.map(([label, value]) => (
                    <div key={label} className="py-4">
                      <p className="public-muted-secondary text-xs">{label}</p>
                      <p className="public-text mt-1 break-words font-medium">
                        {value}
                      </p>
                    </div>
                  ))}
                </div>

                {bankAccount.instructions && (
                  <div className="mt-4 rounded-lg bg-[#F5F2EB] p-4">
                    <p className="public-text text-xs font-semibold">
                      Transfer instructions
                    </p>
                    <p className="public-description mt-2 whitespace-pre-line text-sm leading-6">
                      {bankAccount.instructions}
                    </p>
                  </div>
                )}
              </div>
            </div>
          ) : cryptoWallet ? (
            <div className="mt-7 border-t border-[#DCD5C6] pt-6">
              <div className="flex items-center gap-2">
                <Wallet className="size-5 text-[#1D2D50]" />
                <h3 className="public-heading font-semibold">Cryptocurrency</h3>
              </div>

              <div className="mt-4 rounded-xl border border-[#DCD5C6] bg-white p-4 sm:p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className="public-text font-semibold">
                    {cryptoWallet.displayName}
                  </h4>
                  <span className="rounded-full bg-[#E8E3D7] px-3 py-1 text-xs font-semibold text-[#1D2D50]">
                    {cryptoWallet.coinSymbol}
                  </span>
                </div>

                <div className="mt-5 space-y-4 text-sm">
                  <div>
                    <p className="public-muted-secondary text-xs">Coin</p>
                    <p className="public-text mt-1 font-medium">
                      {cryptoWallet.coinName} ({cryptoWallet.coinSymbol})
                    </p>
                  </div>

                  <div>
                    <p className="public-muted-secondary text-xs">Network</p>
                    <p className="public-text mt-1 font-medium">
                      {cryptoWallet.network}
                    </p>
                  </div>

                  <div>
                    <p className="public-muted-secondary text-xs">
                      Wallet address
                    </p>
                    <div className="mt-2 flex items-start gap-2">
                      <p className="public-text min-w-0 flex-1 break-all rounded-lg bg-[#F5F2EB] p-3 font-mono text-xs leading-6">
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
                        className="public-button-secondary inline-flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold transition"
                      >
                        <Copy className="size-3.5" />
                        Copy
                      </button>
                    </div>
                  </div>
                </div>

                {cryptoWallet.qrCode && (
                  <div className="mt-5 border-t border-[#E8E3D7] pt-5">
                    <p className="public-muted mb-3 text-xs font-medium">
                      Scan QR code to access wallet address
                    </p>

                    <button
                      type="button"
                      onClick={() => onPreview(cryptoWallet.qrCode!)}
                      className="rounded-xl border border-[#DCD5C6] bg-[#F5F2EB] p-3 transition hover:border-[#1D2D50]"
                    >
                      <img
                        src={cryptoWallet.qrCode.url}
                        alt={`${cryptoWallet.coinSymbol} wallet QR code`}
                        className="size-40 object-contain"
                      />
                      <span className="public-heading mt-2 block text-xs font-medium">
                        View QR code
                      </span>
                    </button>
                  </div>
                )}

                {cryptoWallet.instructions && (
                  <div className="mt-4 rounded-lg bg-[#F5F2EB] p-4">
                    <p className="public-text text-xs font-semibold">
                      Payment instructions
                    </p>
                    <p className="public-description mt-2 whitespace-pre-line text-sm leading-6">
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

          <p className="public-muted-secondary mt-6 text-xs leading-5">
            Always verify the payment currency, bank details, cryptocurrency and
            network before making a transfer. Cryptocurrency transactions sent
            through the wrong network may not be recoverable.
          </p>
        </>
      )}
    </section>
  );
}
