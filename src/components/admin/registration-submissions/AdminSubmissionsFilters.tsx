import { Search, X } from "lucide-react";
import { Button } from "@/src/components/ui/button";
import { Input } from "@/src/components/ui/input";

export type SubmissionFilters = {
  search: string;
  campaignType: "ALL" | "GIVEAWAY" | "EVENT";
  status: "ALL" | "PENDING" | "UNDER_REVIEW" | "APPROVED" | "REJECTED";
  winningStatus: "ALL" | "PENDING" | "WON" | "NOT_SELECTED";
  paymentStatus: "ALL" | "PENDING" | "APPROVED" | "REJECTED" | "NONE";
};

type AdminSubmissionsFiltersProps = {
  filters: SubmissionFilters;
  onChange: (filters: SubmissionFilters) => void;
};

const selectClassName =
  "h-10 w-full rounded-md border border-input bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring";

export function AdminSubmissionsFilters({
  filters,
  onChange,
}: AdminSubmissionsFiltersProps) {
  const updateFilter = <K extends keyof SubmissionFilters>(
    key: K,
    value: SubmissionFilters[K],
  ) => {
    onChange({
      ...filters,
      [key]: value,
    });
  };

  const clearFilters = () => {
    onChange({
      search: "",
      campaignType: "ALL",
      status: "ALL",
      winningStatus: "ALL",
      paymentStatus: "ALL",
    });
  };

  const hasActiveFilters =
    filters.search !== "" ||
    filters.campaignType !== "ALL" ||
    filters.status !== "ALL" ||
    filters.winningStatus !== "ALL" ||
    filters.paymentStatus !== "ALL";

  return (
    <div className="space-y-4 rounded-lg border bg-card p-4">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={filters.search}
          onChange={(event) => updateFilter("search", event.target.value)}
          placeholder="Search by fan, email, phone, reference or campaign..."
          className="pl-9"
        />
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-1.5">
          <label htmlFor="campaign-type-filter" className="text-sm font-medium">
            Campaign type
          </label>
          <select
            id="campaign-type-filter"
            value={filters.campaignType}
            onChange={(event) =>
              updateFilter(
                "campaignType",
                event.target.value as SubmissionFilters["campaignType"],
              )
            }
            className={selectClassName}
          >
            <option value="ALL">All campaign types</option>
            <option value="GIVEAWAY">Giveaways</option>
            <option value="EVENT">Events</option>
          </select>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="registration-status-filter"
            className="text-sm font-medium"
          >
            Registration status
          </label>
          <select
            id="registration-status-filter"
            value={filters.status}
            onChange={(event) =>
              updateFilter(
                "status",
                event.target.value as SubmissionFilters["status"],
              )
            }
            className={selectClassName}
          >
            <option value="ALL">All statuses</option>
            <option value="PENDING">Pending</option>
            <option value="UNDER_REVIEW">Under review</option>
            <option value="APPROVED">Approved</option>
            <option value="REJECTED">Rejected</option>
          </select>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="winning-status-filter"
            className="text-sm font-medium"
          >
            Winning status
          </label>
          <select
            id="winning-status-filter"
            value={filters.winningStatus}
            onChange={(event) =>
              updateFilter(
                "winningStatus",
                event.target.value as SubmissionFilters["winningStatus"],
              )
            }
            className={selectClassName}
          >
            <option value="ALL">All winning statuses</option>
            <option value="PENDING">Pending</option>
            <option value="WON">Won</option>
            <option value="NOT_SELECTED">Not selected</option>
          </select>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="payment-status-filter"
            className="text-sm font-medium"
          >
            Support payment
          </label>
          <select
            id="payment-status-filter"
            value={filters.paymentStatus}
            onChange={(event) =>
              updateFilter(
                "paymentStatus",
                event.target.value as SubmissionFilters["paymentStatus"],
              )
            }
            className={selectClassName}
          >
            <option value="ALL">All payment statuses</option>
            <option value="PENDING">Pending</option>
            <option value="APPROVED">Approved</option>
            <option value="REJECTED">Rejected</option>
            <option value="NONE">No payment submitted</option>
          </select>
        </div>
      </div>

      {hasActiveFilters && (
        <div className="flex justify-end">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={clearFilters}
          >
            <X className="mr-2 size-4" />
            Clear filters
          </Button>
        </div>
      )}
    </div>
  );
}
