import { CalendarDays, Clock, Gift, Sparkles } from "lucide-react";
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

  return new Intl.DateTimeFormat("en-US", {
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
    <div className="flex min-w-0 items-start gap-3">
      <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-[#E8E3D7]">
        <CalendarDays className="size-4 text-[#706B60]" />
      </div>

      <div className="min-w-0">
        <p className="public-muted-secondary text-xs">{label}</p>
        <p className="public-text mt-0.5 break-words text-sm font-semibold">
          {value}
        </p>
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
    <section className="public-card w-full min-w-0 overflow-hidden shadow-sm">
      <div
        className={`relative overflow-hidden ${
          isGiveaway ? "bg-[#E8E3D7]" : "bg-[#DCD5C6]"
        }`}
      >
        {coverImageUrl ? (
          <div className="relative aspect-[16/10] w-full sm:aspect-[16/9]">
            <img
              src={coverImageUrl}
              alt={title}
              className="size-full object-cover"
            />

            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

            <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5 md:p-6">
              <div
                className={`mb-2 inline-flex max-w-full items-center gap-2 rounded-full px-3 py-1.5 text-[10px] font-semibold sm:mb-3 sm:text-xs ${
                  isGiveaway
                    ? "bg-[#E8E3D7] text-[#25251F]"
                    : "bg-[#1D2D50] text-white"
                }`}
              >
                {isGiveaway ? (
                  <Gift className="size-3.5 shrink-0" />
                ) : (
                  <CalendarDays className="size-3.5 shrink-0" />
                )}
                {isGiveaway ? "Exclusive giveaway" : "Featured event"}
              </div>

              <h2 className="max-w-xl break-words text-xl font-bold leading-tight tracking-tight text-white sm:text-2xl md:text-3xl">
                {title}
              </h2>
            </div>
          </div>
        ) : (
          <div className="relative flex min-h-52 flex-col justify-between overflow-hidden p-4 sm:min-h-60 sm:p-6 md:min-h-64 md:p-8">
            <div className="flex items-start justify-between gap-3">
              <div
                className={`inline-flex max-w-full items-center gap-2 rounded-full px-3 py-1.5 text-[10px] font-bold sm:text-xs ${
                  isGiveaway
                    ? "bg-[#E8E3D7] text-[#706B60]"
                    : "bg-[#1D2D50]/10 text-[#1D2D50]"
                }`}
              >
                {isGiveaway ? (
                  <Gift className="size-3.5 shrink-0" />
                ) : (
                  <CalendarDays className="size-3.5 shrink-0" />
                )}
                {isGiveaway ? "Exclusive giveaway" : "Featured event"}
              </div>

              {isGiveaway && (
                <Sparkles className="size-5 shrink-0 text-[#817968] sm:size-6" />
              )}
            </div>

            <div className="relative z-10 mt-8">
              <p
                className={`mb-2 text-[10px] font-bold uppercase tracking-[0.16em] sm:text-xs sm:tracking-[0.18em] ${
                  isGiveaway ? "text-[#706B60]" : "text-[#1D2D50]"
                }`}
              >
                {isGiveaway ? "Your chance to win" : "You're invited"}
              </p>

              <h2 className="public-heading max-w-xl break-words text-xl font-extrabold leading-tight tracking-tight sm:text-2xl md:text-3xl">
                {title}
              </h2>
            </div>

            <div
              className={`pointer-events-none absolute -bottom-16 -right-12 flex size-44 items-center justify-center rounded-full sm:size-52 ${
                isGiveaway ? "bg-[#C8C0B0]/30" : "bg-[#1D2D50]/5"
              }`}
            >
              {isGiveaway ? (
                <Gift className="size-20 text-[#817968]/30 sm:size-24" />
              ) : (
                <CalendarDays className="size-20 text-[#1D2D50]/10 sm:size-24" />
              )}
            </div>
          </div>
        )}
      </div>

      <div className="space-y-5 p-4 sm:space-y-6 sm:p-5 md:p-6">
        {description && (
          <div className="space-y-2">
            <p className="public-muted-secondary text-[10px] font-bold uppercase tracking-widest sm:text-xs">
              About this {isGiveaway ? "giveaway" : "event"}
            </p>

            <p className="public-description whitespace-pre-line break-words text-sm leading-6 sm:leading-7">
              {description}
            </p>
          </div>
        )}

        {hasRegistrationDates && (
          <div className="public-panel rounded-xl p-3.5 sm:p-5">
            <div className="mb-4 flex items-center gap-2">
              <Clock className="size-4 shrink-0 text-[#1D2D50]" />
              <h3 className="public-heading text-sm font-bold">
                {isGiveaway ? "Entry period" : "Registration period"}
              </h3>
            </div>

            <div className="grid grid-cols-1 gap-4 min-[420px]:grid-cols-2 sm:gap-5">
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
          <div className="rounded-xl border border-[#1D2D50]/15 bg-[#1D2D50]/[0.03] p-3.5 sm:p-5">
            <div className="mb-4 flex items-center gap-2">
              <CalendarDays className="size-4 shrink-0 text-[#1D2D50]" />
              <h3 className="public-heading text-sm font-bold">
                Event schedule
              </h3>
            </div>

            <div className="grid grid-cols-1 gap-4 min-[420px]:grid-cols-2 sm:gap-5">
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
