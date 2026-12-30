"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";

import type {
  AdminDeliveryDTO,
  AdminDeliveryStatus,
} from "@/src/lib/types/dto/admin-fulfilment.dto";

import {
  updatePrizeDeliveryAction,
  addPrizeDeliveryUpdateAction,
} from "@/src/actions/admin/fulfilment/fulfilment";

const deliveryStatuses = [
  { value: "PENDING", label: "Pending" },
  { value: "ADDRESS_VERIFICATION", label: "Address verification" },
  { value: "READY_FOR_DISPATCH", label: "Ready for dispatch" },
  { value: "DISPATCHED", label: "Dispatched" },
  { value: "IN_TRANSIT", label: "In transit" },
  { value: "OUT_FOR_DELIVERY", label: "Out for delivery" },
  { value: "DELIVERED", label: "Delivered" },
  { value: "DELIVERY_FAILED", label: "Delivery failed" },
  { value: "RETURNED", label: "Returned" },
  { value: "CANCELLED", label: "Cancelled" },
] as const satisfies readonly {
  value: AdminDeliveryStatus;
  label: string;
}[];

type DeliveryManagementProps = {
  delivery: AdminDeliveryDTO | null;
};

function toDateInputValue(value: string | null) {
  if (!value) return "";

  return new Date(value).toISOString().slice(0, 10);
}

