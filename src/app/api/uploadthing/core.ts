import { UserRole } from "@/src/generated/prisma/enums";
import { getCurrentUser } from "@/src/lib/session/getCurrentUser";
import { getCurrentUserWithRole } from "@/src/lib/auth/user-role";
import { createUploadthing, type FileRouter } from "uploadthing/next";
import { UploadThingError } from "uploadthing/server";
import prisma from "@/src/lib/prisma";

const f = createUploadthing();

const MAX_RECEIPT_SIZE = 4 * 1024 * 1024;

const ALLOWED_RECEIPT_TYPES = ["image/jpeg", "image/png", "application/pdf"];

const handleAuth = async (roles?: readonly UserRole[]) => {
  const user = roles
    ? await getCurrentUserWithRole(roles)
    : await getCurrentUser();

  if (!user) throw new UploadThingError("Unauthorized access");

  return { user };
};

export const ourFileRouter = {
  profileAvatar: f({
    image: {
      maxFileSize: "4MB",
      maxFileCount: 1,
    },
  })
    .middleware(() => handleAuth())
    .onUploadComplete(async ({ metadata }) => ({
      uploadedBy: metadata.user.id,
    })),

  siteLogo: f({
    image: {
      maxFileSize: "4MB",
      maxFileCount: 1,
    },
  })
    .middleware(() => handleAuth([UserRole.ADMIN]))
    .onUploadComplete(async ({ metadata }) => ({
      uploadedBy: metadata.user.id,
    })),

  campaignImages: f({
    image: {
      maxFileSize: "4MB",
      maxFileCount: 10,
    },
  })
    .middleware(() => handleAuth([UserRole.ADMIN]))
    .onUploadComplete(async ({ metadata }) => ({
      uploadedBy: metadata.user.id,
    })),

  photoManager: f({
    image: {
      maxFileSize: "4MB",
      maxFileCount: 5,
    },
  })
    .middleware(() => handleAuth([UserRole.ADMIN]))
    .onUploadComplete(async ({ metadata }) => ({
      uploadedBy: metadata.user.id,
    })),

  fanReceipt: f({
    image: {
      maxFileSize: "4MB",
      maxFileCount: 2,
    },
    pdf: {
      maxFileSize: "4MB",
      maxFileCount: 1,
    },
  })
    .middleware(async () => ({
      purpose: "FAN_SUPPORT_RECEIPT",
    }))
    .onUploadComplete(async ({ file }) => {
      if (
        !ALLOWED_RECEIPT_TYPES.includes(file.type) ||
        file.size <= 0 ||
        file.size > MAX_RECEIPT_SIZE
      ) {
        throw new UploadThingError("Invalid receipt file.");
      }

      const asset = await prisma.fileAsset.upsert({
        where: {
          storageKey: file.key,
        },
        create: {
          fileName: file.name,
          originalName: file.name,
          mimeType: file.type,
          size: file.size,
          storageKey: file.key,
          url: file.ufsUrl,
          provider: "UPLOADTHING",
          uploadedById: null,
        },
        update: {},
        select: {
          id: true,
          storageKey: true,
          originalName: true,
          mimeType: true,
          size: true,
          url: true,
        },
      });

      return {
        assetId: asset.id,
        key: asset.storageKey,
        name: asset.originalName,
        type: asset.mimeType,
        size: asset.size,
        url: asset.url,
      };
    }),
} satisfies FileRouter;

export type OurFileRouter = typeof ourFileRouter;
