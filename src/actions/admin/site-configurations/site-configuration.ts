"use server";

import { saveSiteConfiguration } from "@/src/lib/services/admin/site-configuration";
import type { SiteConfigurationInput } from "@/src/lib/zodValidations/site-configurations/site-configuration";

type SaveSiteConfigurationResult =
  | {
      success: true;
      message: string;
    }
  | {
      success: false;
      message: string;
    };

export async function saveSiteConfigurationAction(
  input: SiteConfigurationInput,
): Promise<SaveSiteConfigurationResult> {
  try {
    const result = await saveSiteConfiguration(input);

    if (!result.success) {
      return {
        success: false,
        message: result.message,
      };
    }

    return {
      success: true,
      message: "Site configuration saved successfully.",
    };
  } catch {
    return {
      success: false,
      message: "Unable to save site configuration. Please try again.",
    };
  }
}
