"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Loader2, ImagePlus, X } from "lucide-react";

import { SiteConfigurationDTO } from "@/src/lib/types/dto/site-configurations/site-configurations.dto";
import FileUpload from "@/src/components/shared/FileUpload";
import { saveSiteConfigurationAction } from "@/src/actions/admin/site-configurations/site-configuration";

import HeroSection, {
  type HeroSectionValues,
} from "@/src/components/admin/site-configurations/HeroSection";

type SelectedImage = {
  id: string;
  url: string;
  name: string;
};

type SiteConfigurationFormProps = {
  configuration: SiteConfigurationDTO;
};

export default function SiteConfigurationForm({
  configuration,
}: SiteConfigurationFormProps) {
  const router = useRouter();

  const [saving, setSaving] = useState(false);

  const [siteName, setSiteName] = useState(configuration.siteName);
  const [supportEmail, setSupportEmail] = useState(
    configuration.supportEmail ?? "",
  );
  const [supportPhone, setSupportPhone] = useState(
    configuration.supportPhone ?? "",
  );
  const [siteDescription, setSiteDescription] = useState(
    configuration.siteDescription ?? "",
  );

  const [socialTitle, setSocialTitle] = useState(
    configuration.socialTitle ?? "",
  );
  const [socialDescription, setSocialDescription] = useState(
    configuration.socialDescription ?? "",
  );
  const [twitterHandle, setTwitterHandle] = useState(
    configuration.twitterHandle ?? "",
  );
  const [twitterCard, setTwitterCard] = useState(configuration.twitterCard);

  const [seoTitle, setSeoTitle] = useState(configuration.seoTitle ?? "");
  const [seoDescription, setSeoDescription] = useState(
    configuration.seoDescription ?? "",
  );
  const [locale, setLocale] = useState(configuration.locale);

  const [logo, setLogo] = useState<SelectedImage | null>(
    configuration.siteLogoFileAsset?.url
      ? {
          id: configuration.siteLogoFileAsset.id,
          url: configuration.siteLogoFileAsset.url,
          name: configuration.siteLogoFileAsset.originalName,
        }
      : null,
  );

  const [darkBackgroundLogo, setDarkBackgroundLogo] =
    useState<SelectedImage | null>(
      configuration.siteLogoDarkBackgroundFileAsset?.url
        ? {
            id: configuration.siteLogoDarkBackgroundFileAsset.id,
            url: configuration.siteLogoDarkBackgroundFileAsset.url,
            name: configuration.siteLogoDarkBackgroundFileAsset.originalName,
          }
        : null,
    );

  const [ogImage, setOgImage] = useState<SelectedImage | null>(
    configuration.defaultOgImageFileAsset?.url
      ? {
          id: configuration.defaultOgImageFileAsset.id,
          url: configuration.defaultOgImageFileAsset.url,
          name: configuration.defaultOgImageFileAsset.originalName,
        }
      : null,
  );

  const [hero, setHero] = useState<HeroSectionValues>({
    heroEnabled: configuration.heroEnabled,
    heroEyebrow: configuration.heroEyebrow ?? "",
    heroTitle: configuration.heroTitle ?? "",
    heroDescription: configuration.heroDescription ?? "",

    heroDesktopImage: configuration.heroDesktopImageFileAsset?.url
      ? {
          id: configuration.heroDesktopImageFileAsset.id,
          url: configuration.heroDesktopImageFileAsset.url,
          name: configuration.heroDesktopImageFileAsset.originalName,
        }
      : null,

    heroMobileImage: configuration.heroMobileImageFileAsset?.url
      ? {
          id: configuration.heroMobileImageFileAsset.id,
          url: configuration.heroMobileImageFileAsset.url,
          name: configuration.heroMobileImageFileAsset.originalName,
        }
      : null,

    heroPrimaryButtonText: configuration.heroPrimaryButtonText ?? "",
    heroPrimaryButtonLink: configuration.heroPrimaryButtonLink ?? "",
    heroSecondaryButtonText: configuration.heroSecondaryButtonText ?? "",
    heroSecondaryButtonLink: configuration.heroSecondaryButtonLink ?? "",

    heroOverlayOpacity: configuration.heroOverlayOpacity,
    heroTextAlignment: configuration.heroTextAlignment,
  });

  function updateHero(values: Partial<HeroSectionValues>) {
    setHero((current) => ({
      ...current,
      ...values,
    }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!siteName.trim()) {
      toast.error("Enter your site name.");
      return;
    }

    setSaving(true);

    try {
      const result = await saveSiteConfigurationAction({
        siteName,
        supportEmail,
        supportPhone,
        siteDescription,

        siteLogoFileAssetId: logo?.id ?? null,
        siteLogoDarkBackgroundFileAssetId: darkBackgroundLogo?.id ?? null,

        socialTitle,
        socialDescription,

        twitterHandle,
        twitterCard: twitterCard as "summary" | "summary_large_image",

        seoTitle,
        seoDescription,
        locale,

        defaultOgImageFileAssetId: ogImage?.id ?? null,

        heroEnabled: hero.heroEnabled,
        heroEyebrow: hero.heroEyebrow,
        heroTitle: hero.heroTitle,
        heroDescription: hero.heroDescription,

        heroDesktopImageFileAssetId: hero.heroDesktopImage?.id ?? null,
        heroMobileImageFileAssetId: hero.heroMobileImage?.id ?? null,

        heroPrimaryButtonText: hero.heroPrimaryButtonText,
        heroPrimaryButtonLink: hero.heroPrimaryButtonLink,
        heroSecondaryButtonText: hero.heroSecondaryButtonText,
        heroSecondaryButtonLink: hero.heroSecondaryButtonLink,

        heroOverlayOpacity: hero.heroOverlayOpacity,
        heroTextAlignment: hero.heroTextAlignment,
      });

      if (!result.success) {
        toast.error(result.message);
        return;
      }

      toast.success(result.message);
      router.refresh();
    } catch {
      toast.error("Unable to save site configuration.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      <section className="space-y-5 rounded-xl border bg-white p-5">
        <div>
          <h2 className="text-lg font-semibold">General information</h2>
          <p className="text-sm text-muted-foreground">
            Configure your platform identity and contact details.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div className="space-y-2">
            <label htmlFor="siteName" className="text-sm font-medium">
              Site name *
            </label>
            <input
              id="siteName"
              required
              maxLength={100}
              value={siteName}
              onChange={(event) => setSiteName(event.target.value)}
              className="w-full rounded-md border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary"
              placeholder="Your platform name"
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="supportEmail" className="text-sm font-medium">
              Support email
            </label>
            <input
              id="supportEmail"
              type="email"
              value={supportEmail}
              onChange={(event) => setSupportEmail(event.target.value)}
              className="w-full rounded-md border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary"
              placeholder="support@example.com"
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="supportPhone" className="text-sm font-medium">
              Support phone
            </label>
            <input
              id="supportPhone"
              value={supportPhone}
              onChange={(event) => setSupportPhone(event.target.value)}
              className="w-full rounded-md border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary"
              placeholder="+1 234..."
            />
          </div>
        </div>

        <div className="space-y-2">
          <label htmlFor="siteDescription" className="text-sm font-medium">
            Site description
          </label>
          <textarea
            id="siteDescription"
            rows={3}
            maxLength={500}
            value={siteDescription}
            onChange={(event) => setSiteDescription(event.target.value)}
            className="w-full rounded-md border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary"
            placeholder="Briefly describe your platform..."
          />
        </div>
      </section>

      <section className="space-y-5 rounded-xl border bg-white p-5">
        <div>
          <h2 className="text-lg font-semibold">Brand assets</h2>
          <p className="text-sm text-muted-foreground">
            Upload separate logo variants for light and dark backgrounds, along
            with your default social sharing image.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <div className="space-y-3">
            <div>
              <h3 className="text-sm font-medium">Light background logo</h3>
              <p className="text-xs text-muted-foreground">
                Use a dark-coloured logo for ivory and other light backgrounds.
              </p>
            </div>

            {logo ? (
              <div className="relative flex min-h-32 items-center justify-center rounded-lg border bg-[#E8E3D7] p-4">
                <img
                  src={logo.url}
                  alt="Light background site logo"
                  className="max-h-28 max-w-full object-contain"
                />
                <button
                  type="button"
                  onClick={() => setLogo(null)}
                  className="absolute right-2 top-2 rounded-full border bg-white p-1.5"
                  aria-label="Remove light background logo"
                >
                  <X className="size-4" />
                </button>
              </div>
            ) : (
              <div className="flex min-h-32 items-center justify-center rounded-lg border border-dashed bg-muted/20">
                <div className="text-center text-muted-foreground">
                  <ImagePlus className="mx-auto mb-2 size-7" />
                  <p className="text-xs">No light background logo selected</p>
                </div>
              </div>
            )}

            <FileUpload
              endpoint="photoManager"
              multiple={false}
              maxFiles={1}
              label="Upload light background logo"
              description="JPEG, PNG or WebP. Maximum 4MB."
              onUploadComplete={(files) => {
                const file = files[0];
                if (file) {
                  setLogo({
                    id: file.id,
                    url: file.url,
                    name: file.name,
                  });
                }
              }}
            />
          </div>

          <div className="space-y-3">
            <div>
              <h3 className="text-sm font-medium">Dark background logo</h3>
              <p className="text-xs text-muted-foreground">
                Use an ivory or light-coloured logo for dark backgrounds, such
                as the homepage hero.
              </p>
            </div>

            {darkBackgroundLogo ? (
              <div className="relative flex min-h-32 items-center justify-center rounded-lg border border-[#3A3932] bg-[#25251F] p-4">
                <img
                  src={darkBackgroundLogo.url}
                  alt="Dark background site logo"
                  className="max-h-28 max-w-full object-contain"
                />
                <button
                  type="button"
                  onClick={() => setDarkBackgroundLogo(null)}
                  className="absolute right-2 top-2 rounded-full border bg-white p-1.5 text-[#25251F]"
                  aria-label="Remove dark background logo"
                >
                  <X className="size-4" />
                </button>
              </div>
            ) : (
              <div className="flex min-h-32 items-center justify-center rounded-lg border border-dashed border-[#3A3932] bg-[#25251F]">
                <div className="text-center text-[#E8E3D7]">
                  <ImagePlus className="mx-auto mb-2 size-7" />
                  <p className="text-xs">No dark background logo selected</p>
                </div>
              </div>
            )}

            <FileUpload
              endpoint="photoManager"
              multiple={false}
              maxFiles={1}
              label="Upload dark background logo"
              description="JPEG, PNG or WebP. Maximum 4MB."
              onUploadComplete={(files) => {
                const file = files[0];
                if (file) {
                  setDarkBackgroundLogo({
                    id: file.id,
                    url: file.url,
                    name: file.name,
                  });
                }
              }}
            />
          </div>

          <div className="space-y-3 md:col-span-2">
            <div>
              <h3 className="text-sm font-medium">Default Open Graph image</h3>
              <p className="text-xs text-muted-foreground">
                Used when a page does not have its own social sharing image.
              </p>
            </div>

            {ogImage ? (
              <div className="relative overflow-hidden rounded-lg border bg-muted/30">
                <img
                  src={ogImage.url}
                  alt="Default social sharing image"
                  className="aspect-video w-full object-cover"
                />
                <button
                  type="button"
                  onClick={() => setOgImage(null)}
                  className="absolute right-2 top-2 rounded-full border bg-white p-1.5"
                  aria-label="Remove selected Open Graph image"
                >
                  <X className="size-4" />
                </button>
              </div>
            ) : (
              <div className="flex aspect-video items-center justify-center rounded-lg border border-dashed bg-muted/20">
                <div className="text-center text-muted-foreground">
                  <ImagePlus className="mx-auto mb-2 size-7" />
                  <p className="text-xs">No social image selected</p>
                </div>
              </div>
            )}

            <FileUpload
              endpoint="photoManager"
              multiple={false}
              maxFiles={1}
              label="Upload social image"
              description="JPEG, PNG or WebP. Maximum 4MB."
              onUploadComplete={(files) => {
                const file = files[0];
                if (file) {
                  setOgImage({
                    id: file.id,
                    url: file.url,
                    name: file.name,
                  });
                }
              }}
            />
          </div>
        </div>
      </section>

      <HeroSection value={hero} onChange={updateHero} />

      <section className="space-y-5 rounded-xl border bg-white p-5">
        <div>
          <h2 className="text-lg font-semibold">Social sharing</h2>
          <p className="text-sm text-muted-foreground">
            Configure how your platform appears when shared on social media.
          </p>
        </div>

        <div className="space-y-2">
          <label htmlFor="socialTitle" className="text-sm font-medium">
            Social title
          </label>
          <input
            id="socialTitle"
            maxLength={200}
            value={socialTitle}
            onChange={(event) => setSocialTitle(event.target.value)}
            className="w-full rounded-md border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary"
            placeholder="Title displayed when your site is shared"
          />
        </div>

        <div className="space-y-2">
          <label htmlFor="socialDescription" className="text-sm font-medium">
            Social description
          </label>
          <textarea
            id="socialDescription"
            rows={3}
            maxLength={500}
            value={socialDescription}
            onChange={(event) => setSocialDescription(event.target.value)}
            className="w-full rounded-md border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary"
            placeholder="Description displayed in social previews"
          />
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div className="space-y-2">
            <label htmlFor="twitterHandle" className="text-sm font-medium">
              X / Twitter handle
            </label>
            <input
              id="twitterHandle"
              maxLength={50}
              value={twitterHandle}
              onChange={(event) => setTwitterHandle(event.target.value)}
              className="w-full rounded-md border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary"
              placeholder="@yourhandle"
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="twitterCard" className="text-sm font-medium">
              Twitter card type
            </label>
            <select
              id="twitterCard"
              value={twitterCard}
              onChange={(event) => setTwitterCard(event.target.value)}
              className="w-full rounded-md border bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary"
            >
              <option value="summary_large_image">Large image</option>
              <option value="summary">Summary</option>
            </select>
          </div>
        </div>
      </section>

      <section className="space-y-5 rounded-xl border bg-white p-5">
        <div>
          <h2 className="text-lg font-semibold">SEO settings</h2>
          <p className="text-sm text-muted-foreground">
            Set the default search engine title, description and locale.
          </p>
        </div>

        <div className="space-y-2">
          <label htmlFor="seoTitle" className="text-sm font-medium">
            SEO title
          </label>
          <input
            id="seoTitle"
            maxLength={200}
            value={seoTitle}
            onChange={(event) => setSeoTitle(event.target.value)}
            className="w-full rounded-md border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary"
            placeholder="Default page title"
          />
        </div>

        <div className="space-y-2">
          <label htmlFor="seoDescription" className="text-sm font-medium">
            SEO description
          </label>
          <textarea
            id="seoDescription"
            rows={3}
            maxLength={500}
            value={seoDescription}
            onChange={(event) => setSeoDescription(event.target.value)}
            className="w-full rounded-md border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary"
            placeholder="Default search engine description"
          />
        </div>

        <div className="space-y-2 sm:max-w-xs">
          <label htmlFor="locale" className="text-sm font-medium">
            Locale
          </label>
          <input
            id="locale"
            value={locale}
            onChange={(event) => setLocale(event.target.value)}
            className="w-full rounded-md border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary"
            placeholder="en_US"
          />
        </div>
      </section>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={saving}
          className="inline-flex min-w-40 items-center justify-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {saving && <Loader2 className="size-4 animate-spin" />}
          {saving ? "Saving..." : "Save configuration"}
        </button>
      </div>
    </form>
  );
}