function formatDate(value: string | null) {
  if (!value) return "Not available";

  return new Intl.DateTimeFormat("en", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

function getStatusLabel(status: string) {
  return (
    deliveryStatuses.find((item) => item.value === status)?.label ?? status
  );
}

function getStatusStyle(status: string) {
  switch (status) {
    case "DELIVERED":
      return "bg-green-100 text-green-700";
    case "DELIVERY_FAILED":
      return "bg-red-100 text-red-700";
    case "DISPATCHED":
    case "IN_TRANSIT":
    case "OUT_FOR_DELIVERY":
      return "bg-blue-100 text-blue-700";
    case "READY_FOR_DISPATCH":
      return "bg-amber-100 text-amber-700";
    default:
      return "bg-muted text-muted-foreground";
  }
}

export function DeliveryManagement({ delivery }: DeliveryManagementProps) {
  const router = useRouter();
  const [isSaving, startTransition] = useTransition();
  const [isAddingUpdate, startUpdateTransition] = useTransition();

  const [message, setMessage] = useState("");
  const [updateMessage, setUpdateMessage] = useState("");

  const [courierName, setCourierName] = useState(delivery?.courierName ?? "");
  const [trackingNumber, setTrackingNumber] = useState(
    delivery?.trackingNumber ?? "",
  );
  const [trackingUrl, setTrackingUrl] = useState(delivery?.trackingUrl ?? "");
  const [dispatchedAt, setDispatchedAt] = useState(
    toDateInputValue(delivery?.dispatchedAt ?? null),
  );
  const [estimatedAt, setEstimatedAt] = useState(
    toDateInputValue(delivery?.estimatedAt ?? null),
  );
  const [proofOfDelivery, setProofOfDelivery] = useState(
    delivery?.proofOfDelivery ?? "",
  );
  const [deliveryNotes, setDeliveryNotes] = useState(
    delivery?.deliveryNotes ?? "",
  );

  const [status, setStatus] = useState<AdminDeliveryStatus>(
    delivery?.status ?? "PENDING",
  );

  const [description, setDescription] = useState("");
  const [location, setLocation] = useState("");

  const handleSaveDetails = () => {
    if (!delivery) return;

    setMessage("");

    startTransition(async () => {
      const result = await updatePrizeDeliveryAction({
        deliveryId: delivery.id,
        courierName,
        trackingNumber,
        trackingUrl,
        dispatchedAt,
        estimatedAt,
        proofOfDelivery,
        deliveryNotes,
      });

      setMessage(result.message);

      if (result.success) {
        router.refresh();
      }
    });
  };

  const handleAddUpdate = () => {
    if (!delivery) return;

    setUpdateMessage("");

    startUpdateTransition(async () => {
      const result = await addPrizeDeliveryUpdateAction({
        deliveryId: delivery.id,
        status,
        description,
        location,
      });

      setUpdateMessage(result.message);

      if (result.success) {
        setDescription("");
        setLocation("");
        router.refresh();
      }
    });
  };

  if (!delivery) {
    return (
      <section className="rounded-xl border border-dashed p-5">
        <h3 className="font-semibold">Delivery management</h3>
        <p className="mt-2 text-sm text-muted-foreground">
          A delivery record has not been created for this prize yet. Set the
          fulfilment method to physical delivery to enable shipment management.
        </p>
      </section>
    );
  }

  return (
    <section className="space-y-6 rounded-xl border p-5">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="font-semibold">Delivery management</h3>
          <p className="text-sm text-muted-foreground">
            Manage shipment information and keep the delivery history updated.
          </p>
        </div>

        <span
          className={`w-fit rounded-full px-3 py-1 text-xs font-medium ${getStatusStyle(delivery.status)}`}
        >
          {getStatusLabel(delivery.status)}
        </span>
      </div>

      <div className="space-y-4">
        <div>
          <h4 className="text-sm font-semibold">Shipment details</h4>
          <p className="text-xs text-muted-foreground">
            Add the courier and tracking information for this prize.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <label
              htmlFor={`courier-${delivery.id}`}
              className="text-sm font-medium"
            >
              Courier / delivery company
            </label>
            <input
              id={`courier-${delivery.id}`}
              value={courierName}
              onChange={(event) => setCourierName(event.target.value)}
              placeholder="e.g. DHL, GIG Logistics"
              className="h-10 w-full rounded-md border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-ring"
            />
          </div>

          <div className="space-y-2">
            <label
              htmlFor={`tracking-${delivery.id}`}
              className="text-sm font-medium"
            >
              Tracking number
            </label>
            <input
              id={`tracking-${delivery.id}`}
              value={trackingNumber}
              onChange={(event) => setTrackingNumber(event.target.value)}
              placeholder="Enter tracking number"
              className="h-10 w-full rounded-md border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-ring"
            />
          </div>

          <div className="space-y-2 sm:col-span-2">
            <label
              htmlFor={`tracking-url-${delivery.id}`}
              className="text-sm font-medium"
            >
              Tracking URL
            </label>
            <input
              id={`tracking-url-${delivery.id}`}
              type="url"
              value={trackingUrl}
              onChange={(event) => setTrackingUrl(event.target.value)}
              placeholder="https://courier.example/track/..."
              className="h-10 w-full rounded-md border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-ring"
            />
          </div>

          <div className="space-y-2">
            <label
              htmlFor={`dispatch-${delivery.id}`}
              className="text-sm font-medium"
            >
              Dispatch date
            </label>
            <input
              id={`dispatch-${delivery.id}`}
              type="date"
              value={dispatchedAt}
              onChange={(event) => setDispatchedAt(event.target.value)}
              className="h-10 w-full rounded-md border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-ring"
            />
          </div>

          <div className="space-y-2">
            <label
              htmlFor={`estimated-${delivery.id}`}
              className="text-sm font-medium"
            >
              Estimated delivery date
            </label>
            <input
              id={`estimated-${delivery.id}`}
              type="date"
              value={estimatedAt}
              onChange={(event) => setEstimatedAt(event.target.value)}
              className="h-10 w-full rounded-md border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-ring"
            />
          </div>

          <div className="space-y-2 sm:col-span-2">
            <label
              htmlFor={`proof-${delivery.id}`}
              className="text-sm font-medium"
            >
              Proof of delivery URL
            </label>
            <input
              id={`proof-${delivery.id}`}
              type="url"
              value={proofOfDelivery}
              onChange={(event) => setProofOfDelivery(event.target.value)}
              placeholder="Link to delivery confirmation or evidence"
              className="h-10 w-full rounded-md border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-ring"
            />
          </div>

          <div className="space-y-2 sm:col-span-2">
            <label
              htmlFor={`delivery-notes-${delivery.id}`}
              className="text-sm font-medium"
            >
              Delivery notes
            </label>
            <textarea
              id={`delivery-notes-${delivery.id}`}
              value={deliveryNotes}
              onChange={(event) => setDeliveryNotes(event.target.value)}
              rows={3}
              placeholder="Additional shipment or delivery information..."
              className="w-full rounded-md border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring"
            />
          </div>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          {message && (
            <p
              className={`text-sm ${message.includes("successfully") ? "text-green-600" : "text-destructive"}`}
            >
              {message}
            </p>
          )}

          <button
            type="button"
            onClick={handleSaveDetails}
            disabled={isSaving}
            className="inline-flex h-10 items-center justify-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50 sm:ml-auto"
          >
            {isSaving ? "Saving..." : "Save shipment details"}
          </button>
        </div>
      </div>

      <div className="border-t pt-6">
        <div className="space-y-1">
          <h4 className="text-sm font-semibold">Record delivery progress</h4>
          <p className="text-xs text-muted-foreground">
            Add a new event to the delivery timeline.
          </p>
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <label
              htmlFor={`delivery-status-${delivery.id}`}
              className="text-sm font-medium"
            >
              Delivery status
            </label>
            <select
              id={`delivery-status-${delivery.id}`}
              value={status}
              onChange={(event) =>
                setStatus(event.target.value as AdminDeliveryStatus)
              }
              className="h-10 w-full rounded-md border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-ring"
            >
              {deliveryStatuses.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <label
              htmlFor={`delivery-location-${delivery.id}`}
              className="text-sm font-medium"
            >
              Location
            </label>
            <input
              id={`delivery-location-${delivery.id}`}
              value={location}
              onChange={(event) => setLocation(event.target.value)}
              placeholder="e.g. Abuja sorting centre"
              className="h-10 w-full rounded-md border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-ring"
            />
          </div>

          <div className="space-y-2 sm:col-span-2">
            <label
              htmlFor={`delivery-description-${delivery.id}`}
              className="text-sm font-medium"
            >
              Update description
            </label>
            <textarea
              id={`delivery-description-${delivery.id}`}
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              rows={3}
              placeholder="Describe what happened to the shipment..."
              className="w-full rounded-md border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring"
            />
          </div>
        </div>

        <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          {updateMessage && (
            <p
              className={`text-sm ${updateMessage.includes("successfully") ? "text-green-600" : "text-destructive"}`}
            >
              {updateMessage}
            </p>
          )}

          <button
            type="button"
            onClick={handleAddUpdate}
            disabled={isAddingUpdate}
            className="inline-flex h-10 items-center justify-center rounded-md border px-4 text-sm font-medium hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50 sm:ml-auto"
          >
            {isAddingUpdate ? "Recording..." : "Add delivery update"}
          </button>
        </div>
      </div>

      <div className="border-t pt-6">
        <div>
          <h4 className="text-sm font-semibold">Delivery history</h4>
          <p className="text-xs text-muted-foreground">
            A record of all delivery updates.
          </p>
        </div>

        {delivery.updates.length === 0 ? (
          <p className="mt-4 rounded-lg bg-muted/40 p-4 text-sm text-muted-foreground">
            No delivery updates have been recorded yet.
          </p>
        ) : (
          <div className="mt-4 space-y-4">
            {delivery.updates.map((update) => (
              <div
                key={update.id}
                className="relative border-l-2 border-muted pl-4"
              >
                <div className="absolute -left-[5px] top-1 size-2 rounded-full bg-primary" />

                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`rounded-full px-2.5 py-1 text-xs font-medium ${getStatusStyle(update.status)}`}
                  >
                    {getStatusLabel(update.status)}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {formatDate(update.createdAt)}
                  </span>
                </div>

                {update.description && (
                  <p className="mt-2 text-sm">{update.description}</p>
                )}

                {update.location && (
                  <p className="mt-1 text-xs text-muted-foreground">
                    Location: {update.location}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
