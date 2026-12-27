import { z } from "zod";

export const fanReferenceSchema = z.object({
  referenceCode: z
    .string()
    .trim()
    .min(1, "Enter your reference number.")
    .max(50, "Invalid reference number.")
    .transform((value) => value.toUpperCase()),
});

export type FanReferenceInput = z.infer<typeof fanReferenceSchema>;
