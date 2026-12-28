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
            {event.tourName || campaignTitle}
          </p>
        </div>

        {location.length > 0 && (
          <div>
            <p className="flex items-center gap-2 text-xs font-medium text-gray-400">
              <MapPin className="size-3.5" />
              Location
            </p>
            <p className="mt-1 text-sm text-gray-700">{location.join(", ")}</p>
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <p className="text-xs font-medium text-gray-400">Event starts</p>
            <p className="mt-1 text-sm font-medium">
              {formatDate(event.startsAt)}
            </p>
          </div>

          <div>
            <p className="text-xs font-medium text-gray-400">Event ends</p>
            <p className="mt-1 text-sm font-medium">
              {formatDate(event.endsAt)}
            </p>
          </div>
        </div>

        {event.timezone && (
          <p className="text-xs text-gray-400">Timezone: {event.timezone}</p>
        )}
      </div>
    </section>
  );
}
