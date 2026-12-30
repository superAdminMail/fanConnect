"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight, Image as ImageIcon } from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/src/components/ui/dialog";

export type FanPreviewImage = {
  id: string;
  url: string;
  name?: string;
};

type FanImagePreviewProps = {
  images: FanPreviewImage[];
  emptyMessage?: string;
};

export default function FanImagePreview({
  images,
  emptyMessage,
}: FanImagePreviewProps) {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  const hasImages = images.length > 0;
  const selectedImage = selectedIndex !== null ? images[selectedIndex] : null;

  function closePreview() {
    setSelectedIndex(null);
  }

  function showPrevious() {
    if (selectedIndex === null || images.length <= 1) return;

    setSelectedIndex(
      selectedIndex === 0 ? images.length - 1 : selectedIndex - 1,
    );
  }

  function showNext() {
    if (selectedIndex === null || images.length <= 1) return;

    setSelectedIndex(
      selectedIndex === images.length - 1 ? 0 : selectedIndex + 1,
    );
  }

  if (!hasImages) {
    if (!emptyMessage) return null;

    return (
      <div className="flex h-32 items-center justify-center rounded-lg border border-dashed border-[#C8C0B0] bg-[#E8E3D7] text-sm text-[#817968]">
        <ImageIcon className="mr-2 size-5" />
        {emptyMessage}
      </div>
    );
  }

  return (
    <>
      <div
        className={
          images.length === 1
            ? "grid grid-cols-1"
            : "grid grid-cols-2 gap-2 sm:grid-cols-3"
        }
      >
        {images.map((image, index) => (
          <button
            key={image.id}
            type="button"
            onClick={() => setSelectedIndex(index)}
            className="group relative min-w-0 overflow-hidden rounded-lg border border-[#C8C0B0] bg-[#E8E3D7] text-left"
            aria-label={`View ${image.name || `Item ${index + 1}`}`}
          >
            <img
              src={image.url}
              alt={image.name || `Item ${index + 1}`}
              className={`w-full object-cover transition duration-300 group-hover:scale-105 ${
                images.length === 1 ? "max-h-80 min-h-48" : "h-36 sm:h-40"
              }`}
            />

            <span className="absolute bottom-2 left-2 max-w-[70%] truncate rounded-full bg-[#1D2D50]/85 px-3 py-1 text-xs font-medium text-[#F5F2EB]">
              {image.name || `Item ${index + 1}`}
            </span>

            <span className="absolute bottom-2 right-2 rounded-full bg-[#1D2D50]/85 px-2 py-1 text-[10px] font-medium text-[#F5F2EB] transition group-hover:bg-[#1D2D50]">
              View image
            </span>
          </button>
        ))}
      </div>

      <Dialog
        open={selectedIndex !== null}
        onOpenChange={(open) => {
          if (!open) closePreview();
        }}
      >
        <DialogContent className="max-h-[95vh] overflow-hidden border border-[#C8C0B0] bg-[#25251F] p-0 text-[#F5F2EB] sm:max-w-4xl">
          <DialogHeader className="absolute left-4 right-14 top-4 z-10">
            <DialogTitle className="text-sm font-semibold text-[#F5F2EB]">
              {selectedImage?.name ||
                (selectedIndex !== null
                  ? `Item ${selectedIndex + 1}`
                  : "Image preview")}
            </DialogTitle>
            <DialogDescription className="text-xs text-[#E8E3D7]/70">
              {selectedIndex !== null
                ? `${selectedIndex + 1} of ${images.length}`
                : ""}
            </DialogDescription>
          </DialogHeader>

          <div className="relative flex min-h-[50vh] items-center justify-center bg-[#25251F] p-4 pt-16">
            {selectedImage && (
              <img
                src={selectedImage.url}
                alt={selectedImage.name || `Item ${(selectedIndex ?? 0) + 1}`}
                className="max-h-[75vh] max-w-full rounded-md object-contain"
              />
            )}

            {images.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={showPrevious}
                  aria-label="Previous image"
                  className="absolute left-3 top-1/2 flex size-10 -translate-y-1/2 items-center justify-center rounded-full border border-[#E8E3D7]/20 bg-[#E8E3D7]/10 text-[#F5F2EB] transition hover:bg-[#E8E3D7]/25"
                >
                  <ChevronLeft className="size-6" />
                </button>

                <button
                  type="button"
                  onClick={showNext}
                  aria-label="Next image"
                  className="absolute right-3 top-1/2 flex size-10 -translate-y-1/2 items-center justify-center rounded-full border border-[#E8E3D7]/20 bg-[#E8E3D7]/10 text-[#F5F2EB] transition hover:bg-[#E8E3D7]/25"
                >
                  <ChevronRight className="size-6" />
                </button>
              </>
            )}
          </div>

          {images.length > 1 && (
            <div className="flex items-center justify-center gap-2 pb-4">
              {images.map((image, index) => (
                <button
                  key={image.id}
                  type="button"
                  onClick={() => setSelectedIndex(index)}
                  aria-label={`View Item ${index + 1}`}
                  className={`size-2 rounded-full transition ${
                    selectedIndex === index
                      ? "bg-[#E8E3D7]"
                      : "bg-[#E8E3D7]/35 hover:bg-[#E8E3D7]/70"
                  }`}
                />
              ))}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
