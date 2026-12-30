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
    <section className="grid gap-6 border-b border-[#DCD5C6] p-6 sm:grid-cols-[1fr_180px] sm:p-8">
      <div>
        <p className="public-muted-secondary text-xs font-bold uppercase tracking-widest">
          {isGiveaway ? "Giveaway" : "Event"}
        </p>

        <h2 className="public-heading mt-2 text-xl font-bold">{title}</h2>

        {description && (
          <p className="public-description mt-2 text-sm leading-6">
            {description}
          </p>
        )}

        <div className="public-muted mt-5 space-y-2 text-sm">
          <p>
            <span className="font-semibold text-[#25251F]">Registered:</span>{" "}
            {formatDate(submittedAt)}
          </p>

          <p>
            <span className="font-semibold text-[#25251F]">Last updated:</span>{" "}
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
