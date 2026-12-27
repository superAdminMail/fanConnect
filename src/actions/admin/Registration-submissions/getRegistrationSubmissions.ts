"use server";

import { getAdminSubmissions } from "@/src/lib/services/fetch-admin-submissions";
import { UserRole } from "@/src/generated/prisma/enums";
import { getCurrentUserWithRole } from "@/src/lib/auth/user-role";
import type { AdminSubmissionsDTO } from "@/src/lib/types/dto/admin-submissions.dto";

export async function getAdminSubmissionsAction(): Promise<{
  success: boolean;
  message: string;
  data: AdminSubmissionsDTO | null;
}> {
  try {
    const currentUser = await getCurrentUserWithRole([UserRole.ADMIN]);

    if (!currentUser) {
      return {
        success: false,
        message: "You are not authorized to view registrations.",
        data: null,
      };
    }

    const data = await getAdminSubmissions();

    return {
      success: true,
      message: "Registrations retrieved successfully.",
      data,
    };
  } catch {
    return {
      success: false,
      message: "Could not retrieve registrations. Please try again.",
      data: null,
    };
  }
}
