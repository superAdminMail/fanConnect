"use client";

import { useState } from "react";
import {
  ArrowLeft,
  CheckCircle2,
  Clock3,
  Copy,
  Gift,
  Image as ImageIcon,
  Package,
  Truck,
  CalendarDays,
  MapPin,
  HeartHandshake,
  Building2,
  Wallet,
} from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";
import type { FanTrackingDTO } from "@/src/lib/types/dto/fan-tracking.dto";

type FanTrackingViewProps = {
  submission: FanTrackingDTO;
};

function formatDate(value: string | null) {
  if (!value) return "Awaiting update";

  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

function readableStatus(value: string) {
  return value
    .toLowerCase()
    .replaceAll("_", " ")
    .replace(/\b\w/g, (character) => character.toUpperCase());
}

function StatusBadge({ status }: { status: string }) {
  const completed = [
    "APPROVED",
    "COMPLETED",
    "SETTLED",
    "DELIVERED",
    "WON",
  ].includes(status);

  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
        completed
          ? "bg-emerald-50 text-emerald-700"
          : ["REJECTED", "FAILED", "BLOCKED"].includes(status)
            ? "bg-red-50 text-red-700"
            : "bg-amber-50 text-amber-700"
      }`}
    >
      {readableStatus(status)}
    </span>
  );
}

export default function FanTrackingView({ submission }: FanTrackingViewProps) {
  const [previewImage, setPreviewImage] = useState<{
    url: string;
    name: string;
  } | null>(null);

  const fullName = `${submission.fan.firstName} ${submission.fan.lastName}`;
  const isGiveaway = submission.campaign.type === "GIVEAWAY";
  const event = submission.campaign.event;

  async function copyReference() {
    try {
      await navigator.clipboard.writeText(submission.referenceCode);
      toast.success("Reference number copied.");
    } catch {
      toast.error("Unable to copy reference number.");
    }
  }

  async function copyValue(value: string, label: string) {
    try {
      await navigator.clipboard.writeText(value);
      toast.success(`${label} copied.`);
    } catch {
      toast.error(`Unable to copy ${label.toLowerCase()}.`);
    }
  }

  return (
    <main className="min-h-screen bg-[#F7F8FC] px-5 py-10 text-[#171827] sm:px-8">
      <div className="mx-auto max-w-4xl">
        <Link
          href="/"
          className="mb-8 inline-flex items-center gap-2 text-sm font-medium text-gray-500 transition hover:text-violet-600"
        >
          <ArrowLeft className="size-4" />
          Back to home
        </Link>

        <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
          <div className="border-b border-gray-100 p-6 sm:p-8">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-violet-600">
                  Registration tracking
                </p>

                <h1 className="mt-2 text-2xl font-bold sm:text-3xl">
                  Hello, {submission.fan.firstName}
                </h1>

                <p className="mt-2 text-sm text-gray-500">
                  Here&apos;s the latest update on your{" "}
                  {isGiveaway ? "giveaway" : "event"} registration.
                </p>
              </div>

              <StatusBadge status={submission.status} />
            </div>

            <div className="mt-6 rounded-xl bg-gray-50 p-4">
              <p className="text-xs font-medium text-gray-500">
                Your reference number
              </p>

              <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
                <p className="font-mono text-lg font-bold tracking-wide">
                  {submission.referenceCode}
                </p>

                <button
                  type="button"
                  onClick={copyReference}
                  className="inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs font-semibold transition hover:bg-gray-100"
                >
                  <Copy className="size-3.5" />
                  Copy
                </button>
              </div>
            </div>
          </div>

          <div className="grid gap-6 p-6 sm:grid-cols-[1fr_180px] sm:p-8">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-gray-400">
                {isGiveaway ? "Giveaway" : "Event"}
              </p>

              <h2 className="mt-2 text-xl font-bold">
                {submission.campaign.title}
              </h2>

              {submission.campaign.description && (
                <p className="mt-2 text-sm leading-6 text-gray-500">
                  {submission.campaign.description}
                </p>
              )}

              <div className="mt-5 space-y-2 text-sm text-gray-500">
                <p>
                  <span className="font-medium text-gray-700">Registered:</span>{" "}
                  {formatDate(submission.submittedAt)}
                </p>

                <p>
                  <span className="font-medium text-gray-700">
                    Last updated:
                  </span>{" "}
                  {formatDate(submission.updatedAt)}
                </p>
              </div>
            </div>

            {submission.campaign.coverImage && (
              <button
                type="button"
                onClick={() =>
                  setPreviewImage({
                    url: submission.campaign.coverImage!.url,
                    name: submission.campaign.coverImage!.name,
                  })
                }
                className="overflow-hidden rounded-xl border border-gray-100"
              >
                <img
                  src={submission.campaign.coverImage.url}
                  alt={submission.campaign.title}
                  className="h-36 w-full object-cover sm:h-full"
                />
              </button>
            )}
          </div>
        </section>

        {event && !isGiveaway && (
          <section className="mt-6 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
            <div className="flex items-center gap-3">
              <div className="flex size-10 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
                <CalendarDays className="size-5" />
              </div>

              <div>
                <h2 className="font-bold">Event details</h2>
                <p className="mt-1 text-xs text-gray-500">
                  Information about the event you registered for.
                </p>
              </div>
            </div>

            <div className="mt-6 space-y-4">
              <div>
                <p className="text-xs font-medium text-gray-400">
                  Tour or event name
                </p>
                <p className="mt-1 font-semibold">
                  {event.tourName || submission.campaign.title}
                </p>
              </div>

              {(event.venue || event.city || event.state || event.country) && (
                <div>
                  <p className="flex items-center gap-2 text-xs font-medium text-gray-400">
                    <MapPin className="size-3.5" />
                    Location
                  </p>
                  <p className="mt-1 text-sm text-gray-700">
                    {[event.venue, event.city, event.state, event.country]
                      .filter(Boolean)
                      .join(", ")}
                  </p>
                </div>
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <p className="text-xs font-medium text-gray-400">
                    Event starts
                  </p>
                  <p className="mt-1 text-sm font-medium">
                    {formatDate(event.startsAt)}
                  </p>
                </div>

                <div>
                  <p className="text-xs font-medium text-gray-400">
                    Event ends
                  </p>
                  <p className="mt-1 text-sm font-medium">
                    {formatDate(event.endsAt)}
                  </p>
                </div>
              </div>

              {event.timezone && (
                <p className="text-xs text-gray-400">
                  Timezone: {event.timezone}
                </p>
              )}
            </div>
          </section>
        )}

        {!isGiveaway && event?.support.enabled && (
          <section className="mt-6 rounded-2xl border border-violet-100 bg-white p-6 shadow-sm sm:p-8">
            <div className="flex items-center gap-3">
              <div className="flex size-10 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
                <HeartHandshake className="size-5" />
              </div>

              <div>
                <h2 className="font-bold">Support this event</h2>
                <p className="mt-1 text-xs text-gray-500">
                  Support information provided by the event organiser.
                </p>
              </div>
            </div>

            {event.support.description && (
              <p className="mt-5 text-sm leading-6 text-gray-600">
                {event.support.description}
              </p>
            )}

            {event.support.suggestedAmount !== null && (
              <div className="mt-4 rounded-xl bg-gray-50 p-4">
                <p className="text-xs font-medium text-gray-500">
                  Suggested support amount
                </p>
                <p className="mt-1 text-xl font-bold">
                  {new Intl.NumberFormat("en", {
                    style: "currency",
                    currency: event.support.currency,
                  }).format(event.support.suggestedAmount)}
                </p>
              </div>
            )}

            {event.support.bankAccounts.length > 0 && (
              <div className="mt-7">
                <div className="flex items-center gap-2">
                  <Building2 className="size-5 text-violet-600" />
                  <h3 className="font-semibold">Bank transfer</h3>
                </div>

                <div className="mt-4 space-y-4">
                  {event.support.bankAccounts.map((account) => (
                    <div
                      key={account.id}
                      className="rounded-xl border border-gray-200 p-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h4 className="font-semibold">{account.displayName}</h4>
                        <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-600">
                          {account.currency}
                        </span>
                      </div>

                      <div className="mt-4 space-y-3 text-sm">
                        <div>
                          <p className="text-xs text-gray-400">Bank name</p>
                          <p className="mt-1 font-medium">{account.bankName}</p>
                        </div>

                        <div>
                          <p className="text-xs text-gray-400">Account name</p>
                          <p className="mt-1 font-medium">
                            {account.accountName}
                          </p>
                        </div>

                        <div className="flex items-center justify-between gap-3">
                          <div className="min-w-0">
                            <p className="text-xs text-gray-400">
                              Account number
                            </p>
                            <p className="mt-1 break-all font-mono font-semibold">
                              {account.accountNumber}
                            </p>
                          </div>

                          <button
                            type="button"
                            onClick={() =>
                              copyValue(account.accountNumber, "Account number")
                            }
                            className="inline-flex shrink-0 items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-xs font-semibold transition hover:bg-gray-50"
                          >
                            <Copy className="size-3.5" />
                            Copy
                          </button>
                        </div>

                        {account.country && (
                          <div>
                            <p className="text-xs text-gray-400">Country</p>
                            <p className="mt-1">{account.country}</p>
                          </div>
                        )}

                        {[
                          ["Account type", account.accountType],
                          ["Routing number", account.routingNumber],
                          ["SWIFT code", account.swiftCode],
                          ["IBAN", account.iban],
                          ["Sort code", account.sortCode],
                          ["Bank code", account.bankCode],
                          ["Branch code", account.branchCode],
                          ["Branch name", account.branchName],
                          ["Bank address", account.bankAddress],
                          ["Beneficiary address", account.beneficiaryAddress],
                          ["Intermediary bank", account.intermediaryBankName],
                          [
                            "Intermediary bank SWIFT",
                            account.intermediaryBankSwiftCode,
                          ],
                          [
                            "Intermediary account number",
                            account.intermediaryBankAccountNumber,
                          ],
                        ]
                          .filter((field): field is [string, string] =>
                            Boolean(field[1]),
                          )
                          .map(([label, value]) => (
                            <div key={label}>
                              <p className="text-xs text-gray-400">{label}</p>
                              <p className="mt-1 break-words font-medium">
                                {value}
                              </p>
                            </div>
                          ))}
                      </div>

                      {account.instructions && (
                        <div className="mt-4 rounded-lg bg-gray-50 p-3">
                          <p className="text-xs font-semibold text-gray-600">
                            Transfer instructions
                          </p>
                          <p className="mt-1 whitespace-pre-line text-sm leading-6 text-gray-500">
                            {account.instructions}
                          </p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {event.support.cryptoWallets.length > 0 && (
              <div className="mt-7">
                <div className="flex items-center gap-2">
                  <Wallet className="size-5 text-violet-600" />
                  <h3 className="font-semibold">Cryptocurrency</h3>
                </div>

                <div className="mt-4 space-y-4">
                  {event.support.cryptoWallets.map((wallet) => (
                    <div
                      key={wallet.id}
                      className="rounded-xl border border-gray-200 p-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h4 className="font-semibold">{wallet.displayName}</h4>
                        <span className="rounded-full bg-violet-50 px-3 py-1 text-xs font-semibold text-violet-700">
                          {wallet.coinSymbol}
                        </span>
                      </div>

                      <div className="mt-4 space-y-3 text-sm">
                        <div>
                          <p className="text-xs text-gray-400">Coin</p>
                          <p className="mt-1 font-medium">
                            {wallet.coinName} ({wallet.coinSymbol})
                          </p>
                        </div>

                        <div>
                          <p className="text-xs text-gray-400">Network</p>
                          <p className="mt-1 font-medium">{wallet.network}</p>
                        </div>

                        <div>
                          <p className="text-xs text-gray-400">
                            Wallet address
                          </p>

                          <div className="mt-2 flex items-start gap-2">
                            <p className="min-w-0 flex-1 break-all rounded-lg bg-gray-50 p-3 font-mono text-xs leading-6">
                              {wallet.walletAddress}
                            </p>

                            <button
                              type="button"
                              onClick={() =>
                                copyValue(
                                  wallet.walletAddress,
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

                      {wallet.qrCode && (
                        <div className="mt-4">
                          <p className="mb-2 text-xs font-medium text-gray-500">
                            Scan QR code to access wallet address
                          </p>

                          <button
                            type="button"
                            onClick={() =>
                              setPreviewImage({
                                url: wallet.qrCode!.url,
                                name: wallet.qrCode!.name,
                              })
                            }
                            className="rounded-xl border border-gray-200 bg-white p-3 transition hover:border-violet-300"
                          >
                            <img
                              src={wallet.qrCode.url}
                              alt={`${wallet.coinSymbol} wallet QR code`}
                              className="size-40 object-contain"
                            />
                            <span className="mt-2 block text-xs font-medium text-violet-600">
                              View QR code
                            </span>
                          </button>
                        </div>
                      )}

                      {wallet.instructions && (
                        <div className="mt-4 rounded-lg bg-gray-50 p-3">
                          <p className="text-xs font-semibold text-gray-600">
                            Payment instructions
                          </p>
                          <p className="mt-1 whitespace-pre-line text-sm leading-6 text-gray-500">
                            {wallet.instructions}
                          </p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {event.support.bankAccounts.length === 0 &&
              event.support.cryptoWallets.length === 0 && (
                <div className="mt-5 rounded-xl bg-gray-50 p-4 text-sm leading-6 text-gray-500">
                  The event organiser has enabled support, but payment details
                  have not yet been added.
                </div>
              )}

            <p className="mt-6 text-xs leading-5 text-gray-400">
              Always verify the payment currency, bank details, cryptocurrency
              and network before making a transfer. Cryptocurrency transactions
              sent through the wrong network may not be recoverable.
            </p>
          </section>
        )}

        <section className="mt-6 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
              <Package className="size-5" />
            </div>

            <div>
              <h2 className="font-bold">Registration progress</h2>
              <p className="mt-1 text-xs text-gray-500">
                Follow the progress of your registration.
              </p>
            </div>
          </div>

          {submission.stageProgress.length > 0 ? (
            <div className="mt-7 space-y-6">
              {submission.stageProgress.map((stage, index) => {
                const completed = stage.status === "COMPLETED";
                const active = ["IN_PROGRESS", "PROCESSING"].includes(
                  stage.status,
                );

                return (
                  <div
                    key={`${stage.stage.position}-${index}`}
                    className="flex gap-4"
                  >
                    <div className="flex flex-col items-center">
                      <div
                        className={`flex size-9 shrink-0 items-center justify-center rounded-full ${
                          completed
                            ? "bg-emerald-100 text-emerald-600"
                            : active
                              ? "bg-violet-100 text-violet-600"
                              : "bg-gray-100 text-gray-400"
                        }`}
                      >
                        {completed ? (
                          <CheckCircle2 className="size-5" />
                        ) : (
                          <Clock3 className="size-5" />
                        )}
                      </div>

                      {index !== submission.stageProgress.length - 1 && (
                        <div className="mt-2 min-h-8 w-px flex-1 bg-gray-200" />
                      )}
                    </div>

                    <div className="min-w-0 flex-1 pb-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3 className="text-sm font-semibold">
                          {stage.stage.title}
                        </h3>
                        <StatusBadge status={stage.status} />
                      </div>

                      {stage.stage.description && (
                        <p className="mt-1 text-sm leading-6 text-gray-500">
                          {stage.stage.description}
                        </p>
                      )}

                      {stage.adminNotes && (
                        <p className="mt-2 rounded-lg bg-gray-50 p-3 text-xs leading-5 text-gray-600">
                          {stage.adminNotes}
                        </p>
                      )}

                      {stage.completedAt && (
                        <p className="mt-2 text-xs text-gray-400">
                          Completed {formatDate(stage.completedAt)}
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="mt-6 rounded-xl bg-gray-50 p-4 text-sm leading-6 text-gray-500">
              Your registration has been received. Progress updates will appear
              here as the team reviews and processes your registration.
            </div>
          )}

          {submission.statusHistory.length > 0 && (
            <div className="mt-8 border-t border-gray-100 pt-6">
              <h3 className="text-sm font-semibold">Registration updates</h3>

              <div className="mt-4 space-y-4">
                {submission.statusHistory.map((history, index) => (
                  <div
                    key={`${history.createdAt}-${index}`}
                    className="flex gap-3"
                  >
                    <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-violet-500" />

                    <div>
                      <p className="text-sm font-medium">
                        {readableStatus(history.newStatus)}
                      </p>

                      {history.note && (
                        <p className="mt-1 text-sm leading-6 text-gray-500">
                          {history.note}
                        </p>
                      )}

                      <p className="mt-1 text-xs text-gray-400">
                        {formatDate(history.createdAt)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>

        {isGiveaway && submission.instructions.length > 0 && (
          <section className="mt-6 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
            <div className="flex items-center gap-3">
              <div className="flex size-10 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                <Package className="size-5" />
              </div>

              <div>
                <h2 className="font-bold">Instructions</h2>
                <p className="mt-1 text-xs text-gray-500">
                  Follow any instructions assigned to your registration.
                </p>
              </div>
            </div>

            <div className="mt-6 space-y-4">
              {submission.instructions.map((instruction) => (
                <div
                  key={instruction.id}
                  className="rounded-xl border border-gray-100 p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-sm font-semibold">
                      {instruction.title}
                    </h3>
                    <StatusBadge status={instruction.status} />
                  </div>

                  {instruction.description && (
                    <p className="mt-2 text-sm leading-6 text-gray-500">
                      {instruction.description}
                    </p>
                  )}

                  {instruction.details && (
                    <p className="mt-3 rounded-lg bg-gray-50 p-3 text-xs leading-6 text-gray-600">
                      {instruction.details}
                    </p>
                  )}

                  {instruction.settledAt && (
                    <p className="mt-3 text-xs font-medium text-emerald-600">
                      Settled on {formatDate(instruction.settledAt)}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {isGiveaway && submission.prizes.length > 0 && (
          <section className="mt-6 rounded-2xl border border-emerald-100 bg-white p-6 shadow-sm sm:p-8">
            <div className="flex items-center gap-3">
              <div className="flex size-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                <Gift className="size-5" />
              </div>

              <div>
                <h2 className="font-bold">Your winning prizes</h2>
                <p className="mt-1 text-xs text-gray-500">
                  Congratulations! These prizes have been assigned to you.
                </p>
              </div>
            </div>

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              {submission.prizes.map((prize) => (
                <div
                  key={prize.id}
                  className="overflow-hidden rounded-xl border border-gray-100"
                >
                  {prize.image ? (
                    <button
                      type="button"
                      onClick={() =>
                        setPreviewImage({
                          url: prize.image!.url,
                          name: prize.image!.name,
                        })
                      }
                      className="relative block w-full bg-gray-50"
                    >
                      <img
                        src={prize.image.url}
                        alt={prize.name}
                        className="h-48 w-full object-cover"
                      />
                      <span className="absolute bottom-3 right-3 rounded-full bg-black/60 px-3 py-1 text-xs font-medium text-white">
                        View image
                      </span>
                    </button>
                  ) : (
                    <div className="flex h-32 items-center justify-center bg-gray-50 text-gray-300">
                      <ImageIcon className="size-8" />
                    </div>
                  )}

                  <div className="p-4">
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="font-semibold">{prize.name}</h3>
                      <span className="text-xs text-gray-500">
                        Qty: {prize.quantity}
                      </span>
                    </div>

                    {prize.description && (
                      <p className="mt-2 text-sm leading-6 text-gray-500">
                        {prize.description}
                      </p>
                    )}

                    {prize.fulfillment && (
                      <div className="mt-4 rounded-lg bg-gray-50 p-3">
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-xs font-semibold">Fulfilment</p>
                          <StatusBadge status={prize.fulfillment.status} />
                        </div>

                        {prize.fulfillment.delivery && (
                          <div className="mt-3 space-y-2 text-xs text-gray-500">
                            <p className="flex items-center gap-2">
                              <Truck className="size-3.5" />
                              {readableStatus(
                                prize.fulfillment.delivery.status,
                              )}
                            </p>

                            {prize.fulfillment.delivery.courierName && (
                              <p>
                                Courier:{" "}
                                {prize.fulfillment.delivery.courierName}
                              </p>
                            )}

                            {prize.fulfillment.delivery.trackingNumber && (
                              <p>
                                Tracking number:{" "}
                                <span className="font-semibold text-gray-700">
                                  {prize.fulfillment.delivery.trackingNumber}
                                </span>
                              </p>
                            )}

                            {prize.fulfillment.delivery.trackingUrl && (
                              <a
                                href={prize.fulfillment.delivery.trackingUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex font-semibold text-violet-600 hover:underline"
                              >
                                Track delivery
                              </a>
                            )}

                            {prize.fulfillment.delivery.estimatedAt && (
                              <p>
                                Estimated delivery:{" "}
                                {formatDate(
                                  prize.fulfillment.delivery.estimatedAt,
                                )}
                              </p>
                            )}

                            {prize.fulfillment.delivery.updates.length > 0 && (
                              <div className="mt-4 border-t border-gray-200 pt-3">
                                <p className="mb-3 text-xs font-semibold text-gray-700">
                                  Delivery updates
                                </p>

                                <div className="space-y-3">
                                  {prize.fulfillment.delivery.updates.map(
                                    (update, index) => (
                                      <div
                                        key={`${update.createdAt}-${index}`}
                                        className="flex gap-2"
                                      >
                                        <div className="mt-1 size-2 shrink-0 rounded-full bg-violet-500" />

                                        <div className="min-w-0">
                                          <p className="text-xs font-semibold text-gray-700">
                                            {update.title ||
                                              readableStatus(update.status)}
                                          </p>

                                          {update.description && (
                                            <p className="mt-1 text-xs leading-5 text-gray-500">
                                              {update.description}
                                            </p>
                                          )}

                                          {update.location && (
                                            <p className="mt-1 text-xs text-gray-400">
                                              Location: {update.location}
                                            </p>
                                          )}

                                          <p className="mt-1 text-[11px] text-gray-400">
                                            {formatDate(update.createdAt)}
                                          </p>
                                        </div>
                                      </div>
                                    ),
                                  )}
                                </div>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        <p className="mt-8 text-center text-xs leading-6 text-gray-400">
          Your registration information is private. Keep your reference number
          safe so you can return to this page.
        </p>
      </div>

      {previewImage && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Image preview"
          onClick={() => setPreviewImage(null)}
        >
          <div
            className="relative w-full max-w-2xl overflow-hidden rounded-2xl bg-white p-3"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="mb-3 flex items-center justify-between gap-3">
              <p className="truncate text-sm font-semibold">
                {previewImage.name}
              </p>
              <button
                type="button"
                onClick={() => setPreviewImage(null)}
                className="rounded-lg px-3 py-1.5 text-sm text-gray-500 hover:bg-gray-100"
              >
                Close
              </button>
            </div>

            <img
              src={previewImage.url}
              alt={previewImage.name}
              className="max-h-[75vh] w-full rounded-lg object-contain"
            />
          </div>
        </div>
      )}
    </main>
  );
}
