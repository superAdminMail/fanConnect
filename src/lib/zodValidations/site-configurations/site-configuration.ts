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
