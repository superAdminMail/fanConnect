"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ClipboardList,
  Clock3,
  Loader2,
  MapPin,
  Package,
  Search,
  Truck,
  UserRound,
  Images,
} from "lucide-react";
import type {
  AdminFulfilmentDTO,
  AdminFulfilmentRecordDTO,
} from "@/src/lib/types/dto/admin-fulfilment.dto";
import { Badge } from "@/src/components/ui/badge";
import { Card, CardContent } from "@/src/components/ui/card";
import { Input } from "@/src/components/ui/input";
import { Button } from "@/src/components/ui/button";
import {
  startPrizeFulfilmentAction,
  updatePrizeFulfilmentAction,
} from "@/src/actions/admin/fulfilment/fulfilment";
import { DeliveryManagement } from "@/src/components/admin/fulfilment/DeliveryManagement";

type Props = {
  initialData: AdminFulfilmentDTO;
};

type FulfilmentType = "PHYSICAL_DELIVERY" | "PHYSICAL_COLLECTION";

type FulfilmentStatus =
  | "PENDING"
  | "INFORMATION_REQUIRED"
  | "PREPARING"
  | "READY"
  | "IN_PROGRESS"
  | "COMPLETED"
  | "FAILED"
  | "CANCELLED";

type StatusFilter =
  | "ALL"
  | "AWAITING_SETUP"
  | "PENDING"
  | "IN_PROGRESS"
  | "COMPLETED"
  | "ISSUES";

const statuses: FulfilmentStatus[] = [
  "PENDING",
  "INFORMATION_REQUIRED",
  "PREPARING",
  "READY",
  "IN_PROGRESS",
  "COMPLETED",
  "FAILED",
  "CANCELLED",
];

const statusLabels: Record<FulfilmentStatus, string> = {
  PENDING: "Pending",
  INFORMATION_REQUIRED: "Information required",
  PREPARING: "Preparing",
  READY: "Ready",
  IN_PROGRESS: "In progress",
  COMPLETED: "Completed",
  FAILED: "Failed",
  CANCELLED: "Cancelled",
};

const typeLabels: Record<FulfilmentType, string> = {
  PHYSICAL_DELIVERY: "Physical delivery",
  PHYSICAL_COLLECTION: "Physical collection",
};

const statusStyles: Record<FulfilmentStatus, string> = {
  PENDING: "bg-amber-100 text-amber-800",
  INFORMATION_REQUIRED: "bg-orange-100 text-orange-800",
  PREPARING: "bg-blue-100 text-blue-800",
  READY: "bg-indigo-100 text-indigo-800",
  IN_PROGRESS: "bg-blue-100 text-blue-800",
  COMPLETED: "bg-emerald-100 text-emerald-800",
  FAILED: "bg-red-100 text-red-800",
  CANCELLED: "bg-muted text-muted-foreground",
};

function formatDate(value: string | null) {
  if (!value) return "—";

  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(value));
}

function getLocation(record: AdminFulfilmentRecordDTO) {
  const address = record.submission.deliveryAddress;

  return [address.city, address.state, address.country]
    .filter(Boolean)
    .join(", ");
}

