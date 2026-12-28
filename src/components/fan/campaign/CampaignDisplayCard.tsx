import { CalendarDays, Clock, Gift, MapPin, Sparkles } from "lucide-react";
import type { CampaignTypeDto } from "@/src/lib/types/dto/campaign";

type CampaignDisplayCardProps = {
  title: string;
  type: CampaignTypeDto;
  description?: string | null;
  coverImageUrl?: string | null;
  startsAt?: Date | string | null;
  endsAt?: Date | string | null;
  eventStartsAt?: Date | string | null;
  eventEndsAt?: Date | string | null;
};

function formatDate(date?: Date | string | null) {
  if (!date) return null;

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return null;

  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(parsedDate);
}

type DateItemProps = {
  label: string;
  value: string;
};

function DateItem({ label, value }: DateItemProps) {
  return (
    <div className="flex items-start gap-3">
      <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-muted">
        <CalendarDays className="size-4 text-muted-foreground" />
      </div>

      <div className="min-w-0">
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="mt-0.5 text-sm font-semibold">{value}</p>
      </div>
    </div>
  );
}

export default function CampaignDisplayCard({
  title,
  type,
  description,
  coverImageUrl,
  startsAt,
  endsAt,
  eventStartsAt,
  eventEndsAt,
}: CampaignDisplayCardProps) {
  const isGiveaway = type === "GIVEAWAY";

  const registrationStartDate = formatDate(startsAt);
  const registrationEndDate = formatDate(endsAt);
  const eventStartDate = formatDate(eventStartsAt);
  const eventEndDate = formatDate(eventEndsAt);

  const hasRegistrationDates = registrationStartDate || registrationEndDate;

  const hasEventDates = eventStartDate || eventEndDate;

  return (
    <section className="overflow-hidden rounded-3xl border bg-card shadow-lg shadow-black/[0.03]">
      <div
        className={`relative overflow-hidden ${
          isGiveaway
            ? "bg-gradient-to-br from-amber-500/15 via-orange-500/10 to-background"
            : "bg-gradient-to-br from-primary/15 via-primary/5 to-background"
        }`}
      >
        {coverImageUrl ? (
          <div className="relative aspect-[16/9] w-full">
            <img
              src={coverImageUrl}
              alt={title}
              className="size-full object-cover"
            />

            <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/10 to-transparent" />

            <div className="absolute bottom-4 left-4 right-4 sm:bottom-6 sm:left-6">
              <div
                className={`mb-3 inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold backdrop-blur-md ${
                  isGiveaway
                    ? "bg-amber-500/90 text-white"
                    : "bg-primary/90 text-primary-foreground"
                }`}
              >
                {isGiveaway ? (
                  <Gift className="size-3.5" />
                ) : (
                  <CalendarDays className="size-3.5" />
                )}
                {isGiveaway ? "Exclusive giveaway" : "Featured event"}
              </div>

              <h2 className="max-w-xl text-2xl font-bold tracking-tight text-white sm:text-3xl">
                {title}
              </h2>
            </div>
          </div>
        ) : (
          <div className="relative flex min-h-56 flex-col justify-between p-6 sm:min-h-64 sm:p-8">
            <div className="flex items-center justify-between">
              <div
                className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-bold ${
                  isGiveaway
                    ? "bg-amber-500/15 text-amber-700 dark:text-amber-400"
                    : "bg-primary/10 text-primary"
                }`}
              >
                {isGiveaway ? (
                  <Gift className="size-3.5" />
                ) : (
                  <CalendarDays className="size-3.5" />
                )}
                {isGiveaway ? "Exclusive giveaway" : "Featured event"}
              </div>

              {isGiveaway && <Sparkles className="size-6 text-amber-500/70" />}
            </div>

            <div className="relative z-10 mt-8">
              <p
                className={`mb-2 text-xs font-bold uppercase tracking-[0.18em] ${
                  isGiveaway
                    ? "text-amber-700 dark:text-amber-400"
                    : "text-primary"
                }`}
              >
                {isGiveaway ? "Your chance to win" : "You're invited"}
              </p>

              <h2 className="max-w-xl text-2xl font-extrabold tracking-tight sm:text-3xl">
                {title}
              </h2>
            </div>

            <div
              className={`absolute -bottom-16 -right-8 flex size-56 items-center justify-center rounded-full ${
                isGiveaway ? "bg-amber-500/10" : "bg-primary/10"
              }`}
            >
              {isGiveaway ? (
                <Gift className="size-24 text-amber-500/20" />
              ) : (
                <CalendarDays className="size-24 text-primary/20" />
              )}
            </div>
          </div>
        )}
      </div>

      <div className="space-y-6 p-5 sm:p-7">
        {description && (
          <div className="space-y-2">
            <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
              About this {isGiveaway ? "giveaway" : "event"}
            </p>

            <p className="whitespace-pre-line text-sm leading-7 text-muted-foreground">
              {description}
            </p>
          </div>
        )}

        {hasRegistrationDates && (
          <div className="rounded-2xl border bg-muted/30 p-4 sm:p-5">
            <div className="mb-4 flex items-center gap-2">
              <Clock className="size-4 text-primary" />
              <h3 className="text-sm font-bold">
                {isGiveaway ? "Entry period" : "Registration period"}
              </h3>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {registrationStartDate && (
                <DateItem
                  label="Registration opens"
                  value={registrationStartDate}
                />
              )}

              {registrationEndDate && (
                <DateItem
                  label="Registration closes"
                  value={registrationEndDate}
                />
              )}
            </div>
          </div>
        )}

        {!isGiveaway && hasEventDates && (
          <div className="rounded-2xl border border-primary/20 bg-primary/[0.03] p-4 sm:p-5">
            <div className="mb-4 flex items-center gap-2">
              <CalendarDays className="size-4 text-primary" />
              <h3 className="text-sm font-bold">Event schedule</h3>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {eventStartDate && (
                <DateItem label="Event starts" value={eventStartDate} />
              )}

              {eventEndDate && (
                <DateItem label="Event ends" value={eventEndDate} />
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
