"use client";

import { useState } from "react";
import Image from "next/image";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/src/components/ui/dialog";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/src/components/ui/card";
import { StatusBadge, formatDate } from "./registration-detail-shared";
import type { AdminCampaignRegistrationDetailDTO } from "@/src/lib/types/dto/admin-campaign-registration-detail.dto";

type GiveawayPrizesCardProps = {
  prizes: AdminCampaignRegistrationDetailDTO["prizes"];
};

export function GiveawayPrizesCard({ prizes }: GiveawayPrizesCardProps) {
  const [selectedImage, setSelectedImage] = useState<{
    url: string;
    name: string;
  } | null>(null);

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle>Assigned Prizes</CardTitle>
        </CardHeader>

        <CardContent>
          {prizes.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No prizes have been assigned to this registration.
            </p>
          ) : (
            <div className="space-y-5">
              {prizes.map((prize) => {
                const images = prize.images.filter(
                  (image): image is typeof image & { url: string } =>
                    Boolean(image.url),
                );

                return (
                  <div
                    key={prize.id}
                    className="space-y-4 rounded-lg border p-4"
                  >
                    <div className="flex flex-col gap-3 sm:flex-row">
                      {images.length > 0 && (
                        <div className="flex flex-wrap gap-2 sm:w-28 sm:shrink-0">
                          {images.map((image, index) => (
                            <button
                              key={image.id}
                              type="button"
                              onClick={() =>
                                setSelectedImage({
                                  url: image.url,
                                  name: image.fileName || prize.name,
                                })
                              }
                              className="relative aspect-square size-20 overflow-hidden rounded-lg border sm:size-28"
                              aria-label={`Preview ${prize.name} image ${index + 1}`}
                            >
                              <Image
                                src={image.url}
                                alt={image.fileName || prize.name}
                                fill
                                sizes="(max-width: 640px) 80px, 112px"
                                className="object-cover"
                              />
                            </button>
                          ))}
                        </div>
                      )}

                      <div className="min-w-0 flex-1 space-y-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-medium">{prize.name}</h3>
                          <StatusBadge status={prize.type} />
                        </div>

                        {prize.description && (
                          <p className="text-sm text-muted-foreground">
                            {prize.description}
                          </p>
                        )}

                        <div className="grid gap-2 text-sm sm:grid-cols-2">
                          <p>
                            <span className="text-muted-foreground">
                              Quantity:{" "}
                            </span>
                            <span className="font-medium">
                              {prize.quantity}
                            </span>
                          </p>
                          <p>
                            <span className="text-muted-foreground">
                              Assigned:{" "}
                            </span>
                            <span className="font-medium">
                              {formatDate(prize.assignedAt)}
                            </span>
                          </p>
                        </div>
                      </div>
                    </div>

                    {prize.specifications && (
                      <div className="rounded-md bg-muted/50 p-3">
                        <p className="mb-1 text-xs font-medium text-muted-foreground">
                          Specifications
                        </p>
                        <p className="whitespace-pre-wrap text-sm">
                          {prize.specifications}
                        </p>
                      </div>
                    )}

                    {prize.fulfillment && (
                      <div className="space-y-3 border-t pt-4">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <h4 className="text-sm font-medium">Fulfilment</h4>
                          <StatusBadge status={prize.fulfillment.status} />
                        </div>

                        <p className="text-sm text-muted-foreground">
                          {prize.fulfillment.type.replaceAll("_", " ")}
                        </p>

                        {prize.fulfillment.description && (
                          <p className="text-sm">
                            {prize.fulfillment.description}
                          </p>
                        )}

                        {prize.fulfillment.completedAt && (
                          <p className="text-sm text-muted-foreground">
                            Completed:{" "}
                            {formatDate(prize.fulfillment.completedAt)}
                          </p>
                        )}

                        {prize.fulfillment.delivery && (
                          <div className="space-y-3 rounded-md bg-muted/50 p-3">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <h5 className="text-sm font-medium">
                                Delivery information
                              </h5>
                              <StatusBadge
                                status={prize.fulfillment.delivery.status}
                              />
                            </div>

                            <div className="grid gap-3 sm:grid-cols-2">
                              <div>
                                <p className="text-xs text-muted-foreground">
                                  Courier
                                </p>
                                <p className="text-sm font-medium">
                                  {prize.fulfillment.delivery.courierName ||
                                    "Not provided"}
                                </p>
                              </div>

                              <div>
                                <p className="text-xs text-muted-foreground">
                                  Tracking number
                                </p>
                                <p className="break-all text-sm font-medium">
                                  {prize.fulfillment.delivery.trackingNumber ||
                                    "Not provided"}
                                </p>
                              </div>

                              <div>
                                <p className="text-xs text-muted-foreground">
                                  Dispatched
                                </p>
                                <p className="text-sm font-medium">
                                  {formatDate(
                                    prize.fulfillment.delivery.dispatchedAt,
                                  )}
                                </p>
                              </div>

                              <div>
                                <p className="text-xs text-muted-foreground">
                                  Estimated delivery
                                </p>
                                <p className="text-sm font-medium">
                                  {formatDate(
                                    prize.fulfillment.delivery.estimatedAt,
                                  )}
                                </p>
                              </div>

                              <div>
                                <p className="text-xs text-muted-foreground">
                                  Delivered
                                </p>
                                <p className="text-sm font-medium">
                                  {formatDate(
                                    prize.fulfillment.delivery.deliveredAt,
                                  )}
                                </p>
                              </div>

                              {prize.fulfillment.delivery.trackingUrl && (
                                <div>
                                  <p className="text-xs text-muted-foreground">
                                    Tracking link
                                  </p>
                                  <a
                                    href={
                                      prize.fulfillment.delivery.trackingUrl
                                    }
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="break-all text-sm font-medium text-primary underline underline-offset-4"
                                  >
                                    Open tracking page
                                  </a>
                                </div>
                              )}
                            </div>

                            {prize.fulfillment.delivery.deliveryNotes && (
                              <p className="whitespace-pre-wrap text-sm">
                                {prize.fulfillment.delivery.deliveryNotes}
                              </p>
                            )}

                            {prize.fulfillment.delivery.proofOfDelivery && (
                              <a
                                href={
                                  prize.fulfillment.delivery.proofOfDelivery
                                }
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-sm font-medium text-primary underline underline-offset-4"
                              >
                                View proof of delivery
                              </a>
                            )}

                            {prize.fulfillment.delivery.updates.length > 0 && (
                              <div className="space-y-3 border-t pt-3">
                                <h6 className="text-sm font-medium">
                                  Delivery timeline
                                </h6>

                                {prize.fulfillment.delivery.updates.map(
                                  (update) => (
                                    <div
                                      key={update.id}
                                      className="space-y-1 border-l-2 pl-3"
                                    >
                                      <div className="flex flex-wrap items-center gap-2">
                                        <p className="text-sm font-medium">
                                          {update.title ||
                                            update.status.replaceAll("_", " ")}
                                        </p>
                                        <StatusBadge status={update.status} />
                                      </div>

                                      {update.description && (
                                        <p className="text-sm text-muted-foreground">
                                          {update.description}
                                        </p>
                                      )}

                                      {update.location && (
                                        <p className="text-xs text-muted-foreground">
                                          {update.location}
                                        </p>
                                      )}

                                      <p className="text-xs text-muted-foreground">
                                        {formatDate(update.createdAt)}
                                      </p>
                                    </div>
                                  ),
                                )}
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog
        open={Boolean(selectedImage)}
        onOpenChange={(open) => {
          if (!open) setSelectedImage(null);
        }}
      >
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>{selectedImage?.name || "Prize image"}</DialogTitle>
          </DialogHeader>

          {selectedImage && (
            <div className="relative max-h-[75vh] min-h-64 w-full overflow-hidden rounded-lg">
              <Image
                src={selectedImage.url}
                alt={selectedImage.name}
                fill
                sizes="(max-width: 768px) 100vw, 768px"
                className="object-contain"
              />
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
