import { z } from "zod";

import { CAMPAIGN_TYPES } from "@/src/lib/types/dto/campaign";

const optionalText = (maxLength: number) =>
  z
    .string()
    .trim()
    .max(maxLength, `Must not exceed ${maxLength} characters.`)
    .optional()
    .or(z.literal(""))
    .transform((value) => value || null);

const optionalDate = z.preprocess((value) => {
  if (value === "" || value === undefined || value === null) {
    return null;
  }

  return value;
}, z.coerce.date().nullable());

const eventDetailsInput = z.preprocess(
  (value) => {
    if (value === "" || value === undefined || value === null) {
      return undefined;
    }

    if (typeof value === "string") {
      try {
        return JSON.parse(value);
      } catch {
        return value;
      }
    }

    return value;
  },
  z
    .object({
      tourName: optionalText(150),
      venue: optionalText(200),
      city: optionalText(100),
      state: optionalText(100),
      country: optionalText(100),

      eventStartsAt: optionalDate,
      eventEndsAt: optionalDate,

      timezone: z
        .string()
        .trim()
        .max(100, "Timezone is too long.")
        .default("Africa/Lagos"),

      supportEnabled: z.preprocess(
        (value) => value === true || value === "true",
        z.boolean(),
      ),

      supportDescription: optionalText(2000),

      suggestedAmount: z.preprocess((value) => {
        if (value === "" || value === undefined || value === null) {
          return null;
        }

        return value;
      }, z.coerce.number().positive().finite().nullable()),

      supportCurrency: z
        .string()
        .trim()
        .length(3, "Currency must be a three-letter currency code.")
        .toUpperCase()
        .default("NGN"),
    })
    .superRefine((data, context) => {
      if (
        data.eventStartsAt &&
        data.eventEndsAt &&
        data.eventEndsAt <= data.eventStartsAt
      ) {
        context.addIssue({
          code: "custom",
          message: "Event end date must be later than event start date.",
          path: ["eventEndsAt"],
        });
      }
    })
    .optional(),
);

export const uploadedCampaignFileSchema = z.object({
  key: z.string().trim().min(1).max(500),
  url: z.string().url(),
  name: z.string().trim().min(1).max(255),
  size: z
    .number()
    .int()
    .positive()
    .max(4 * 1024 * 1024),
  type: z.string().startsWith("image/"),
});

const campaignFields = {
  type: z
    .enum([CAMPAIGN_TYPES.GIVEAWAY, CAMPAIGN_TYPES.EVENT])
    .default(CAMPAIGN_TYPES.GIVEAWAY),

  title: z
    .string()
    .trim()
    .min(3, "Campaign title must be at least 3 characters.")
    .max(150, "Campaign title is too long."),

  description: optionalText(5000),

  startsAt: optionalDate,
  endsAt: optionalDate,

  eventDetails: eventDetailsInput,

  coverImage: uploadedCampaignFileSchema.nullable().optional(),
  ogImage: uploadedCampaignFileSchema.nullable().optional(),

  seoTitle: optionalText(70),
  seoDescription: optionalText(300),
  socialTitle: optionalText(100),
  socialDescription: optionalText(300),
};

const campaignValidationSchema = z.object({
  ...campaignFields,
  galleryImages: z.array(uploadedCampaignFileSchema).max(10).optional(),
});

type CampaignValidationInput = z.infer<typeof campaignValidationSchema>;

const validateCampaign = (
  data: CampaignValidationInput,
  context: z.RefinementCtx,
) => {
  if (data.startsAt && data.endsAt && data.endsAt <= data.startsAt) {
    context.addIssue({
      code: "custom",
      message: "End date must be later than start date.",
      path: ["endsAt"],
    });
  }

  if (data.type === CAMPAIGN_TYPES.EVENT && !data.eventDetails) {
    context.addIssue({
      code: "custom",
      message: "Event details are required for event campaigns.",
      path: ["eventDetails"],
    });
  }

  const keys = [
    ...(data.coverImage ? [data.coverImage.key] : []),
    ...(data.ogImage ? [data.ogImage.key] : []),
    ...(data.galleryImages ?? []).map((image) => image.key),
  ];

  if (new Set(keys).size !== keys.length) {
    context.addIssue({
      code: "custom",
      message: "The same uploaded image cannot be selected more than once.",
      path: ["galleryImages"],
    });
  }
};

export const createCampaignSchema = z
  .object({
    ...campaignFields,
    galleryImages: z
      .array(uploadedCampaignFileSchema)
      .max(10, "You can upload a maximum of 10 gallery images.")
      .default([]),
  })
  .superRefine(validateCampaign);

const updateEventDetailsInput = z.preprocess(
  (value) => {
    if (value === "" || value === undefined || value === null) {
      return undefined;
    }

    if (typeof value === "string") {
      try {
        return JSON.parse(value);
      } catch {
        return value;
      }
    }

    return value;
  },
  z
    .object({
      tourName: optionalText(150).optional(),
      venue: optionalText(200).optional(),
      city: optionalText(100).optional(),
      state: optionalText(100).optional(),
      country: optionalText(100).optional(),

      eventStartsAt: optionalDate.optional(),
      eventEndsAt: optionalDate.optional(),

      timezone: z.string().trim().max(100, "Timezone is too long.").optional(),

      supportEnabled: z.boolean().optional(),

      supportDescription: optionalText(2000).optional(),

      suggestedAmount: z.preprocess((value) => {
        if (value === "" || value === undefined || value === null) {
          return null;
        }

        return Number(value);
      }, z.number().positive().finite().nullable().optional()),

      supportCurrency: z
        .string()
        .trim()
        .length(3, "Currency must be a three-letter currency code.")
        .toUpperCase()
        .optional(),
    })
    .superRefine((data, context) => {
      if (
        data.eventStartsAt &&
        data.eventEndsAt &&
        data.eventEndsAt <= data.eventStartsAt
      ) {
        context.addIssue({
          code: "custom",
          message: "Event end date must be later than event start date.",
          path: ["eventEndsAt"],
        });
      }
    })
    .optional(),
);

export const updateCampaignSchema = z.object({
  type: z.enum([CAMPAIGN_TYPES.GIVEAWAY, CAMPAIGN_TYPES.EVENT]).optional(),

  title: z
    .string()
    .trim()
    .min(3, "Campaign title must be at least 3 characters.")
    .max(150, "Campaign title is too long.")
    .optional(),

  description: optionalText(5000).optional(),

  startsAt: optionalDate.optional(),
  endsAt: optionalDate.optional(),

  eventDetails: updateEventDetailsInput,

  coverImage: uploadedCampaignFileSchema.nullable().optional(),
  ogImage: uploadedCampaignFileSchema.nullable().optional(),

  galleryImages: z
    .array(uploadedCampaignFileSchema)
    .max(10, "You can upload a maximum of 10 gallery images.")
    .optional(),

  seoTitle: optionalText(70).optional(),
  seoDescription: optionalText(300).optional(),
  socialTitle: optionalText(100).optional(),
  socialDescription: optionalText(300).optional(),
});

export type CreateCampaignInput = z.infer<typeof createCampaignSchema>;
export type UpdateCampaignInput = z.infer<typeof updateCampaignSchema>;
export type UploadedCampaignFile = z.infer<typeof uploadedCampaignFileSchema>;
