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

const FAN_REFERENCE_STORAGE_KEY = "fan-connect-reference";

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
    if (
      (state.status === "success" || state.status === "already_registered") &&
      state.referenceCode
    ) {
      localStorage.setItem(FAN_REFERENCE_STORAGE_KEY, state.referenceCode);

      if (state.status === "success") {
        router.replace(routes.registration.track(state.referenceCode));
        return;
      }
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

  const inputClassName =
    "h-12 w-full rounded-lg border border-[#C8C0B0] bg-white px-4 text-sm text-[#25251F] outline-none transition placeholder:text-[#817968] focus:border-[#1D2D50] focus:ring-4 focus:ring-[#1D2D50]/10";

  const labelClassName = "mb-2 block text-sm font-semibold text-[#25251F]";

  return (
    <div className="px-5 py-6 sm:px-6 sm:py-8">
      <div className="mb-8">
        <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#C8C0B0] bg-[#E8E3D7] px-3 py-1.5 text-xs font-semibold text-[#706B60]">
          <span className="size-1.5 rounded-full bg-[#1D2D50]" />
          Welcome, you're in the right place
        </div>

        <h1 className="public-heading text-3xl font-bold tracking-tight sm:text-4xl">
          {state.status === "already_registered"
            ? "You're already registered!"
            : "Complete your registration."}
        </h1>

        <p className="public-description mt-3 max-w-xl text-sm leading-7 sm:text-base">
          {state.status === "already_registered"
            ? "We found an existing registration for this campaign. You can use your reference number below to check its progress."
            : isGiveaway
              ? "Fill in your details below to register for this giveaway. Please make sure your information is accurate before submitting."
              : "Fill in your details below to complete your event registration. Please make sure your information is accurate before submitting."}
        </p>
      </div>

      <div className="public-card mb-6 overflow-hidden">
        <div className="flex items-center gap-4 p-5 sm:p-6">
          <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-[#E8E3D7] text-[#1D2D50]">
            <CampaignIcon className="size-6" />
          </div>

          <div className="min-w-0 flex-1">
            <p className="public-muted-secondary text-[10px] font-bold uppercase tracking-[0.15em]">
              Campaign registration
            </p>

            <h2 className="public-heading mt-1 font-bold">
              {isGiveaway ? "Giveaway registration" : "Event registration"}
            </h2>

            <p className="public-description mt-1 text-xs">
              Complete your registration to participate.
            </p>
          </div>
        </div>
      </div>

      {state.status === "already_registered" && state.referenceCode ? (
        <div className="public-card p-5 sm:p-8">
          <div className="mb-6 flex items-start gap-3">
            <div className="flex size-11 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
              <CheckCircle2 className="size-6" />
            </div>

            <div>
              <h2 className="public-heading text-lg font-bold">
                Registration already exists
              </h2>

              <p className="public-description mt-1 text-sm leading-6">
                {state.message}
              </p>
            </div>
          </div>

          <div className="public-panel p-4 sm:p-5">
            <p className="public-muted-secondary text-xs font-semibold uppercase tracking-wider">
              Your reference number
            </p>

            <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="break-all text-lg font-bold tracking-wide text-[#1D2D50]">
                {state.referenceCode}
              </p>

              <button
                type="button"
                onClick={handleCopyReference}
                className="public-button-secondary inline-flex shrink-0 items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold"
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
            className="public-button mt-6 flex w-full items-center justify-center gap-2 rounded-lg px-6 py-4 text-sm font-semibold focus:outline-none focus:ring-4 focus:ring-[#1D2D50]/15"
          >
            Check My Status
            <ArrowRight className="size-4" />
          </button>

          <p className="public-muted-secondary mt-4 text-center text-xs leading-5">
            Keep your reference number safe. You'll need it to access your
            registration details.
          </p>
        </div>
      ) : (
        <div className="public-card p-5 sm:p-8">
          <div className="mb-7 border-b border-[#DCD5C6] pb-5">
            <h2 className="public-heading text-lg font-bold">
              Your personal information
            </h2>

            <p className="public-description mt-1 text-sm">
              Fields marked with an asterisk (*) are required.
            </p>
          </div>

          <form action={formAction} className="space-y-5">
            <input type="hidden" name="accessToken" value={accessToken} />

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="firstName" className={labelClassName}>
                  First name *
                </label>

                <input
                  id="firstName"
                  name="firstName"
                  type="text"
                  autoComplete="given-name"
                  placeholder="Enter your first name"
                  required
                  className={inputClassName}
                />
              </div>

              <div>
                <label htmlFor="lastName" className={labelClassName}>
                  Last name *
                </label>

                <input
                  id="lastName"
                  name="lastName"
                  type="text"
                  autoComplete="family-name"
                  placeholder="Enter your last name"
                  required
                  className={inputClassName}
                />
              </div>
            </div>

            <div>
              <label htmlFor="email" className={labelClassName}>
                Email address
              </label>

              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                className={inputClassName}
              />
            </div>

            <div>
              <label htmlFor="country" className={labelClassName}>
                Country *
              </label>

              <input
                id="country"
                name="country"
                type="text"
                autoComplete="country-name"
                placeholder="Your country of residence"
                required
                className={inputClassName}
              />
            </div>

            <div>
              <label htmlFor="phone" className={labelClassName}>
                Phone number
              </label>

              <input
                id="phone"
                name="phone"
                type="tel"
                autoComplete="tel"
                placeholder="E.g +1 (234) 801-2345"
                className={inputClassName}
              />

              <p className="public-muted-secondary mt-2 text-xs leading-5">
                Provide at least an email address or phone number. Include your
                country call code if entering a phone number.
              </p>
            </div>

            {isGiveaway && (
              <div className="border-t border-[#DCD5C6] pt-6">
                <h3 className="public-heading mb-2 text-base font-bold">
                  Delivery information
                </h3>

                <p className="public-description mb-5 text-sm leading-6">
                  Provide your delivery address so your prize can reach you if
                  you are selected.
                </p>

                <div className="space-y-5">
                  <div>
                    <label htmlFor="addressLine1" className={labelClassName}>
                      Address line 1 *
                    </label>

                    <input
                      id="addressLine1"
                      name="addressLine1"
                      type="text"
                      autoComplete="address-line1"
                      placeholder="Street address"
                      required
                      className={inputClassName}
                    />
                  </div>

                  <div>
                    <label htmlFor="addressLine2" className={labelClassName}>
                      Address line 2
                    </label>

                    <input
                      id="addressLine2"
                      name="addressLine2"
                      type="text"
                      autoComplete="address-line2"
                      placeholder="Apartment, suite, unit, etc. (optional)"
                      className={inputClassName}
                    />
                  </div>

                  <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                      <label htmlFor="city" className={labelClassName}>
                        City *
                      </label>

                      <input
                        id="city"
                        name="city"
                        type="text"
                        autoComplete="address-level2"
                        placeholder="City"
                        required
                        className={inputClassName}
                      />
                    </div>

                    <div>
                      <label htmlFor="state" className={labelClassName}>
                        State / Region *
                      </label>

                      <input
                        id="state"
                        name="state"
                        type="text"
                        autoComplete="address-level1"
                        placeholder="State or region"
                        required
                        className={inputClassName}
                      />
                    </div>
                  </div>

                  <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                      <label htmlFor="postalCode" className={labelClassName}>
                        Zip code
                      </label>

                      <input
                        id="postalCode"
                        name="postalCode"
                        type="text"
                        autoComplete="postal-code"
                        placeholder="Zip code"
                        className={inputClassName}
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="deliveryCountry"
                        className={labelClassName}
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
                        className={inputClassName}
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}

            <div className="public-panel p-4">
              <div className="flex gap-3">
                <LockKeyhole className="mt-0.5 size-4 shrink-0 text-[#706B60]" />

                <p className="public-description text-xs leading-6">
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
              className="public-button flex w-full items-center justify-center gap-2 rounded-lg px-6 py-4 text-sm font-semibold focus:outline-none focus:ring-4 focus:ring-[#1D2D50]/15 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isPending ? "Submitting registration..." : "Submit registration"}
              <ArrowRight className="size-4" />
            </button>

            <p className="public-muted-secondary text-center text-xs">
              By submitting, you confirm that the information provided is
              accurate.
            </p>
          </form>
        </div>
      )}
    </div>
  );
}
