"use client";

import { ImagePlus, X } from "lucide-react";

import FileUpload from "@/src/components/shared/FileUpload";

import HeroPreview from "./HeroPreview";

export type SelectedHeroImage = {
  id: string;
  url: string;
  name: string;
};

export type HeroSectionValues = {
  heroEnabled: boolean;
  heroEyebrow: string;
  heroTitle: string;
  heroDescription: string;
  heroDesktopImage: SelectedHeroImage | null;
  heroMobileImage: SelectedHeroImage | null;
  heroPrimaryButtonText: string;
  heroPrimaryButtonLink: string;
  heroSecondaryButtonText: string;
  heroSecondaryButtonLink: string;
  heroOverlayOpacity: number;
  heroTextAlignment: "LEFT" | "CENTER" | "RIGHT";
};

type HeroSectionProps = {
  value: HeroSectionValues;
  onChange: (value: Partial<HeroSectionValues>) => void;
};

export default function HeroSection({ value, onChange }: HeroSectionProps) {
  function renderImageUpload(
    label: string,
    description: string,
    image: SelectedHeroImage | null,
    onImageChange: (image: SelectedHeroImage | null) => void,
    aspectRatio: string,
  ) {
    return (
      <div className="space-y-3">
        <div>
          <h3 className="text-sm font-medium">{label}</h3>
          <p className="text-xs text-muted-foreground">{description}</p>
        </div>

        {image ? (
          <div className="relative overflow-hidden rounded-lg border bg-muted/30">
            <img
              src={image.url}
              alt={label}
              className={`w-full ${aspectRatio} object-cover`}
            />
            <button
              type="button"
              onClick={() => onImageChange(null)}
              className="absolute right-2 top-2 rounded-full border bg-white p-1.5"
              aria-label={`Remove ${label}`}
            >
              <X className="size-4" />
            </button>
          </div>
        ) : (
          <div
            className={`flex ${aspectRatio} items-center justify-center rounded-lg border border-dashed bg-muted/20`}
          >
            <div className="text-center text-muted-foreground">
              <ImagePlus className="mx-auto mb-2 size-7" />
              <p className="text-xs">No image selected</p>
            </div>
          </div>
        )}

        <FileUpload
          endpoint="photoManager"
          multiple={false}
          maxFiles={1}
          label={`Upload ${label.toLowerCase()}`}
          description="JPEG, PNG or WebP. Maximum 4MB."
          onUploadComplete={(files) => {
            const file = files[0];

            if (file) {
              onImageChange({
                id: file.id,
                url: file.url,
                name: file.name,
              });
            }
          }}
        />
      </div>
    );
  }

  return (
    <section className="space-y-5 rounded-xl border bg-white p-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold">Homepage hero</h2>
          <p className="text-sm text-muted-foreground">
            Configure the main banner displayed on your homepage.
          </p>
        </div>

        <label className="inline-flex shrink-0 items-center gap-2 text-sm font-medium">
          <input
            type="checkbox"
            checked={value.heroEnabled}
            onChange={(event) =>
              onChange({ heroEnabled: event.target.checked })
            }
            className="size-4 rounded border-gray-300"
          />
          Enabled
        </label>
      </div>

      <fieldset
        disabled={!value.heroEnabled}
        className="space-y-6 disabled:opacity-60"
      >
        <div className="grid gap-5">
          <div className="space-y-2">
            <label htmlFor="heroEyebrow" className="text-sm font-medium">
              Eyebrow text
            </label>
            <input
              id="heroEyebrow"
              maxLength={100}
              value={value.heroEyebrow}
              onChange={(event) =>
                onChange({ heroEyebrow: event.target.value })
              }
              className="w-full rounded-md border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary"
              placeholder="A short introductory line"
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="heroTitle" className="text-sm font-medium">
              Hero title
            </label>
            <input
              id="heroTitle"
              maxLength={200}
              value={value.heroTitle}
              onChange={(event) => onChange({ heroTitle: event.target.value })}
              className="w-full rounded-md border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary"
              placeholder="Your main homepage headline"
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="heroDescription" className="text-sm font-medium">
              Hero description
            </label>
            <textarea
              id="heroDescription"
              rows={3}
              maxLength={500}
              value={value.heroDescription}
              onChange={(event) =>
                onChange({ heroDescription: event.target.value })
              }
              className="w-full rounded-md border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary"
              placeholder="Describe what visitors can expect..."
            />
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <h3 className="text-sm font-semibold">Background images</h3>
            <p className="text-xs text-muted-foreground">
              Use separate images to control how the hero looks on desktop and
              mobile screens.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            {renderImageUpload(
              "Desktop hero image",
              "Recommended: wide landscape image, approximately 1920 × 800px.",
              value.heroDesktopImage,
              (image) => onChange({ heroDesktopImage: image }),
              "aspect-video",
            )}

            {renderImageUpload(
              "Mobile hero image",
              "Recommended: portrait image, approximately 900 × 1200px.",
              value.heroMobileImage,
              (image) => onChange({ heroMobileImage: image }),
              "aspect-[4/5]",
            )}
          </div>
        </div>

        <HeroPreview value={value} />

        <div className="space-y-4">
          <div>
            <h3 className="text-sm font-semibold">Primary button</h3>
            <p className="text-xs text-muted-foreground">
              The main call-to-action displayed on the hero.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div className="space-y-2">
              <label
                htmlFor="heroPrimaryButtonText"
                className="text-sm font-medium"
              >
                Button text
              </label>
              <input
                id="heroPrimaryButtonText"
                maxLength={50}
                value={value.heroPrimaryButtonText}
                onChange={(event) =>
                  onChange({ heroPrimaryButtonText: event.target.value })
                }
                className="w-full rounded-md border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary"
                placeholder="Explore giveaways"
              />
            </div>

            <div className="space-y-2">
              <label
                htmlFor="heroPrimaryButtonLink"
                className="text-sm font-medium"
              >
                Button link
              </label>
              <input
                id="heroPrimaryButtonLink"
                maxLength={500}
                value={value.heroPrimaryButtonLink}
                onChange={(event) =>
                  onChange({ heroPrimaryButtonLink: event.target.value })
                }
                className="w-full rounded-md border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary"
                placeholder="/giveaways"
              />
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <h3 className="text-sm font-semibold">Secondary button</h3>
            <p className="text-xs text-muted-foreground">
              An optional secondary call-to-action.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div className="space-y-2">
              <label
                htmlFor="heroSecondaryButtonText"
                className="text-sm font-medium"
              >
                Button text
              </label>
              <input
                id="heroSecondaryButtonText"
                maxLength={50}
                value={value.heroSecondaryButtonText}
                onChange={(event) =>
                  onChange({ heroSecondaryButtonText: event.target.value })
                }
                className="w-full rounded-md border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary"
                placeholder="Learn more"
              />
            </div>

            <div className="space-y-2">
              <label
                htmlFor="heroSecondaryButtonLink"
                className="text-sm font-medium"
              >
                Button link
              </label>
              <input
                id="heroSecondaryButtonLink"
                maxLength={500}
                value={value.heroSecondaryButtonLink}
                onChange={(event) =>
                  onChange({ heroSecondaryButtonLink: event.target.value })
                }
                className="w-full rounded-md border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary"
                placeholder="/about"
              />
            </div>
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div className="space-y-2">
            <label
              htmlFor="heroOverlayOpacity"
              className="flex items-center justify-between text-sm font-medium"
            >
              <span>Image overlay opacity</span>
              <span>{value.heroOverlayOpacity}%</span>
            </label>
            <input
              id="heroOverlayOpacity"
              type="range"
              min={0}
              max={100}
              step={1}
              value={value.heroOverlayOpacity}
              onChange={(event) =>
                onChange({
                  heroOverlayOpacity: Number(event.target.value),
                })
              }
              className="w-full accent-primary"
            />
            <p className="text-xs text-muted-foreground">
              Controls how dark the overlay appears over the background image.
            </p>
          </div>

          <div className="space-y-2">
            <label htmlFor="heroTextAlignment" className="text-sm font-medium">
              Text alignment
            </label>
            <select
              id="heroTextAlignment"
              value={value.heroTextAlignment}
              onChange={(event) =>
                onChange({
                  heroTextAlignment: event.target.value as
                    | "LEFT"
                    | "CENTER"
                    | "RIGHT",
                })
              }
              className="w-full rounded-md border bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary"
            >
              <option value="LEFT">Left</option>
              <option value="CENTER">Center</option>
              <option value="RIGHT">Right</option>
            </select>
          </div>
        </div>
      </fieldset>
    </section>
  );
}
