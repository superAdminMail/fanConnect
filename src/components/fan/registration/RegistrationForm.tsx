"use client";

import { useActionState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Copy,
  Gift,
  LockKeyhole,
} from "lucide-react";
import { toast } from "sonner";

import { createFanRegistrationAction } from "@/src/actions/fan/fan-registration";
import type { FanRegistrationState } from "@/src/lib/types/actions";
import type { CampaignTypeDto } from "@/src/lib/types/dto/campaign";
import { routes } from "@/src/routes";

type RegistrationFormProps = {
  accessToken: string;
  campaignType: CampaignTypeDto;
};

const initialFanRegistrationState: FanRegistrationState = {
  status: "idle",
  message: "",
};

export default function RegistrationForm({
  accessToken,
  campaignType,
}: RegistrationFormProps) {
  const router = useRouter();
  const isGiveaway = campaignType === "GIVEAWAY";
  const CampaignIcon = isGiveaway ? Gift : CalendarDays;

  const [state, formAction, isPending] = useActionState(
    createFanRegistrationAction,
    initialFanRegistrationState,
  );

  useEffect(() => {
    if (state.status === "success" && state.referenceCode) {
      router.replace(routes.registration.track(state.referenceCode));
      return;
    }

    if (state.status === "error") {
      toast.error(state.message);
    }
  }, [state, router]);

  async function handleCopyReference() {
    if (!state.referenceCode) return;

    try {
      await navigator.clipboard.writeText(state.referenceCode);
      toast.success("Reference number copied.");
    } catch {
      toast.error("Unable to copy reference number.");
    }
  }

  return (
    <div className="px-6 py-6">
      <div className="mb-8">
        <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700">
          <span className="size-1.5 rounded-full bg-emerald-500" />
          Welcome, you're in the right place
        </div>

        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
          {state.status === "already_registered"
            ? "You're already registered!"
            : "Complete your registration."}
        </h1>

        <p className="mt-3 max-w-xl text-sm leading-7 text-gray-500 sm:text-base">
          {state.status === "already_registered"
            ? "We found an existing registration for this campaign. You can use your reference number below to check its progress."
            : isGiveaway
              ? "Fill in your details below to register for this giveaway. Please make sure your information is accurate before submitting."
              : "Fill in your details below to complete your event registration. Please make sure your information is accurate before submitting."}
        </p>
      </div>

      <div className="mb-6 overflow-hidden rounded-2xl border border-violet-100 bg-white shadow-sm">
        <div className="flex items-center gap-4 p-5 sm:p-6">
          <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
            <CampaignIcon className="size-6" />
          </div>

          <div className="min-w-0 flex-1">
            <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-violet-600">
              Campaign registration
            </p>
            <h2 className="mt-1 font-semibold">
              {isGiveaway ? "Giveaway registration" : "Event registration"}
            </h2>
            <p className="mt-1 text-xs text-gray-500">
              Complete your registration to participate.
            </p>
          </div>
        </div>
      </div>

      {state.status === "already_registered" &&
      state.referenceCode ? (
        <div className="rounded-2xl border border-emerald-200 bg-white p-5 shadow-sm sm:p-8">
          <div className="mb-6 flex items-start gap-3">
            <div className="flex size-11 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
              <CheckCircle2 className="size-6" />
            </div>

            <div>
              <h2 className="text-lg font-bold text-gray-900">
                Registration already exists
              </h2>
              <p className="mt-1 text-sm leading-6 text-gray-500">
                {state.message}
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-gray-200 bg-gray-50 p-4 sm:p-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">
              Your reference number
            </p>

            <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="break-all text-lg font-bold tracking-wide text-gray-900">
                {state.referenceCode}
              </p>

              <button
                type="button"
                onClick={handleCopyReference}
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-100"
              >
                <Copy className="size-4" />
                Copy reference
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={() =>
              router.push(routes.registration.track(state.referenceCode!))
            }
            className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-violet-600 px-6 py-4 text-sm font-semibold text-white shadow-lg shadow-violet-600/15 transition hover:bg-violet-700 focus:outline-none focus:ring-4 focus:ring-violet-500/20"
          >
            Track your registration
            <ArrowRight className="size-4" />
          </button>

          <p className="mt-4 text-center text-xs leading-5 text-gray-400">
            Keep your reference number safe. You&apos;ll need it to access your
            registration details.
          </p>
        </div>
      ) : (
        <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-8">
          <div className="mb-7 border-b border-gray-100 pb-5">
            <h2 className="text-lg font-bold">Your personal information</h2>
            <p className="mt-1 text-sm text-gray-500">
              Fields marked with an asterisk (*) are required.
            </p>
          </div>

          <form action={formAction} className="space-y-5">
            <input type="hidden" name="accessToken" value={accessToken} />

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="firstName"
                  className="mb-2 block text-sm font-semibold"
                >
                  First name *
                </label>
                <input
                  id="firstName"
                  name="firstName"
                  type="text"
                  autoComplete="given-name"
                  placeholder="Enter your first name"
                  required
                  className="h-12 w-full rounded-xl border border-gray-200 bg-white px-4 text-sm outline-none transition placeholder:text-gray-400 focus:border-violet-500 focus:ring-4 focus:ring-violet-500/10"
                />
              </div>

              <div>
                <label
                  htmlFor="lastName"
                  className="mb-2 block text-sm font-semibold"
                >
                  Last name *
                </label>
                <input
                  id="lastName"
                  name="lastName"
                  type="text"
                  autoComplete="family-name"
                  placeholder="Enter your last name"
                  required
                  className="h-12 w-full rounded-xl border border-gray-200 bg-white px-4 text-sm outline-none transition placeholder:text-gray-400 focus:border-violet-500 focus:ring-4 focus:ring-violet-500/10"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="email"
                className="mb-2 block text-sm font-semibold"
              >
                Email address
              </label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                className="h-12 w-full rounded-xl border border-gray-200 bg-white px-4 text-sm outline-none transition placeholder:text-gray-400 focus:border-violet-500 focus:ring-4 focus:ring-violet-500/10"
              />
            </div>

            <div>
              <label
                htmlFor="country"
                className="mb-2 block text-sm font-semibold"
              >
                Country *
              </label>
              <input
                id="country"
                name="country"
                type="text"
                autoComplete="country-name"
                placeholder="Your country of residence"
                required
                className="h-12 w-full rounded-xl border border-gray-200 bg-white px-4 text-sm outline-none transition placeholder:text-gray-400 focus:border-violet-500 focus:ring-4 focus:ring-violet-500/10"
              />
            </div>

            <div>
              <label
                htmlFor="phone"
                className="mb-2 block text-sm font-semibold"
              >
                Phone number
              </label>
              <input
                id="phone"
                name="phone"
                type="tel"
                autoComplete="tel"
                placeholder="E.g +1 (234) 801-2345"
                className="h-12 w-full rounded-xl border border-gray-200 bg-white px-4 text-sm outline-none transition placeholder:text-gray-400 focus:border-violet-500 focus:ring-4 focus:ring-violet-500/10"
              />
              <p className="mt-2 text-xs text-gray-400">
                Provide at least an email address or phone number. Include your
                country call code if entering a phone number.
              </p>
            </div>

            {isGiveaway && (
              <div className="border-t border-gray-100 pt-6">
                <h3 className="mb-2 text-base font-bold">
                  Delivery information
                </h3>
                <p className="mb-5 text-sm text-gray-500">
                  Provide your delivery address so your prize can reach you if
                  you are selected.
                </p>

                <div className="space-y-5">
                  <div>
                    <label
                      htmlFor="addressLine1"
                      className="mb-2 block text-sm font-semibold"
                    >
                      Address line 1 *
                    </label>
                    <input
                      id="addressLine1"
                      name="addressLine1"
                      type="text"
                      autoComplete="address-line1"
                      placeholder="Street address"
                      required
                      className="h-12 w-full rounded-xl border border-gray-200 bg-white px-4 text-sm outline-none transition placeholder:text-gray-400 focus:border-violet-500 focus:ring-4 focus:ring-violet-500/10"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="addressLine2"
                      className="mb-2 block text-sm font-semibold"
                    >
                      Address line 2
                    </label>
                    <input
                      id="addressLine2"
                      name="addressLine2"
                      type="text"
                      autoComplete="address-line2"
                      placeholder="Apartment, suite, unit, etc. (optional)"
                      className="h-12 w-full rounded-xl border border-gray-200 bg-white px-4 text-sm outline-none transition placeholder:text-gray-400 focus:border-violet-500 focus:ring-4 focus:ring-violet-500/10"
                    />
                  </div>

                  <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="city"
                        className="mb-2 block text-sm font-semibold"
                      >
                        City *
                      </label>
                      <input
                        id="city"
                        name="city"
                        type="text"
                        autoComplete="address-level2"
                        placeholder="City"
                        required
                        className="h-12 w-full rounded-xl border border-gray-200 bg-white px-4 text-sm outline-none transition placeholder:text-gray-400 focus:border-violet-500 focus:ring-4 focus:ring-violet-500/10"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="state"
                        className="mb-2 block text-sm font-semibold"
                      >
                        State / Region *
                      </label>
                      <input
                        id="state"
                        name="state"
                        type="text"
                        autoComplete="address-level1"
                        placeholder="State or region"
                        required
                        className="h-12 w-full rounded-xl border border-gray-200 bg-white px-4 text-sm outline-none transition placeholder:text-gray-400 focus:border-violet-500 focus:ring-4 focus:ring-violet-500/10"
                      />
                    </div>
                  </div>

                  <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="postalCode"
                        className="mb-2 block text-sm font-semibold"
                      >
                        Zip code
                      </label>
                      <input
                        id="postalCode"
                        name="postalCode"
                        type="text"
                        autoComplete="postal-code"
                        placeholder="Zip code"
                        className="h-12 w-full rounded-xl border border-gray-200 bg-white px-4 text-sm outline-none transition placeholder:text-gray-400 focus:border-violet-500 focus:ring-4 focus:ring-violet-500/10"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="deliveryCountry"
                        className="mb-2 block text-sm font-semibold"
                      >
                        Delivery country *
                      </label>
                      <input
                        id="deliveryCountry"
                        name="deliveryCountry"
                        type="text"
                        autoComplete="shipping country-name"
                        placeholder="Delivery destination country"
                        required
                        className="h-12 w-full rounded-xl border border-gray-200 bg-white px-4 text-sm outline-none transition placeholder:text-gray-400 focus:border-violet-500 focus:ring-4 focus:ring-violet-500/10"
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}

            <div className="rounded-xl bg-gray-50 p-4">
              <div className="flex gap-3">
                <LockKeyhole className="mt-0.5 size-4 shrink-0 text-gray-500" />
                <p className="text-xs leading-6 text-gray-500">
                  Your information will be used to process your registration
                  {isGiveaway
                    ? " and arrange physical prize delivery where applicable."
                    : "."}
                </p>
              </div>
            </div>

            {state.status === "error" && (
              <p role="alert" className="text-sm text-red-600">
                {state.message}
              </p>
            )}

            <button
              type="submit"
              disabled={isPending}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-violet-600 px-6 py-4 text-sm font-semibold text-white shadow-lg shadow-violet-600/15 transition hover:bg-violet-700 focus:outline-none focus:ring-4 focus:ring-violet-500/20 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isPending ? "Submitting registration..." : "Submit registration"}
              <ArrowRight className="size-4" />
            </button>

            <p className="text-center text-xs text-gray-400">
              By submitting, you confirm that the information provided is
              accurate.
            </p>
          </form>
        </div>
      )}
    </div>
  );
}
