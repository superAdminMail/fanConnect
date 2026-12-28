"use client";

import type { ImagePreview } from "./tracking-shared";

type ImagePreviewDialogProps = {
  image: ImagePreview | null;
  onClose: () => void;
};

export default function ImagePreviewDialog({
  image,
  onClose,
}: ImagePreviewDialogProps) {
  if (!image) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Image preview"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-2xl overflow-hidden rounded-2xl bg-white p-3"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="mb-3 flex items-center justify-between gap-3">
          <p className="truncate text-sm font-semibold">{image.name}</p>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg px-3 py-1.5 text-sm text-gray-500 hover:bg-gray-100"
          >
            Close
          </button>
        </div>

        <img
          src={image.url}
          alt={image.name}
          className="max-h-[75vh] w-full rounded-lg object-contain"
        />
      </div>
    </div>
  );
}
