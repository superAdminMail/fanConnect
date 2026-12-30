import { z } from "zod";

const optionalText = (maxLength: number) =>
  z.preprocess(
    (value) =>
      typeof value === "string" && value.trim() === "" ? null : value,
    z.string().trim().max(maxLength).nullable().optional(),
  );

const optionalEmail = z.preprocess(
  (value) => (typeof value === "string" && value.trim() === "" ? null : value),
  z
    .string()
    .trim()
    .email("Enter a valid support email address.")
    .nullable()
    .optional(),
);

const optionalFileAssetId = z.preprocess(
  (value) => (typeof value === "string" && value.trim() === "" ? null : value),
  z.string().trim().min(1).nullable().optional(),
);

export const siteConfigurationSchema = z.object({
  siteName: z
    .string()
    .trim()
    .min(2, "Site name must contain at least 2 characters.")
    .max(100, "Site name cannot exceed 100 characters."),

  supportEmail: optionalEmail,
  supportPhone: optionalText(30),
  siteDescription: optionalText(500),

  siteLogoFileAssetId: optionalFileAssetId,
  siteLogoDarkBackgroundFileAssetId: optionalFileAssetId,

  heroEnabled: z.boolean().default(true),

  heroEyebrow: optionalText(100),
  heroTitle: optionalText(200),
  heroDescription: optionalText(500),

  heroDesktopImageFileAssetId: optionalFileAssetId,
  heroMobileImageFileAssetId: optionalFileAssetId,

  heroPrimaryButtonText: optionalText(50),
  heroPrimaryButtonLink: optionalText(500),

  heroSecondaryButtonText: optionalText(50),
  heroSecondaryButtonLink: optionalText(500),

  heroOverlayOpacity: z
    .number()
    .int()
    .min(0, "Overlay opacity cannot be below 0.")
    .max(100, "Overlay opacity cannot exceed 100.")
    .default(45),

  heroTextAlignment: z.enum(["LEFT", "CENTER", "RIGHT"]).default("LEFT"),

  socialTitle: optionalText(200),
  socialDescription: optionalText(500),
  twitterHandle: optionalText(50),

  twitterCard: z
    .enum(["summary", "summary_large_image"])
    .default("summary_large_image"),

  seoTitle: optionalText(200),
  seoDescription: optionalText(500),

  locale: z
    .string()
    .trim()
    .min(2, "Enter a valid locale.")
    .max(20)
    .default("en_US"),

  defaultOgImageFileAssetId: optionalFileAssetId,
});

export type SiteConfigurationInput = z.infer<typeof siteConfigurationSchema>;
