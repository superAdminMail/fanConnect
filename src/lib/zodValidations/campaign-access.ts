import { z } from "zod";

export const createCampaignAccessSchema = z.object({
  campaignId: z.string().trim().min(1, "Campaign is required."),
  expiresAt: z.string().datetime().nullable().optional(),
  maxUses: z
    .number()
    .int()
    .positive("The usage limit must be a positive whole number.")
    .nullable()
    .optional(),
});

export type CreateCampaignAccessInput = z.infer<
  typeof createCampaignAccessSchema
>;
