"use server";

import { revalidatePath } from "next/cache";
import prisma from "@/src/lib/prisma";
import { updateCampaign } from "@/src/lib/services/update-campaign";
import {
  updateCampaignSchema,
  type UploadedCampaignFile,
} from "@/src/lib/zodValidations/create-campaign";
import type { CampaignEventDetailsDto } from "@/src/lib/types/dto/campaign-event";
import { getCurrentUser } from "@/src/lib/session/getCurrentUser";
import { UserRole } from "@/src/generated/prisma/enums";
import { userHasRole } from "@/src/lib/auth/user-role";
import type { UpdateCampaignActionState } from "@/src/lib/types/actions";

function getFormValue(formData: FormData, name: string): string | undefined {
  const value = formData.get(name);
  return typeof value === "string" ? value : undefined;
}

function parseJsonField<T>(
  formData: FormData,
  name: string,
): { success: true; value: T | undefined } | { success: false } {
  const value = formData.get(name);

  if (typeof value !== "string" || !value.trim()) {
    return { success: true, value: undefined };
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

export async function updateCampaignAction(
  campaignId: string,
  _previousState: UpdateCampaignActionState,
  formData: FormData,
): Promise<UpdateCampaignActionState> {
  let stage = "Initializing campaign update";
  let userId: string | null = null;

  try {
    stage = "Validating campaign ID";

    if (!campaignId.trim()) {
      return {
        status: "error",
        message: "Invalid campaign ID.",
      };
    }

    stage = "Retrieving current user";
    const currentUser = await getCurrentUser();

    if (!currentUser) {
      return {
        status: "error",
        message: "Your session has expired. Please sign in again.",
      };
    }

    userId = currentUser.id;

    stage = "Checking administrator permissions";

    if (!userHasRole(currentUser, [UserRole.ADMIN])) {
      return {
        status: "error",
        message: "You are not authorized to update campaigns.",
      };
    }

    stage = "Parsing uploaded campaign files";

    const coverImage = parseJsonField<UploadedCampaignFile | null>(
      formData,
      "coverImage",
    );

    const ogImage = parseJsonField<UploadedCampaignFile | null>(
      formData,
      "ogImage",
    );

    const galleryImages = parseJsonField<UploadedCampaignFile[]>(
      formData,
      "galleryImages",
    );

    const eventDetails = parseJsonField<CampaignEventDetailsDto>(
      formData,
      "eventDetails",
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

    stage = "Building campaign input";

    const input = {
      type: getFormValue(formData, "type") || undefined,
      title: getFormValue(formData, "title"),
      description: getFormValue(formData, "description"),
      startsAt: getFormValue(formData, "startsAt"),
      endsAt: getFormValue(formData, "endsAt"),
      eventDetails: eventDetails.value,

      ...(coverImage.value !== undefined && {
        coverImage: coverImage.value,
      }),

      ...(ogImage.value !== undefined && {
        ogImage: ogImage.value,
      }),

      ...(galleryImages.value !== undefined && {
        galleryImages: galleryImages.value,
      }),

      seoTitle: getFormValue(formData, "seoTitle"),
      seoDescription: getFormValue(formData, "seoDescription"),
      socialTitle: getFormValue(formData, "socialTitle"),
      socialDescription: getFormValue(formData, "socialDescription"),
    };

    stage = "Validating campaign input";

    const validation = updateCampaignSchema.safeParse(input);

    if (!validation.success) {
      console.error("[updateCampaignAction] Validation failed", {
        campaignId,
        userId,
        issues: validation.error.issues,
      });

      return {
        status: "error",
        message: "Please correct the highlighted fields.",
        fieldErrors: validation.error.flatten().fieldErrors,
      };
    }

    stage = "Updating campaign";

    const campaign = await prisma.$transaction(
      async (tx) =>
        updateCampaign(tx, {
          campaignId,
          updatedById: currentUser.id,
          data: validation.data,
        }),
      {
        maxWait: 10000,
        timeout: 20000,
      },
    );

    revalidatePath("/account/dashboard/admin/campaigns");
    revalidatePath(`/account/dashboard/admin/campaigns/${campaignId}`);
    revalidatePath(`/account/dashboard/admin/campaigns/${campaignId}/edit`);

    console.info("[updateCampaignAction] Campaign updated successfully", {
      campaignId: campaign.id,
      userId,
    });

    return {
      status: "success",
      message: "Campaign updated successfully.",
      campaignId: campaign.id,
    };
  } catch (error) {
    console.error("[updateCampaignAction] Campaign update failed", {
      stage,
      campaignId,
      userId,
      error,
      errorMessage:
        error instanceof Error ? error.message : "Unknown server error",
    });

    if (error instanceof Error && error.message === "CAMPAIGN_NOT_FOUND") {
      return {
        status: "error",
        message: "Campaign not found.",
      };
    }

    return {
      status: "error",
      message: "We could not update the campaign. Please try again.",
    };
  }
}
