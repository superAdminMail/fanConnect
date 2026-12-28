export function formatDate(value: string | null) {
  if (!value) return "Awaiting update";

  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

export function readableStatus(value: string) {
  return value
    .toLowerCase()
    .replaceAll("_", " ")
    .replace(/\b\w/g, (character) => character.toUpperCase());
}

export function StatusBadge({ status }: { status: string }) {
  const completed = [
    "APPROVED",
    "COMPLETED",
    "SETTLED",
    "DELIVERED",
    "WON",
  ].includes(status);

  const rejected = ["REJECTED", "FAILED", "BLOCKED"].includes(status);

  return (
    <span
      className={`inline-flex w-fit items-center rounded-full px-3 py-1 text-xs font-semibold ${
        completed
          ? "bg-emerald-50 text-emerald-700"
          : rejected
            ? "bg-red-50 text-red-700"
            : "bg-amber-50 text-amber-700"
      }`}
    >
      {readableStatus(status)}
    </span>
  );
}

export type ImagePreview = {
  url: string;
  name: string;
};

export type ImagePreviewProps = {
  onPreview: (image: ImagePreview) => void;
};
