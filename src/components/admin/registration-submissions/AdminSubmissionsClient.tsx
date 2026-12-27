"use client";

import { useMemo, useState } from "react";
import type { AdminSubmissionsDTO } from "@/src/lib/types/dto/admin-submissions.dto";
import {
  AdminSubmissionsFilters,
  type SubmissionFilters,
} from "./AdminSubmissionsFilters";
import { AdminSubmissionsStats } from "./AdminSubmissionsStats";
import { AdminSubmissionsTable } from "./AdminSubmissionsTable";

type AdminSubmissionsClientProps = {
  initialData: AdminSubmissionsDTO;
};

const defaultFilters: SubmissionFilters = {
  search: "",
  campaignType: "ALL",
  status: "ALL",
  winningStatus: "ALL",
  paymentStatus: "ALL",
};

export function AdminSubmissionsClient({
  initialData,
}: AdminSubmissionsClientProps) {
  const [filters, setFilters] = useState<SubmissionFilters>(defaultFilters);

  const filteredSubmissions = useMemo(() => {
    const search = filters.search.trim().toLowerCase();

    return initialData.submissions.filter((submission) => {
      const matchesSearch =
        !search ||
        [
          submission.referenceCode,
          submission.campaign.title,
          submission.fan.firstName,
          submission.fan.lastName,
          submission.fan.email,
          submission.fan.phone,
        ]
          .filter(Boolean)
          .some((value) => value?.toLowerCase().includes(search));

      const matchesCampaignType =
        filters.campaignType === "ALL" ||
        submission.campaign.type === filters.campaignType;

      const matchesStatus =
        filters.status === "ALL" || submission.status === filters.status;

      const matchesWinningStatus =
        filters.winningStatus === "ALL" ||
        (submission.campaign.type === "GIVEAWAY" &&
          submission.winningStatus === filters.winningStatus);

      const matchesPaymentStatus =
        filters.paymentStatus === "ALL" ||
        (filters.paymentStatus === "NONE"
          ? submission.supportPayment === null
          : submission.campaign.type === "EVENT" &&
            submission.supportPayment?.status === filters.paymentStatus);

      return (
        matchesSearch &&
        matchesCampaignType &&
        matchesStatus &&
        matchesWinningStatus &&
        matchesPaymentStatus
      );
    });
  }, [filters, initialData.submissions]);

  return (
    <div className="space-y-6">
      <AdminSubmissionsStats stats={initialData.stats} />

      <AdminSubmissionsFilters filters={filters} onChange={setFilters} />

      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">
          Showing {filteredSubmissions.length} of{" "}
          {initialData.submissions.length} registrations
        </p>
      </div>

      <AdminSubmissionsTable submissions={filteredSubmissions} />
    </div>
  );
}
