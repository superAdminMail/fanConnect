import {
  CampaignStatus,
  CampaignType,
  Prisma,
} from "@/src/generated/prisma/client";
import { UserRole } from "@/src/generated/prisma/enums";
import { requireRole } from "@/src/lib/auth/require-role";
import type {
  CreateCampaignInput,
  UploadedCampaignFile,
} from "@/src/lib/zodValidations/create-campaign";

type CreateCampaignServiceInput = {
  createdById: string;
  data: CreateCampaignInput;
};

async function createCampaignFileAsset(
  tx: Prisma.TransactionClient,
  file: UploadedCampaignFile,
  uploadedById: string,
) {
  const existingAsset = await tx.fileAsset.findUnique({
    where: {
      storageKey: file.key,
    },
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
    select: {
      id: true,
    },
  });
}

export async function createCampaign(
  tx: Prisma.TransactionClient,
  input: CreateCampaignServiceInput,
) {
  const currentUser = await requireRole({ roles: [UserRole.ADMIN] });
  const { createdById, data } = input;

  if (createdById !== currentUser.id) {
    throw new Error("CAMPAIGN_CREATOR_MISMATCH");
  }

  const coverImage = data.coverImage
    ? await createCampaignFileAsset(tx, data.coverImage, createdById)
    : null;

  const ogImage = data.ogImage
    ? await createCampaignFileAsset(tx, data.ogImage, createdById)
    : null;

  const galleryAssets = await Promise.all(
    data.galleryImages.map((image) =>
      createCampaignFileAsset(tx, image, createdById),
    ),
  );

  const eventDetails =
    data.type === CampaignType.EVENT ? data.eventDetails : undefined;

  return tx.campaign.create({
    data: {
      type: data.type,
      title: data.title,
      description: data.description,
      status: CampaignStatus.DRAFT,
      startsAt: data.startsAt,
      endsAt: data.endsAt,
      createdById,
      coverImageFileAssetId: coverImage?.id ?? null,
      ogImageFileAssetId: ogImage?.id ?? null,
      seoTitle: data.seoTitle,
      seoDescription: data.seoDescription,
      socialTitle: data.socialTitle,
      socialDescription: data.socialDescription,
      images: {
        create: galleryAssets.map((asset, index) => ({
          fileAssetId: asset.id,
          position: index,
        })),
      },
      ...(eventDetails && {
        campaignEventDetails: {
          create: {
            tourName: eventDetails.tourName,
            venue: eventDetails.venue,
            city: eventDetails.city,
            state: eventDetails.state,
            country: eventDetails.country,
            eventStartsAt: eventDetails.eventStartsAt,
            eventEndsAt: eventDetails.eventEndsAt,
            timezone: eventDetails.timezone,
            supportEnabled: eventDetails.supportEnabled,
            supportDescription: eventDetails.supportDescription,
            suggestedAmount: eventDetails.suggestedAmount,
            supportCurrency: eventDetails.supportCurrency,
          },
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
      createdAt: true,
    },
  });
}
