import { UserRole } from "@/src/generated/prisma/enums";
import { getCurrentUser } from "@/src/lib/session/getCurrentUser";
import { getCurrentUserWithRole } from "@/src/lib/auth/user-role";
import { createUploadthing, type FileRouter } from "uploadthing/next";
import { UploadThingError } from "uploadthing/server";

const f = createUploadthing();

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
} satisfies FileRouter;

export type OurFileRouter = typeof ourFileRouter;
