"use client";

import type { ReactNode } from "react";
import type { CampaignEventDetailsDto } from "@/src/lib/types/dto/campaign-event";

type EventDetailsSectionProps = {
  value: CampaignEventDetailsDto;
  onChange: (value: CampaignEventDetailsDto) => void;
  errors?: Partial<Record<keyof CampaignEventDetailsDto, string[]>>;
};

type FieldProps = {
  label: string;
  htmlFor: string;
  required?: boolean;
  error?: string;
  children: ReactNode;
};

function Field({ label, htmlFor, required, error, children }: FieldProps) {
  return (
    <div className="space-y-2">
      <label htmlFor={htmlFor} className="text-sm font-medium">
        {label}
        {required && <span className="ml-1 text-destructive">*</span>}
      </label>

      {children}

      {error && <p className="text-sm text-destructive">{error}</p>}
    </div>
  );
}

export default function EventDetailsSection({
  value,
  onChange,
  errors = {},
}: EventDetailsSectionProps) {
  function updateField<K extends keyof CampaignEventDetailsDto>(
    field: K,
    fieldValue: CampaignEventDetailsDto[K],
  ) {
    onChange({ ...value, [field]: fieldValue });
  }

  const inputClassName =
    "h-10 w-full rounded-md border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-ring";

  const textareaClassName =
    "w-full rounded-md border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring";

  return (
    <section className="space-y-6 rounded-xl border bg-card p-5">
      <div className="space-y-1">
        <h2 className="text-base font-semibold">Event details</h2>
        <p className="text-sm text-muted-foreground">
          Provide the event location, schedule and optional fan support
          information.
        </p>
      </div>

      <div className="space-y-5">
        <div className="space-y-1">
          <h3 className="text-sm font-semibold">Event information</h3>
          <p className="text-xs text-muted-foreground">
            Tell fans what event or tour they are registering for.
          </p>
        </div>

        <Field
          label="Tour or event name"
          htmlFor="tourName"
          error={errors.tourName?.[0]}
        >
          <input
            id="tourName"
            value={value.tourName}
            onChange={(event) => updateField("tourName", event.target.value)}
            placeholder="e.g. 2027 World Tour"
            maxLength={150}
            className={inputClassName}
          />
        </Field>

        <Field label="Venue" htmlFor="venue" error={errors.venue?.[0]}>
          <input
            id="venue"
            value={value.venue}
            onChange={(event) => updateField("venue", event.target.value)}
            placeholder="e.g. National Stadium"
            maxLength={200}
            className={inputClassName}
          />
        </Field>

        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="City" htmlFor="city" error={errors.city?.[0]}>
            <input
              id="city"
              value={value.city}
              onChange={(event) => updateField("city", event.target.value)}
              placeholder="City"
              maxLength={100}
              className={inputClassName}
            />
          </Field>

          <Field
            label="State or region"
            htmlFor="state"
            error={errors.state?.[0]}
          >
            <input
              id="state"
              value={value.state}
              onChange={(event) => updateField("state", event.target.value)}
              placeholder="State or region"
              maxLength={100}
              className={inputClassName}
            />
          </Field>
        </div>

        <Field label="Country" htmlFor="country" error={errors.country?.[0]}>
          <input
            id="country"
            value={value.country}
            onChange={(event) => updateField("country", event.target.value)}
            placeholder="Country"
            maxLength={100}
            className={inputClassName}
          />
        </Field>
      </div>

      <div className="space-y-5 border-t pt-5">
        <div className="space-y-1">
          <h3 className="text-sm font-semibold">Event schedule</h3>
          <p className="text-xs text-muted-foreground">
            Set the actual event dates independently of the registration period.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <Field
            label="Event starts"
            htmlFor="eventStartsAt"
            error={errors.eventStartsAt?.[0]}
          >
            <input
              id="eventStartsAt"
              type="datetime-local"
              value={value.eventStartsAt}
              onChange={(event) =>
                updateField("eventStartsAt", event.target.value)
              }
              className={inputClassName}
            />
          </Field>

          <Field
            label="Event ends"
            htmlFor="eventEndsAt"
            error={errors.eventEndsAt?.[0]}
          >
            <input
              id="eventEndsAt"
              type="datetime-local"
              value={value.eventEndsAt}
              onChange={(event) =>
                updateField("eventEndsAt", event.target.value)
              }
              className={inputClassName}
            />
          </Field>
        </div>

        <Field
          label="Event timezone"
          htmlFor="timezone"
          error={errors.timezone?.[0]}
        >
          <input
            id="timezone"
            value={value.timezone}
            onChange={(event) => updateField("timezone", event.target.value)}
            placeholder="e.g. Africa/Lagos"
            maxLength={100}
            className={inputClassName}
          />
        </Field>
      </div>

      <div className="space-y-5 border-t pt-5">
        <div className="space-y-1">
          <h3 className="text-sm font-semibold">Fan support</h3>
          <p className="text-xs text-muted-foreground">
            Allow registered fans to voluntarily support this event.
          </p>
        </div>

        <label className="flex cursor-pointer items-start gap-3 rounded-lg border p-4">
          <input
            type="checkbox"
            checked={value.supportEnabled}
            onChange={(event) =>
              updateField("supportEnabled", event.target.checked)
            }
            className="mt-1 size-4 accent-primary"
          />

          <span className="space-y-1">
            <span className="block text-sm font-medium">
              Enable fan support
            </span>

            <span className="block text-xs text-muted-foreground">
              Fans can optionally contribute towards this event after
              registering.
            </span>
          </span>
        </label>

        {value.supportEnabled && (
          <div className="space-y-5 rounded-lg border p-4">
            <Field
              label="Support description"
              htmlFor="supportDescription"
              error={errors.supportDescription?.[0]}
            >
              <textarea
                id="supportDescription"
                value={value.supportDescription}
                onChange={(event) =>
                  updateField("supportDescription", event.target.value)
                }
                rows={4}
                maxLength={2000}
                placeholder="Explain how fans can support this event..."
                className={textareaClassName}
              />
            </Field>

            <div className="grid gap-5 sm:grid-cols-2">
              <Field
                label="Suggested support amount"
                htmlFor="suggestedAmount"
                error={errors.suggestedAmount?.[0]}
              >
                <input
                  id="suggestedAmount"
                  type="number"
                  min="0"
                  step="0.01"
                  value={value.suggestedAmount}
                  onChange={(event) =>
                    updateField("suggestedAmount", event.target.value)
                  }
                  placeholder="e.g. 5000"
                  className={inputClassName}
                />
              </Field>

              <Field
                label="Support currency"
                htmlFor="supportCurrency"
                error={errors.supportCurrency?.[0]}
              >
                <select
                  id="supportCurrency"
                  value={value.supportCurrency}
                  onChange={(event) =>
                    updateField("supportCurrency", event.target.value)
                  }
                  className={inputClassName}
                >
                  <option value="NGN">NGN - Nigerian Naira</option>
                  <option value="USD">USD - US Dollar</option>
                  <option value="GBP">GBP - British Pound</option>
                  <option value="EUR">EUR - Euro</option>
                  <option value="CAD">CAD - Canadian Dollar</option>
                  <option value="GHS">GHS - Ghanaian Cedi</option>
                  <option value="KES">KES - Kenyan Shilling</option>
                  <option value="ZAR">ZAR - South African Rand</option>
                </select>
              </Field>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
