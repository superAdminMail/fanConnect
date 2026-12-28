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
    <section className="mt-6 rounded-2xl border border-emerald-100 bg-white p-6 shadow-sm sm:p-8">
      <div className="flex items-center gap-3">
        <div className="flex size-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
          <Gift className="size-5" />
        </div>

        <div>
          <h2 className="font-bold">Your winning prizes</h2>
          <p className="mt-1 text-xs text-gray-500">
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
              className="overflow-hidden rounded-xl border border-gray-100"
            >
              {images.length > 0 ? (
                <div
                  className={
                    images.length === 1
                      ? "bg-gray-50"
                      : "grid grid-cols-2 gap-1 bg-gray-50"
                  }
                >
                  {images.length > 0 ? (
                    <div className="bg-gray-50 p-2">
                      <FanImagePreview
                        images={images.map((image, index) => ({
                          id: image.id,
                          url: image.url,
                          name: `Item ${index + 1}`,
                        }))}
                      />
                    </div>
                  ) : (
                    <div className="flex h-32 items-center justify-center bg-gray-50 text-gray-300">
                      <ImageIcon className="size-8" />
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex h-32 items-center justify-center bg-gray-50 text-gray-300">
                  <ImageIcon className="size-8" />
                </div>
              )}

              <div className="p-4">
                <div className="flex items-start justify-between gap-3">
                  <h3 className="font-semibold">{prize.name}</h3>

                  <span className="text-xs text-gray-500">
                    Qty: {prize.quantity}
                  </span>
                </div>

                {prize.description && (
                  <p className="mt-2 text-sm leading-6 text-gray-500">
                    {prize.description}
                  </p>
                )}

                {prize.fulfillment && (
                  <div className="mt-4 rounded-lg bg-gray-50 p-3">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-semibold">Fulfilment</p>
                      <StatusBadge status={prize.fulfillment.status} />
                    </div>

                    {prize.fulfillment.delivery && (
                      <div className="mt-3 space-y-2 text-xs text-gray-500">
                        <p className="flex items-center gap-2">
                          <Truck className="size-3.5" />
                          {readableStatus(prize.fulfillment.delivery.status)}
                        </p>

                        {prize.fulfillment.delivery.courierName && (
                          <p>
                            Courier: {prize.fulfillment.delivery.courierName}
                          </p>
                        )}

                        {prize.fulfillment.delivery.trackingNumber && (
                          <p>
                            Tracking number:{" "}
                            <span className="font-semibold text-gray-700">
                              {prize.fulfillment.delivery.trackingNumber}
                            </span>
                          </p>
                        )}

                        {prize.fulfillment.delivery.trackingUrl && (
                          <a
                            href={prize.fulfillment.delivery.trackingUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex font-semibold text-violet-600 hover:underline"
                          >
                            Track delivery
                          </a>
                        )}

                        {prize.fulfillment.delivery.estimatedAt && (
                          <p>
                            Estimated delivery:{" "}
                            {formatDate(prize.fulfillment.delivery.estimatedAt)}
                          </p>
                        )}

                        {prize.fulfillment.delivery.updates.length > 0 && (
                          <div className="mt-4 border-t border-gray-200 pt-3">
                            <p className="mb-3 text-xs font-semibold text-gray-700">
                              Delivery updates
                            </p>

                            <div className="space-y-3">
                              {prize.fulfillment.delivery.updates.map(
                                (update, index) => (
                                  <div
                                    key={`${update.createdAt}-${index}`}
                                    className="flex gap-2"
                                  >
                                    <div className="mt-1 size-2 shrink-0 rounded-full bg-violet-500" />

                                    <div className="min-w-0">
                                      <p className="text-xs font-semibold text-gray-700">
                                        {update.title ||
                                          readableStatus(update.status)}
                                      </p>

                                      {update.description && (
                                        <p className="mt-1 text-xs leading-5 text-gray-500">
                                          {update.description}
                                        </p>
                                      )}

                                      {update.location && (
                                        <p className="mt-1 text-xs text-gray-400">
                                          Location: {update.location}
                                        </p>
                                      )}

                                      <p className="mt-1 text-[11px] text-gray-400">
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
