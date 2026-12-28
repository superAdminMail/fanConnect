"use server";

import prisma from "@/src/lib/prisma";
import { createCampaign } from "@/src/lib/services/create-campaign";
import { createCampaignAccessWithTransaction } from "@/src/lib/services/generate-campaign-access";
import {
  createCampaignSchema,
  type UploadedCampaignFile,
} from "@/src/lib/zodValidations/create-campaign";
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
  let stage = "Initializing campaign creation";
  let userId: string | null = null;

  try {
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
        message: "You are not authorized to create campaigns.",
      };
    }

    stage = "Parsing uploaded campaign files";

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
      console.error("[createCampaignAction] Invalid JSON form fields", {
        userId,
        coverImage: coverImage.success,
        ogImage: ogImage.success,
        galleryImages: galleryImages.success,
        eventDetails: eventDetails.success,
      });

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
      coverImage: coverImage.value,
      ogImage: ogImage.value,
      galleryImages: galleryImages.value,
      seoTitle: getFormValue(formData, "seoTitle"),
      seoDescription: getFormValue(formData, "seoDescription"),
      socialTitle: getFormValue(formData, "socialTitle"),
      socialDescription: getFormValue(formData, "socialDescription"),
    };

    stage = "Validating campaign input";

    const validation = createCampaignSchema.safeParse(input);

    if (!validation.success) {
      console.error("[createCampaignAction] Campaign validation failed", {
        userId,
        issues: validation.error.issues,
      });

      return {
        status: "error",
        message: "Please correct the highlighted fields.",
        fieldErrors: validation.error.flatten().fieldErrors,
      };
    }

    stage = "Creating campaign and access credentials";

    const result = await prisma.$transaction(
      async (tx) => {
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
      },
      {
        maxWait: 10000,
        timeout: 20000,
      },
    );

    console.info("[createCampaignAction] Campaign created successfully", {
      userId,
      campaignId: result.campaign.id,
    });

    return {
      status: "success",
      message: "Campaign created successfully.",
      campaignId: result.campaign.id,
    };
  } catch (error) {
    console.error("[createCampaignAction] Campaign creation failed", {
      stage,
      userId,
      error,
      errorMessage:
        error instanceof Error ? error.message : "Unknown server error",
      stack: error instanceof Error ? error.stack : undefined,
    });

    return {
      status: "error",
      message: "We could not create the campaign. Please try again.",
    };
  }
}
