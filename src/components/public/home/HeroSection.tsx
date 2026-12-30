import Link from "next/link";

import { PublicSiteConfigurationsDTO } from "@/src/lib/types/dto/site-configurations/site-configurations.dto";

type HeroSectionProps = {
  hero: PublicSiteConfigurationsDTO["hero"];
};

export default function HeroSection({ hero }: HeroSectionProps) {
  if (!hero.enabled) {
    return null;
  }

  const desktopImage = hero.desktopImage?.url ?? null;
  const mobileImage = hero.mobileImage?.url ?? desktopImage;
  const image = desktopImage ?? mobileImage;

  const alignment = {
    LEFT: "text-left items-start",
    CENTER: "text-center items-center",
    RIGHT: "text-right items-end",
  }[hero.textAlignment];

  const overlayOpacity = Math.min(100, Math.max(0, hero.overlayOpacity));

  const hasButtons = Boolean(
    (hero.primaryButtonText && hero.primaryButtonLink) ||
    (hero.secondaryButtonText && hero.secondaryButtonLink),
  );

  return (
    <section className="relative isolate grid min-h-[600px] w-full overflow-hidden bg-[#25251F] sm:min-h-[700px] lg:min-h-[800px]">
      {image ? (
        <picture className="col-start-1 row-start-1 block h-full w-full">
          {mobileImage && (
            <source media="(max-width: 767px)" srcSet={mobileImage} />
          )}

          <img
            src={image}
            alt=""
            fetchPriority="high"
            className="block h-full w-full object-cover"
          />
        </picture>
      ) : (
        <div className="col-start-1 row-start-1 min-h-[600px] sm:min-h-[700px] lg:min-h-[800px]" />
      )}

      <div
        className="col-start-1 row-start-1 z-10 bg-black"
        style={{ opacity: overlayOpacity / 100 }}
      />

      <div
        className={`col-start-1 row-start-1 z-20 flex w-full flex-col justify-center px-5 py-24 sm:px-8 sm:py-28 lg:px-12 lg:py-32 ${alignment}`}
      >
        <div className="mx-auto flex w-full max-w-7xl flex-col">
          <div className="flex max-w-3xl flex-col gap-5">
            {hero.eyebrow && (
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-white/85">
                {hero.eyebrow}
              </p>
            )}

            {hero.title && (
              <h1 className="text-4xl font-bold leading-tight tracking-tight text-white sm:text-5xl lg:text-7xl">
                {hero.title}
              </h1>
            )}

            {hero.description && (
              <p className="max-w-2xl text-base leading-relaxed text-white/90 sm:text-lg">
                {hero.description}
              </p>
            )}
          </div>
        </div>
      </div>

      {hasButtons && (
        <div className="absolute inset-x-0 bottom-[10%] z-30 flex flex-col items-center justify-center gap-3 px-5 sm:bottom-[12%] sm:flex-row sm:gap-4">
          {hero.primaryButtonText && hero.primaryButtonLink && (
            <Link
              href={hero.primaryButtonLink}
              className="inline-flex min-h-12 w-full max-w-[220px] items-center justify-center bg-[#E8E3D7] px-7 py-3 text-sm font-bold text-[#25251F] transition-colors hover:bg-[#DCD5C6]"
            >
              {hero.primaryButtonText}
            </Link>
          )}

          {hero.secondaryButtonText && hero.secondaryButtonLink && (
            <Link
              href={hero.secondaryButtonLink}
              className="inline-flex min-h-12 w-full max-w-[220px] items-center justify-center border border-white bg-transparent px-7 py-3 text-sm font-bold text-white transition-colors hover:bg-white hover:text-[#25251F]"
            >
              {hero.secondaryButtonText}
            </Link>
          )}
        </div>
      )}
    </section>
  );
}
