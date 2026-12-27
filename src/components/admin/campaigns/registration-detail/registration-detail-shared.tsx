import { Badge } from "@/src/components/ui/badge";

const statusVariants = {
  default: ["APPROVED", "COMPLETED", "DELIVERED", "SETTLED", "WON"],
  destructive: ["REJECTED", "FAILED", "BLOCKED", "CANCELLED"],
  secondary: [
    "UNDER_REVIEW",
    "IN_PROGRESS",
    "PROCESSING",
    "IN_TRANSIT",
    "OUT_FOR_DELIVERY",
  ],
} as const;

export function StatusBadge({ status }: { status: string }) {
  const normalizedStatus = status.toUpperCase();

  const variant = statusVariants.default.includes(
    normalizedStatus as (typeof statusVariants.default)[number],
  )
    ? "default"
    : statusVariants.destructive.includes(
          normalizedStatus as (typeof statusVariants.destructive)[number],
        )
      ? "destructive"
      : statusVariants.secondary.includes(
            normalizedStatus as (typeof statusVariants.secondary)[number],
          )
        ? "secondary"
        : "outline";

  return <Badge variant={variant}>{status.replaceAll("_", " ")}</Badge>;
}

export function formatDate(value: string | null) {
  if (!value) return "Not available";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Not available";

  return new Intl.DateTimeFormat("en", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

export function formatAddress(address: {
  line1: string | null;
  line2: string | null;
  city: string | null;
  state: string | null;
  postalCode: string | null;
  country: string | null;
}) {
  return [
    address.line1,
    address.line2,
    address.city,
    address.state,
    address.postalCode,
    address.country,
  ]
    .filter(Boolean)
    .join(", ");
}

export function DetailItem({
  label,
  value,
}: {
  label: string;
  value: string | null | undefined;
}) {
  return (
    <div className="space-y-1">
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="break-words text-sm font-medium">
        {value || "Not provided"}
      </p>
    </div>
  );
}
