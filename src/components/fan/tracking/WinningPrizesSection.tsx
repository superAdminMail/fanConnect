"use client";

import { Gift, Image as ImageIcon, Truck } from "lucide-react";

import { formatDate, readableStatus, StatusBadge } from "./tracking-shared";
import FanImagePreview from "./FanImagePreview";

type PrizeImage = {
  id: string;
  url: string | null;
};

type DeliveryUpdate = {
  createdAt: string;
  title: string | null;
  status: string;
  description: string | null;
  location: string | null;
};

type PrizeDelivery = {
  status: string;
  courierName: string | null;
  trackingNumber: string | null;
  trackingUrl: string | null;
  estimatedAt: string | null;
  updates: DeliveryUpdate[];
};

type PrizeFulfillment = {
  status: string;
  delivery: PrizeDelivery | null;
};

type WinningPrize = {
  id: string;
  name: string;
  description: string | null;
  quantity: number;
  images: PrizeImage[];
  fulfillment: PrizeFulfillment | null;
};

type WinningPrizesSectionProps = {
  prizes: WinningPrize[];
};

export default function WinningPrizesSection({
  prizes,
}: WinningPrizesSectionProps) {
  if (prizes.length === 0) return null;

  return (
    <section className="public-card mt-6 rounded-2xl p-6 shadow-sm sm:p-8">
      <div className="flex items-center gap-3">
        <div className="flex size-10 items-center justify-center rounded-xl bg-[#E8E3D7] text-[#1D2D50]">
          <Gift className="size-5" />
        </div>

        <div>
          <h2 className="public-heading font-bold">Your winning prizes</h2>
          <p className="public-description mt-1 text-xs">
            Congratulations! These prizes have been assigned to you.
          </p>
        </div>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        {prizes.map((prize) => {
          const images = prize.images.filter(
            (image): image is PrizeImage & { url: string } =>
              Boolean(image.url),
          );

          return (
            <div
              key={prize.id}
              className="public-surface overflow-hidden rounded-xl border border-[#DCD5C6]"
            >
              {images.length > 0 ? (
                <div className="bg-[#E8E3D7] p-2">
                  <FanImagePreview
                    images={images.map((image, index) => ({
                      id: image.id,
                      url: image.url,
                      name: `Item ${index + 1}`,
                    }))}
                  />
                </div>
              ) : (
                <div className="flex h-32 items-center justify-center bg-[#E8E3D7] text-[#817968]">
                  <ImageIcon className="size-8" />
                </div>
              )}

              <div className="p-4">
                <div className="flex items-start justify-between gap-3">
                  <h3 className="public-heading font-semibold">{prize.name}</h3>

                  <span className="shrink-0 rounded-full bg-[#E8E3D7] px-2.5 py-1 text-xs font-medium text-[#706B60]">
                    Qty: {prize.quantity}
                  </span>
                </div>

                {prize.description && (
                  <p className="public-description mt-2 text-sm leading-6">
                    {prize.description}
                  </p>
                )}

                {prize.fulfillment && (
                  <div className="public-panel mt-4 rounded-lg p-3">
                    <div className="flex items-center justify-between gap-2">
                      <p className="public-heading text-xs font-semibold">
                        Fulfilment
                      </p>
                      <StatusBadge status={prize.fulfillment.status} />
                    </div>

                    {prize.fulfillment.delivery && (
                      <div className="public-muted mt-3 space-y-2 text-xs">
                        <p className="flex items-center gap-2">
                          <Truck className="size-3.5 shrink-0 text-[#1D2D50]" />
                          {readableStatus(prize.fulfillment.delivery.status)}
                        </p>

                        {prize.fulfillment.delivery.courierName && (
                          <p>
                            Courier:{" "}
                            <span className="public-text font-medium">
                              {prize.fulfillment.delivery.courierName}
                            </span>
                          </p>
                        )}

                        {prize.fulfillment.delivery.trackingNumber && (
                          <p>
                            Tracking number:{" "}
                            <span className="public-heading font-semibold">
                              {prize.fulfillment.delivery.trackingNumber}
                            </span>
                          </p>
                        )}

                        {prize.fulfillment.delivery.trackingUrl && (
                          <a
                            href={prize.fulfillment.delivery.trackingUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="public-link inline-flex font-semibold underline-offset-4 hover:underline"
                          >
                            Track delivery
                          </a>
                        )}

                        {prize.fulfillment.delivery.estimatedAt && (
                          <p>
                            Estimated delivery:{" "}
                            <span className="public-text font-medium">
                              {formatDate(
                                prize.fulfillment.delivery.estimatedAt,
                              )}
                            </span>
                          </p>
                        )}

                        {prize.fulfillment.delivery.updates.length > 0 && (
                          <div className="mt-4 border-t border-[#C8C0B0] pt-3">
                            <p className="public-heading mb-3 text-xs font-semibold">
                              Delivery updates
                            </p>

                            <div className="space-y-3">
                              {prize.fulfillment.delivery.updates.map(
                                (update, index) => (
                                  <div
                                    key={`${update.createdAt}-${index}`}
                                    className="flex gap-2"
                                  >
                                    <div className="mt-1 size-2 shrink-0 rounded-full bg-[#1D2D50]" />

                                    <div className="min-w-0">
                                      <p className="public-text text-xs font-semibold">
                                        {update.title ||
                                          readableStatus(update.status)}
                                      </p>

                                      {update.description && (
                                        <p className="public-description mt-1 text-xs leading-5">
                                          {update.description}
                                        </p>
                                      )}

                                      {update.location && (
                                        <p className="public-muted-secondary mt-1 text-xs">
                                          Location: {update.location}
                                        </p>
                                      )}

                                      <p className="public-muted-secondary mt-1 text-[11px]">
                                        {formatDate(update.createdAt)}
                                      </p>
                                    </div>
                                  </div>
                                ),
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
