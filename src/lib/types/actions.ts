import type {
  CreateCampaignInput,
  UpdateCampaignInput,
} from "@/src/lib/zodValidations/create-campaign";
import type { FanRegistrationInput } from "@/src/lib/zodValidations/fan-registration";
import type { AdminCampaignRegistrationDetailDTO } from "@/src/lib/types/dto/admin-campaign-registration-detail.dto";
import type { AdminCampaignRegistrationsDTO } from "@/src/lib/types/dto/admin-campaign-registrations.dto";
import type { AdminCampaignDTO } from "@/src/lib/services/fetch-admin-campaigns";
import type { CampaignAccessStatus } from "@/src/lib/services/generate-campaign-access";

export type FanRegistrationState = {
  status: "idle" | "success" | "already_registered" | "error";
  message: string;
  referenceCode?: string;
  firstName?: string;
  campaignTitle?: string;
  fieldErrors?: Partial<Record<keyof FanRegistrationInput, string[]>>;
};

export type FanReferenceLookupState = {
  status: "idle" | "success" | "error";
  message: string;
  referenceCode?: string;
};

export type CreateCampaignActionState = {
  status: "idle" | "success" | "error";
  message: string;
  campaignId?: string;
  fieldErrors?: Partial<
    Record<keyof CreateCampaignInput, string[] | undefined>
  >;
};

export type UpdateCampaignActionState = {
  status: "idle" | "success" | "error";
  message: string;
  campaignId?: string;
  fieldErrors?: Partial<
    Record<keyof UpdateCampaignInput, string[] | undefined>
  >;
};

export type GetAdminCampaignRegistrationDetailResult =
  | { success: true; data: AdminCampaignRegistrationDetailDTO }
  | { success: false; message: string };

export type GetAdminCampaignRegistrationsResult =
  | { success: true; data: AdminCampaignRegistrationsDTO }
  | { success: false; message: string };

export type GetAdminCampaignsResult =
  | { success: true; campaigns: AdminCampaignDTO[] }
  | { success: false; message: string };

export type GetAdminCampaignByIdResult =
  | { success: true; campaign: AdminCampaignDTO }
  | { success: false; message: string };

export type CreateCampaignAccessResult =
  | {
      success: true;
      message: string;
      accessId: string;
      registrationUrl: string;
      expiresAt: string | null;
      maxUses: number | null;
    }
  | {
      success: false;
      message: string;
      fieldErrors?: Record<string, string[]>;
    };

export type CampaignAccessItem = {
  id: string;
  registrationUrl: string;
  isActive: boolean;
  expiresAt: string | null;
  maxUses: number | null;
  usageCount: number;
  createdAt: string;
  status: CampaignAccessStatus;
};
