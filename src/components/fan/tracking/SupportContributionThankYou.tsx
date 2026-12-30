import {
  CheckCircle2,
  HeartHandshake,
  TicketCheck,
  Mail,
  Smartphone,
  Crown,
} from "lucide-react";

type SupportContributionThankYouProps = {
  amount: string;
  currency: string;
  reviewedAt: string | null;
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

const SupportContributionThankYou = ({
  amount,
  currency,
  reviewedAt,
}: SupportContributionThankYouProps) => {
  const formattedDate = reviewedAt
    ? new Intl.DateTimeFormat("en-NG", {
        dateStyle: "long",
      }).format(new Date(reviewedAt))
    : null;

  return (
    <section className="overflow-hidden rounded-2xl border border-emerald-200 bg-emerald-50/70">
      <div className="space-y-5 p-5 sm:p-6">
        <div className="flex size-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
          <CheckCircle2 className="size-7" />
        </div>

        <div className="space-y-2">
          <h2 className="text-lg font-semibold text-[#1D2D50]">
            Thank you for your support!
          </h2>

          <p className="text-sm leading-relaxed text-[#706B60]">
            Your contribution has been received and confirmed. We truly
            appreciate your support and participation in this event.
          </p>
        </div>

        <div className="rounded-xl border border-emerald-200 bg-white/80 p-4">
          <p className="text-xs font-medium uppercase tracking-wide text-[#817968]">
            Confirmed contribution
          </p>

          <p className="mt-1 text-2xl font-bold tabular-nums text-[#1D2D50]">
            {formatAmount(amount, currency)}
          </p>

          {formattedDate && (
            <p className="mt-1 text-xs text-[#706B60]">
              Confirmed on {formattedDate}
            </p>
          )}
        </div>

        <div className="overflow-hidden rounded-xl border border-amber-300 bg-amber-50">
          <div className="flex items-center gap-2 border-b border-amber-200 px-4 py-3">
            <Crown className="size-5 text-amber-600" />
            <h3 className="font-semibold text-amber-950">
              Your Complimentary VIP Ticket
            </h3>
          </div>

          <div className="space-y-3 p-4">
            <div className="flex items-center gap-3">
              <div className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-amber-100 text-amber-700">
                <TicketCheck className="size-6" />
              </div>

              <div>
                <p className="font-semibold text-amber-950">
                  1 VIP Event Ticket
                </p>
                <p className="text-xs text-amber-800">
                  Complimentary contributor benefit
                </p>
              </div>
            </div>

            <p className="text-sm leading-relaxed text-amber-900">
              As a confirmed contributor, you are entitled to one complimentary
              VIP ticket to this event.
            </p>

            <div className="rounded-lg bg-amber-100/70 p-3">
              <p className="text-sm font-medium text-amber-950">
                How you'll receive your ticket
              </p>

              <p className="mt-1 text-sm leading-relaxed text-amber-900">
                Your ticket details will be sent to your registered email
                address and phone number. Please keep an eye on your messages.
              </p>

              <div className="mt-3 flex flex-wrap gap-4 text-xs font-medium text-amber-800">
                <span className="flex items-center gap-1.5">
                  <Mail className="size-4" />
                  Email
                </span>
                <span className="flex items-center gap-1.5">
                  <Smartphone className="size-4" />
                  Phone
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-start gap-2 text-sm text-emerald-800">
          <HeartHandshake className="mt-0.5 size-5 shrink-0" />
          <p>
            Your generosity means a lot to us. Thank you for being part of this
            community.
          </p>
        </div>
      </div>
    </section>
  );
};

export default SupportContributionThankYou;