function getSearchText(record: AdminFulfilmentRecordDTO) {
  return [
    record.prize.name,
    record.prize.description,
    record.submission.referenceCode,
    record.submission.fan.firstName,
    record.submission.fan.lastName,
    record.submission.fan.email,
    record.submission.fan.phone,
    record.submission.campaign.title,
    getLocation(record),
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
}

function getFilterStatus(record: AdminFulfilmentRecordDTO): StatusFilter {
  if (!record.id) return "AWAITING_SETUP";

  if (record.status === "FAILED" || record.status === "CANCELLED") {
    return "ISSUES";
  }

  if (record.status === "COMPLETED") return "COMPLETED";
  if (record.status === "PENDING") return "PENDING";

  return "IN_PROGRESS";
}

function SummaryCard({
  title,
  value,
  description,
  icon: Icon,
}: {
  title: string;
  value: number;
  description: string;
  icon: typeof Package;
}) {
  return (
    <Card>
      <CardContent className="flex items-center justify-between gap-4 p-5">
        <div className="space-y-1">
          <p className="text-sm text-muted-foreground">{title}</p>
          <p className="text-2xl font-bold tracking-tight">{value}</p>
          <p className="text-xs text-muted-foreground">{description}</p>
        </div>
        <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <Icon className="size-5" />
        </div>
      </CardContent>
    </Card>
  );
}

function FulfilmentDetails({
  record,
  onRefresh,
}: {
  record: AdminFulfilmentRecordDTO;
  onRefresh: () => void;
}) {
  const [type, setType] = useState<FulfilmentType>("PHYSICAL_DELIVERY");
  const [description, setDescription] = useState(record.description ?? "");
  const [status, setStatus] = useState<FulfilmentStatus>(
    record.status ?? "PENDING",
  );
  const [isPending, startTransition] = useTransition();

  const address = record.submission.deliveryAddress;
  const fan = record.submission.fan;

  function handleStart() {
    startTransition(async () => {
      const result = await startPrizeFulfilmentAction({
        prizeId: record.prize.id,
        type,
        description,
      });

      if (!result.success) {
        window.alert(result.message);
        return;
      }

      window.alert(result.message);
      onRefresh();
    });
  }

  function handleUpdate() {
    const fulfilmentId = record.id;

    if (!fulfilmentId) return;

    startTransition(async () => {
      const result = await updatePrizeFulfilmentAction(
        fulfilmentId,
        status,
        description,
      );

      if (!result.success) {
        window.alert(result.message);
        return;
      }

      window.alert(result.message);
      onRefresh();
    });
  }

  return (
    <div className="grid gap-6 border-t p-5 lg:grid-cols-2">
      <div className="space-y-4">
        <div className="flex items-center gap-2 font-semibold">
          <UserRound className="size-4 text-muted-foreground" />
          Fan information
        </div>

        <div className="space-y-2 text-sm">
          <p className="font-medium">
            {fan.firstName} {fan.lastName}
          </p>
          <p className="text-muted-foreground">
            {fan.email || "No email provided"}
          </p>
          <p className="text-muted-foreground">
            {fan.phone || "No phone number provided"}
          </p>
          <p className="text-muted-foreground">
            Reference: {record.submission.referenceCode}
          </p>
          <p className="text-muted-foreground">
            Campaign: {record.submission.campaign.title}
          </p>
        </div>

        <div className="flex items-center gap-2 pt-2 font-semibold">
          <MapPin className="size-4 text-muted-foreground" />
          Delivery address
        </div>

        <div className="space-y-1 text-sm text-muted-foreground">
          <p>{address.addressLine1 || "No address provided"}</p>
          {address.addressLine2 && <p>{address.addressLine2}</p>}
          <p>
            {[address.city, address.state, address.postalCode]
              .filter(Boolean)
              .join(", ")}
          </p>
          <p>{address.country}</p>
        </div>
      </div>

      <div className="space-y-5">
        <div className="flex items-center gap-2 font-semibold">
          <Truck className="size-4 text-muted-foreground" />
          Fulfilment management
        </div>

        {!record.id ? (
          <div className="space-y-4 rounded-lg border p-4">
            <div>
              <p className="font-medium">Start prize fulfilment</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Choose how this prize will be handed over to the winner.
              </p>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Fulfilment method</label>
              <select
                value={type}
                onChange={(event) =>
                  setType(event.target.value as FulfilmentType)
                }
                className="h-10 w-full rounded-md border bg-background px-3 text-sm"
              >
                <option value="PHYSICAL_DELIVERY">Physical delivery</option>
                <option value="PHYSICAL_COLLECTION">Physical collection</option>
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">
                Initial instructions
              </label>
              <textarea
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                placeholder="Add fulfilment instructions or collection details..."
                maxLength={2000}
                rows={4}
                className="w-full rounded-md border bg-background px-3 py-2 text-sm"
              />
            </div>

            <Button
              className="w-full"
              disabled={isPending}
              onClick={handleStart}
            >
              {isPending && <Loader2 className="mr-2 size-4 animate-spin" />}
              Start fulfilment
            </Button>
          </div>
        ) : (
          <>
            <div className="space-y-3 rounded-lg border p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-medium">Fulfilment status</p>
                <Badge className={statusStyles[record.status ?? "PENDING"]}>
                  {statusLabels[record.status ?? "PENDING"]}
                </Badge>
              </div>

              <p className="text-sm text-muted-foreground">
                Method: {record.type ? typeLabels[record.type] : "Not selected"}
              </p>

              <div className="space-y-2">
                <label className="text-sm font-medium">Update status</label>
                <select
                  value={status}
                  onChange={(event) =>
                    setStatus(event.target.value as FulfilmentStatus)
                  }
                  className="h-10 w-full rounded-md border bg-background px-3 text-sm"
                >
                  {statuses.map((item) => (
                    <option key={item} value={item}>
                      {statusLabels[item]}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">
                  Fulfilment instructions / description
                </label>
                <textarea
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                  placeholder="Add or update fulfilment instructions..."
                  maxLength={2000}
                  rows={4}
                  className="w-full rounded-md border bg-background px-3 py-2 text-sm"
                />
              </div>

              <Button
                className="w-full"
                disabled={isPending}
                onClick={handleUpdate}
              >
                {isPending && <Loader2 className="mr-2 size-4 animate-spin" />}
                Save fulfilment update
              </Button>
            </div>

            {record.type === "PHYSICAL_DELIVERY" && (
              <DeliveryManagement delivery={record.delivery} />
            )}

            {record.type === "PHYSICAL_COLLECTION" && (
              <div className="space-y-3 rounded-lg border p-4">
                <div className="flex items-center gap-2 font-semibold">
                  <MapPin className="size-4 text-muted-foreground" />
                  Collection management
                </div>
                <p className="text-sm text-muted-foreground">
                  This prize is being collected physically. Collection
                  instructions and confirmation will be managed here.
                </p>
                {record.description && (
                  <div className="rounded-md bg-muted/40 p-3 text-sm">
                    {record.description}
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export function AdminFulfilmentClient({ initialData }: Props) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("ALL");
  const [typeFilter, setTypeFilter] = useState("ALL");
  const [expandedRecordId, setExpandedRecordId] = useState<string | null>(null);

  const filteredRecords = useMemo(() => {
    const query = search.trim().toLowerCase();

    return initialData.records.filter((record) => {
      const matchesSearch = !query || getSearchText(record).includes(query);
      const matchesStatus =
        statusFilter === "ALL" || getFilterStatus(record) === statusFilter;
      const matchesType = typeFilter === "ALL" || record.type === typeFilter;

      return matchesSearch && matchesStatus && matchesType;
    });
  }, [initialData.records, search, statusFilter, typeFilter]);

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <SummaryCard
          title="Assigned prizes"
          value={initialData.stats.totalPrizes}
          description="Prizes assigned to winners"
          icon={Package}
        />
        <SummaryCard
          title="Awaiting setup"
          value={initialData.stats.awaitingSetup}
          description="Fulfilment record not created"
          icon={ClipboardList}
        />
        <SummaryCard
          title="Pending"
          value={initialData.stats.pending}
          description="Awaiting fulfilment"
          icon={Clock3}
        />
        <SummaryCard
          title="In progress"
          value={initialData.stats.inProgress}
          description="Currently being fulfilled"
          icon={Truck}
        />
        <SummaryCard
          title="Completed"
          value={initialData.stats.completed}
          description="Successfully fulfilled"
          icon={CheckCircle2}
        />
        <SummaryCard
          title="Issues"
          value={initialData.stats.issues}
          description="Failed or cancelled fulfilments"
          icon={AlertCircle}
        />
      </div>

      <Card>
        <CardContent className="space-y-4 p-5">
          <div>
            <h2 className="font-semibold">Prize fulfilment records</h2>
            <p className="text-sm text-muted-foreground">
              Review assigned prizes and manage their fulfilment journey.
            </p>
          </div>

          <div className="grid gap-3 md:grid-cols-[1fr_200px_200px]">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search fan, prize, campaign or reference..."
                className="pl-9"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(event) =>
                setStatusFilter(event.target.value as StatusFilter)
              }
              className="h-10 rounded-md border bg-background px-3 text-sm"
            >
              <option value="ALL">All statuses</option>
              <option value="AWAITING_SETUP">Awaiting setup</option>
              <option value="PENDING">Pending</option>
              <option value="IN_PROGRESS">In progress</option>
              <option value="COMPLETED">Completed</option>
              <option value="ISSUES">Issues</option>
            </select>

            <select
              value={typeFilter}
              onChange={(event) => setTypeFilter(event.target.value)}
              className="h-10 rounded-md border bg-background px-3 text-sm"
            >
              <option value="ALL">All methods</option>
              <option value="PHYSICAL_DELIVERY">Physical delivery</option>
              <option value="PHYSICAL_COLLECTION">Physical collection</option>
            </select>
          </div>

          <div className="flex items-center justify-between text-sm text-muted-foreground">
            <p>
              Showing {filteredRecords.length} of {initialData.records.length}{" "}
              prizes
            </p>
            {(search || statusFilter !== "ALL" || typeFilter !== "ALL") && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setSearch("");
                  setStatusFilter("ALL");
                  setTypeFilter("ALL");
                }}
              >
                Clear filters
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      <div className="space-y-3">
        {filteredRecords.length > 0 ? (
          filteredRecords.map((record) => {
            const expanded = expandedRecordId === record.prize.id;
            const fan = record.submission.fan;
            const primaryImage = record.prize.images[0];

            return (
              <Card key={record.prize.id} className="overflow-hidden">
                <div className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex min-w-0 items-start gap-3">
                    {primaryImage?.url ? (
                      <div className="relative shrink-0">
                        <img
                          src={primaryImage.url}
                          alt={record.prize.name}
                          className="size-16 rounded-lg border object-cover"
                        />
                        {record.prize.images.length > 1 && (
                          <Badge className="absolute -bottom-2 -right-2 gap-1 px-1.5 text-[10px]">
                            <Images className="size-3" />
                            {record.prize.images.length}
                          </Badge>
                        )}
                      </div>
                    ) : (
                      <div className="flex size-16 shrink-0 items-center justify-center rounded-lg bg-muted">
                        <Package className="size-6 text-muted-foreground" />
                      </div>
                    )}

                    <div className="min-w-0 space-y-1">
                      <p className="truncate font-semibold">
                        {record.prize.name}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {fan.firstName} {fan.lastName}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {record.submission.referenceCode} ·{" "}
                        {record.submission.campaign.title}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Quantity: {record.prize.quantity}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 sm:justify-end">
                    {!record.id ? (
                      <Badge variant="outline">Awaiting setup</Badge>
                    ) : (
                      <Badge
                        className={statusStyles[record.status ?? "PENDING"]}
                      >
                        {statusLabels[record.status ?? "PENDING"]}
                      </Badge>
                    )}

                    {record.type && (
                      <Badge variant="secondary">
                        {typeLabels[record.type]}
                      </Badge>
                    )}

                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() =>
                        setExpandedRecordId(expanded ? null : record.prize.id)
                      }
                    >
                      {expanded ? "Hide details" : "Manage"}
                      {expanded ? (
                        <ChevronUp className="ml-2 size-4" />
                      ) : (
                        <ChevronDown className="ml-2 size-4" />
                      )}
                    </Button>
                  </div>
                </div>

                {expanded && (
                  <FulfilmentDetails
                    record={record}
                    onRefresh={() => router.refresh()}
                  />
                )}
              </Card>
            );
          })
        ) : (
          <Card>
            <CardContent className="flex flex-col items-center justify-center gap-3 py-14 text-center">
              <Package className="size-10 text-muted-foreground" />
              <div>
                <p className="font-semibold">No fulfilment records found</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  No assigned prizes match your current search or filters.
                </p>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
