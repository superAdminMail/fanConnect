"use server";

import prisma from "@/src/lib/prisma";
import { createCampaign } from "@/src/lib/services/campaign";
import { createCampaignAccessWithTransaction } from "@/src/lib/services/generate-campaign-access";
import {
  createCampaignSchema,
  type UploadedCampaignFile,
} from "@/src/lib/zodValidations/campaign";
import type { CampaignEventDetailsDto } from "@/src/lib/types/dto/campaign-event";
import { getCurrentUser } from "@/src/lib/session/getCurrentUser";
import { UserRole } from "@/src/generated/prisma/enums";
import { userHasRole } from "@/src/lib/auth/user-role";
import type { CreateCampaignActionState } from "@/src/lib/types/actions";

function getFormValue(formData: FormData, name: string): string {
  const value = formData.get(name);
  return typeof value === "string" ? value : "";
}

function parseJsonField<T>(
  formData: FormData,
  name: string,
  fallback: T,
): { success: true; value: T } | { success: false } {
  const value = formData.get(name);

  if (typeof value !== "string" || !value.trim()) {
    return { success: true, value: fallback };
  }

  try {
    return {
      success: true,
      value: JSON.parse(value) as T,
    };
  } catch {
    return { success: false };
  }
}

export async function createCampaignAction(
  _previousState: CreateCampaignActionState,
  formData: FormData,
): Promise<CreateCampaignActionState> {
  try {
    const currentUser = await getCurrentUser();

    if (!currentUser) {
      return {
        status: "error",
        message: "Your session has expired. Please sign in again.",
      };
    }

    if (!userHasRole(currentUser, [UserRole.ADMIN])) {
      return {
        status: "error",
        message: "You are not authorized to create campaigns.",
      };
    }

    const coverImage = parseJsonField<UploadedCampaignFile | null>(
      formData,
      "coverImage",
      null,
    );

    const ogImage = parseJsonField<UploadedCampaignFile | null>(
      formData,
      "ogImage",
      null,
    );

    const galleryImages = parseJsonField<UploadedCampaignFile[]>(
      formData,
      "galleryImages",
      [],
    );

    const eventDetails = parseJsonField<CampaignEventDetailsDto | undefined>(
      formData,
      "eventDetails",
      undefined,
    );

    if (
      !coverImage.success ||
      !ogImage.success ||
      !galleryImages.success ||
      !eventDetails.success
    ) {
      return {
        status: "error",
        message: "One or more submitted fields contain invalid data.",
        fieldErrors: {
          ...(!coverImage.success
            ? { coverImage: ["Invalid cover image data."] }
            : {}),
          ...(!ogImage.success
            ? { ogImage: ["Invalid social sharing image data."] }
            : {}),
          ...(!galleryImages.success
            ? { galleryImages: ["Invalid gallery image data."] }
            : {}),
          ...(!eventDetails.success
            ? { eventDetails: ["Invalid event details data."] }
            : {}),
        },
      };
    }

    const input = {
      type: getFormValue(formData, "type") || undefined,
      title: getFormValue(formData, "title"),
      description: getFormValue(formData, "description"),
      startsAt: getFormValue(formData, "startsAt"),
      endsAt: getFormValue(formData, "endsAt"),
      eventDetails: eventDetails.value,
      coverImage: coverImage.value,
      ogImage: ogImage.value,
      galleryImages: galleryImages.value,
      seoTitle: getFormValue(formData, "seoTitle"),
      seoDescription: getFormValue(formData, "seoDescription"),
      socialTitle: getFormValue(formData, "socialTitle"),
      socialDescription: getFormValue(formData, "socialDescription"),
    };

    const validation = createCampaignSchema.safeParse(input);

    if (!validation.success) {
      return {
        status: "error",
        message: "Please correct the highlighted fields.",
        fieldErrors: validation.error.flatten().fieldErrors,
      };
    }

    const result = await prisma.$transaction(async (tx) => {
      const campaign = await createCampaign(tx, {
        createdById: currentUser.id,
        data: validation.data,
      });

      const access = await createCampaignAccessWithTransaction(tx, {
        campaignId: campaign.id,
      });

      return {
        campaign,
        access,
      };
    });

    return {
      status: "success",
      message: "Campaign created successfully.",
      campaignId: result.campaign.id,
    };
  } catch {
    return {
      status: "error",
      message: "We could not create the campaign. Please try again.",
    };
  }
}
