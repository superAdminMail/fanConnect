"use client";

import { useState } from "react";
import type { HeroSectionValues } from "./HeroSection";

type HeroPreviewProps = {
  value: HeroSectionValues;
};

type PreviewMode = "DESKTOP" | "MOBILE";

export default function HeroPreview({ value }: HeroPreviewProps) {
  const [mode, setMode] = useState<PreviewMode>("DESKTOP");

  const image =
    mode === "DESKTOP"
      ? (value.heroDesktopImage ?? value.heroMobileImage)
      : (value.heroMobileImage ?? value.heroDesktopImage);

  const alignment =
    value.heroTextAlignment === "CENTER"
      ? "items-center text-center"
      : value.heroTextAlignment === "RIGHT"
        ? "items-end text-right"
        : "items-start text-left";

  return (
    <section className="space-y-4 rounded-xl border bg-background p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-semibold">Live Preview</h3>
          <p className="text-sm text-muted-foreground">
            Preview your banner before saving.
          </p>
        </div>

        <div className="flex rounded-lg border bg-muted p-1">
          <button
            type="button"
            onClick={() => setMode("DESKTOP")}
            className={`rounded-md px-3 py-1.5 text-sm transition ${
              mode === "DESKTOP"
                ? "bg-background font-medium shadow-sm"
                : "text-muted-foreground"
            }`}
          >
            Desktop
          </button>

          <button
            type="button"
            onClick={() => setMode("MOBILE")}
            className={`rounded-md px-3 py-1.5 text-sm transition ${
              mode === "MOBILE"
                ? "bg-background font-medium shadow-sm"
                : "text-muted-foreground"
            }`}
          >
            Mobile
          </button>
        </div>
      </div>

      <div className="flex justify-center overflow-hidden rounded-lg bg-muted p-3">
        <div
          className={`relative isolate overflow-hidden rounded-lg bg-slate-900 text-white shadow-lg transition-all ${
            mode === "DESKTOP"
              ? "aspect-[16/7] w-full"
              : "aspect-[9/16] w-[260px] max-w-full"
          }`}
        >
          {image?.url ? (
            <div
              className="absolute inset-0 -z-20 bg-cover bg-center"
              style={{ backgroundImage: `url("${image.url}")` }}
            />
          ) : (
            <div className="absolute inset-0 -z-20 bg-gradient-to-br from-slate-700 to-slate-950" />
          )}

          <div
            className="absolute inset-0 -z-10 bg-black"
            style={{
              opacity: value.heroOverlayOpacity / 100,
            }}
          />

          <div
            className={`flex h-full flex-col justify-center gap-3 p-5 sm:p-8 ${alignment}`}
          >
            {value.heroEyebrow && (
              <span className="text-xs font-semibold uppercase tracking-[0.2em] text-white/80">
                {value.heroEyebrow}
              </span>
            )}

            <h2
              className={`max-w-full font-bold leading-tight ${
                mode === "DESKTOP"
                  ? "text-2xl sm:text-4xl lg:text-5xl"
                  : "text-2xl"
              }`}
            >
              {value.heroTitle || "Your hero title goes here"}
            </h2>

            <p
              className={`max-w-xl text-sm leading-relaxed text-white/85 ${
                mode === "MOBILE" ? "line-clamp-5" : "line-clamp-3 sm:text-base"
              }`}
            >
              {value.heroDescription ||
                "Your hero description will appear here when you add it."}
            </p>

            {(value.heroPrimaryButtonText || value.heroSecondaryButtonText) && (
              <div
                className={`flex flex-wrap gap-3 ${
                  value.heroTextAlignment === "CENTER"
                    ? "justify-center"
                    : value.heroTextAlignment === "RIGHT"
                      ? "justify-end"
                      : "justify-start"
                }`}
              >
                {value.heroPrimaryButtonText && (
                  <span className="rounded-md bg-white px-4 py-2 text-sm font-semibold text-slate-900">
                    {value.heroPrimaryButtonText}
                  </span>
                )}

                {value.heroSecondaryButtonText && (
                  <span className="rounded-md border border-white/80 px-4 py-2 text-sm font-semibold text-white">
                    {value.heroSecondaryButtonText}
                  </span>
                )}
              </div>
            )}
          </div>

          {!value.heroEnabled && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/60 p-4">
              <span className="rounded-md bg-background px-4 py-2 text-sm font-semibold text-foreground">
                Hero section is disabled
              </span>
            </div>
          )}
        </div>
      </div>

      <p className="text-xs text-muted-foreground">
        {mode === "DESKTOP"
          ? "Desktop banner preview. The mobile image is used as a fallback if no desktop image is selected."
          : "Mobile banner preview. The desktop image is used as a fallback if no mobile image is selected."}
      </p>
    </section>
  );
}
