import { UserRole } from "@/src/generated/prisma/client";

export type ProfileImage = {
  url: string;
  key: string;
};

type BaseUserDTO = {
  id: string;
  email: string;
  role: UserRole;
  isEmailVerified: boolean;
  hasPassword?: boolean;

  profileAvatar?: ProfileImage | null;
  name?: string | null;
  image?: string | null;
};

export type ProfileDTO = BaseUserDTO;

export type UserDTO = BaseUserDTO;

export type SessionUser = {
  id?: string | null;
  email?: string | null;
  name?: string | null;
  image?: string | null;
  role?: string | null;
};

export type CurrentSessionUser = {
  id: string;
  email: string | null;
  name: string | null;
  image: string | null;
};
