import { CalendarDays, Gift } from "lucide-react";
import type { CampaignTypeDto } from "@/src/lib/types/dto/campaign";

type CampaignDisplayCardProps = {
  title: string;
  type: CampaignTypeDto;
  description?: string | null;
  coverImageUrl?: string | null;
  startsAt?: Date | string | null;
  endsAt?: Date | string | null;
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

export default function CampaignDisplayCard({
  title,
  type,
  description,
  coverImageUrl,
  startsAt,
  endsAt,
}: CampaignDisplayCardProps) {
  const startDate = formatDate(startsAt);
  const endDate = formatDate(endsAt);

  const isGiveaway = type === "GIVEAWAY";
  const CampaignIcon = isGiveaway ? Gift : CalendarDays;

  return (
    <section className="overflow-hidden rounded-2xl border bg-card shadow-sm">
      {coverImageUrl ? (
        <div className="relative aspect-[16/9] w-full overflow-hidden bg-muted">
          <img
            src={coverImageUrl}
            alt={title}
            className="h-full w-full object-cover"
          />
        </div>
      ) : (
        <div className="flex aspect-[16/9] w-full items-center justify-center bg-muted">
          <CampaignIcon className="size-14 text-muted-foreground/50" />
        </div>
      )}

      <div className="space-y-4 p-5 sm:p-6">
        <div className="flex items-center gap-2 text-sm font-medium text-primary">
          <CampaignIcon className="size-4" />
          <span>{isGiveaway ? "Giveaway campaign" : "Event campaign"}</span>
        </div>

        <div className="space-y-2">
          <h2 className="text-xl font-semibold tracking-tight sm:text-2xl">
            {title}
          </h2>

          {description && (
            <p className="whitespace-pre-line text-sm leading-6 text-muted-foreground">
              {description}
            </p>
          )}
        </div>

        {(startDate || endDate) && (
          <div className="flex flex-wrap gap-x-6 gap-y-3 border-t pt-4">
            {startDate && (
              <div className="flex items-start gap-2">
                <CalendarDays className="mt-0.5 size-4 text-muted-foreground" />
                <div>
                  <p className="text-xs text-muted-foreground">
                    Registration starts
                  </p>
                  <p className="text-sm font-medium">{startDate}</p>
                </div>
              </div>
            )}

            {endDate && (
              <div className="flex items-start gap-2">
                <CalendarDays className="mt-0.5 size-4 text-muted-foreground" />
                <div>
                  <p className="text-xs text-muted-foreground">
                    Registration ends
                  </p>
                  <p className="text-sm font-medium">{endDate}</p>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
