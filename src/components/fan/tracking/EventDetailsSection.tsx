import { CalendarDays, MapPin } from "lucide-react";

import { formatDate } from "./tracking-shared";

export type EventDetails = {
  tourName: string | null;
  venue: string | null;
  city: string | null;
  state: string | null;
  country: string | null;
  startsAt: string | null;
  endsAt: string | null;
  timezone: string | null;
};

type EventDetailsSectionProps = {
  event: EventDetails;
  campaignTitle: string;
};

export default function EventDetailsSection({
  event,
  campaignTitle,
}: EventDetailsSectionProps) {
  const location = [event.venue, event.city, event.state, event.country].filter(
    Boolean,
  );

  return (
    <section className="public-card mt-6 rounded-2xl border border-[#DCD5C6] p-6 shadow-sm sm:p-8">
      <div className="flex items-center gap-3">
        <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-[#1D2D50] text-white">
          <CalendarDays className="size-5" />
        </div>

        <div>
          <h2 className="public-heading font-bold">Event details</h2>
          <p className="public-description mt-1 text-xs">
            Information about the event you registered for.
          </p>
        </div>
      </div>

      <div className="mt-7 space-y-6">
        <div>
          <p className="public-muted-secondary text-xs font-semibold uppercase tracking-wider">
            Tour or event name
          </p>
          <p className="public-heading mt-2 text-base font-bold">
            {event.tourName || campaignTitle}
          </p>
        </div>

        {location.length > 0 && (
          <div className="border-t border-[#DCD5C6] pt-5">
            <p className="public-muted-secondary flex items-center gap-2 text-xs font-semibold uppercase tracking-wider">
              <MapPin className="size-3.5" />
              Location
            </p>
            <p className="public-description mt-2 text-sm leading-6">
              {location.join(", ")}
            </p>
          </div>
        )}

        <div className="grid gap-3 border-t border-[#DCD5C6] pt-5 sm:grid-cols-2">
          <div className="rounded-xl border border-[#DCD5C6] bg-[#F5F2EB] p-5">
            <p className="public-muted-secondary text-xs font-semibold uppercase tracking-wider">
              Event starts
            </p>
            <p className="public-heading mt-2 text-base font-bold">
              {formatDate(event.startsAt)}
            </p>
          </div>

          <div className="rounded-xl border border-[#DCD5C6] bg-[#F5F2EB] p-5">
            <p className="public-muted-secondary text-xs font-semibold uppercase tracking-wider">
              Event ends
            </p>
            <p className="public-heading mt-2 text-base font-bold">
              {formatDate(event.endsAt)}
            </p>
          </div>
        </div>

        {event.timezone && (
          <p className="public-muted-secondary text-xs">
            Timezone: {event.timezone}
          </p>
        )}
      </div>
    </section>
  );
}
