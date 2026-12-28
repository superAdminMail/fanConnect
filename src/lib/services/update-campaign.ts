import { CampaignType, Prisma } from "@/src/generated/prisma/client";
import { UserRole } from "@/src/generated/prisma/enums";
import { requireRole } from "@/src/lib/auth/require-role";
import type {
  UpdateCampaignInput,
  UploadedCampaignFile,
} from "../zodValidations/create-campaign";

type UpdateCampaignServiceInput = {
  campaignId: string;
  updatedById: string;
  data: UpdateCampaignInput;
};

async function createCampaignFileAsset(
  tx: Prisma.TransactionClient,
  file: UploadedCampaignFile,
  uploadedById: string,
) {
  const existingAsset = await tx.fileAsset.findUnique({
    where: { storageKey: file.key },
    select: {
      id: true,
      uploadedById: true,
      url: true,
      mimeType: true,
      size: true,
    },
  });

  if (existingAsset) {
    if (
      existingAsset.uploadedById !== uploadedById ||
      existingAsset.url !== file.url ||
      existingAsset.mimeType !== file.type ||
      existingAsset.size !== file.size
    ) {
      throw new Error("Invalid uploaded campaign image.");
    }

    return { id: existingAsset.id };
  }

  return tx.fileAsset.create({
    data: {
      fileName: file.key.split("/").pop() || file.name,
      originalName: file.name,
      mimeType: file.type,
      size: file.size,
      storageKey: file.key,
      url: file.url,
      provider: "uploadthing",
      uploadedById,
    },
    select: { id: true },
  });
}

export async function updateCampaign(
  tx: Prisma.TransactionClient,
  input: UpdateCampaignServiceInput,
) {
  const currentUser = await requireRole({ roles: [UserRole.ADMIN] });
  const { campaignId, updatedById, data } = input;

  if (updatedById !== currentUser.id) {
    throw new Error("CAMPAIGN_EDITOR_MISMATCH");
  }

  const existingCampaign = await tx.campaign.findUnique({
    where: { id: campaignId },
    select: {
      id: true,
      type: true,
      campaignEventDetails: {
        select: { id: true },
      },
    },
  });

  if (!existingCampaign) {
    throw new Error("CAMPAIGN_NOT_FOUND");
  }

  const campaignType = data.type ?? existingCampaign.type;

  if (campaignType !== existingCampaign.type) {
    throw new Error("CAMPAIGN_TYPE_CANNOT_BE_CHANGED");
  }

  const coverImage =
    data.coverImage === undefined
      ? undefined
      : data.coverImage === null
        ? null
        : await createCampaignFileAsset(tx, data.coverImage, updatedById);

  const ogImage =
    data.ogImage === undefined
      ? undefined
      : data.ogImage === null
        ? null
        : await createCampaignFileAsset(tx, data.ogImage, updatedById);

  const galleryAssets =
    data.galleryImages === undefined
      ? undefined
      : await Promise.all(
          data.galleryImages.map((image) =>
            createCampaignFileAsset(tx, image, updatedById),
          ),
        );

  const eventDetails =
    campaignType === CampaignType.EVENT ? data.eventDetails : undefined;

  const eventDetailsUpdate = eventDetails
    ? {
        ...(eventDetails.tourName !== undefined && {
          tourName: eventDetails.tourName,
        }),
        ...(eventDetails.venue !== undefined && {
          venue: eventDetails.venue,
        }),
        ...(eventDetails.city !== undefined && {
          city: eventDetails.city,
        }),
        ...(eventDetails.state !== undefined && {
          state: eventDetails.state,
        }),
        ...(eventDetails.country !== undefined && {
          country: eventDetails.country,
        }),
        ...(eventDetails.eventStartsAt !== undefined && {
          eventStartsAt: eventDetails.eventStartsAt,
        }),
        ...(eventDetails.eventEndsAt !== undefined && {
          eventEndsAt: eventDetails.eventEndsAt,
        }),
        ...(eventDetails.timezone !== undefined && {
          timezone: eventDetails.timezone,
        }),
        ...(eventDetails.supportEnabled !== undefined && {
          supportEnabled: eventDetails.supportEnabled,
        }),
        ...(eventDetails.supportDescription !== undefined && {
          supportDescription: eventDetails.supportDescription,
        }),
        ...(eventDetails.suggestedAmount !== undefined && {
          suggestedAmount: eventDetails.suggestedAmount,
        }),
        ...(eventDetails.supportCurrency !== undefined && {
          supportCurrency: eventDetails.supportCurrency,
        }),
      }
    : undefined;

  if (
    eventDetailsUpdate &&
    Object.keys(eventDetailsUpdate).length > 0 &&
    !existingCampaign.campaignEventDetails
  ) {
    throw new Error("EVENT_DETAILS_NOT_FOUND");
  }

  return tx.campaign.update({
    where: { id: campaignId },
    data: {
      ...(data.title !== undefined && { title: data.title }),
      ...(data.description !== undefined && {
        description: data.description,
      }),
      ...(data.startsAt !== undefined && { startsAt: data.startsAt }),
      ...(data.endsAt !== undefined && { endsAt: data.endsAt }),

      ...(coverImage !== undefined && {
        coverImageFileAssetId: coverImage?.id ?? null,
      }),

      ...(ogImage !== undefined && {
        ogImageFileAssetId: ogImage?.id ?? null,
      }),

      ...(data.seoTitle !== undefined && { seoTitle: data.seoTitle }),
      ...(data.seoDescription !== undefined && {
        seoDescription: data.seoDescription,
      }),
      ...(data.socialTitle !== undefined && {
        socialTitle: data.socialTitle,
      }),
      ...(data.socialDescription !== undefined && {
        socialDescription: data.socialDescription,
      }),

      ...(galleryAssets !== undefined && {
        images: {
          deleteMany: {},
          ...(galleryAssets.length > 0 && {
            create: galleryAssets.map((asset, index) => ({
              fileAssetId: asset.id,
              position: index,
            })),
          }),
        },
      }),

      ...(eventDetailsUpdate &&
        Object.keys(eventDetailsUpdate).length > 0 && {
          campaignEventDetails: {
            update: eventDetailsUpdate,
          },
        }),
    },
    select: {
      id: true,
      type: true,
      title: true,
      description: true,
      status: true,
      startsAt: true,
      endsAt: true,
      createdById: true,
      coverImageFileAssetId: true,
      ogImageFileAssetId: true,
      updatedAt: true,
    },
  });
}
