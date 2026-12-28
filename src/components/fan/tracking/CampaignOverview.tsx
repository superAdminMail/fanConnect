"use client";

import FanImagePreview from "./FanImagePreview";
import { formatDate } from "./tracking-shared";

type CampaignOverviewProps = {
  type: "GIVEAWAY" | "EVENT";
  title: string;
  description: string | null;
  submittedAt: string;
  updatedAt: string;
  coverImage: {
    url: string;
    name: string;
  } | null;
};

export default function CampaignOverview({
  type,
  title,
  description,
  submittedAt,
  updatedAt,
  coverImage,
}: CampaignOverviewProps) {
  const isGiveaway = type === "GIVEAWAY";

  return (
    <section className="grid gap-6 p-6 sm:grid-cols-[1fr_180px] sm:p-8">
      <div>
        <p className="text-xs font-bold uppercase tracking-widest text-gray-400">
          {isGiveaway ? "Giveaway" : "Event"}
        </p>

        <h2 className="mt-2 text-xl font-bold">{title}</h2>

        {description && (
          <p className="mt-2 text-sm leading-6 text-gray-500">{description}</p>
        )}

        <div className="mt-5 space-y-2 text-sm text-gray-500">
          <p>
            <span className="font-medium text-gray-700">Registered:</span>{" "}
            {formatDate(submittedAt)}
          </p>

          <p>
            <span className="font-medium text-gray-700">Last updated:</span>{" "}
            {formatDate(updatedAt)}
          </p>
        </div>
      </div>

      {coverImage && (
        <div className="sm:self-start">
          <FanImagePreview
            images={[
              {
                id: "campaign-cover",
                url: coverImage.url,
                name: "Campaign Cover",
              },
            ]}
          />
        </div>
      )}
    </section>
  );
}
