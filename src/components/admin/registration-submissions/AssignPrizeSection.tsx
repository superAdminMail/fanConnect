"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { toast } from "sonner";
import { UploadButton } from "@/src/utils/uploadthing";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/src/components/ui/dialog";
import { Button } from "@/src/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/src/components/ui/select";
import { Input } from "@/src/components/ui/input";
import { Textarea } from "@/src/components/ui/textarea";

import { deleteUploadedFileAction } from "@/src/actions/files/deleteFileOnupload";
import { deleteFileAction } from "@/src/actions/files/deleteFileOnupload";
import { assignSubmissionPrizeAction } from "@/src/actions/admin/Registration-submissions/reviewRegistrationSubmissions";
import { createUploadedFileAssetAction } from "@/src/actions/files/createFileAssetFromUpload";

import type { AdminSubmissionDTO } from "@/src/lib/types/dto/admin-submissions.dto";
import {
  PRIZE_TYPE_OPTIONS,
  type PrizeTypeDTO,
} from "@/src/lib/types/dto/prize.dto";

type UploadedPrizeImage = {
  assetId: string;
  key: string;
  url: string;
  name: string;
  size: number;
  type: string;
};

type UploadFile = {
  key: string;
  url: string;
  name: string;
  size: number;
  type: string;
};

type AssignPrizeSectionProps = {
  open: boolean;
  submission: AdminSubmissionDTO | null;
  onOpenChange: (open: boolean) => void;
  onSuccess: (message: string) => void;
};

const MAX_PRIZE_IMAGES = 5;

export function AssignPrizeSection({
  open,
  submission,
  onOpenChange,
  onSuccess,
}: AssignPrizeSectionProps) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [quantity, setQuantity] = useState("1");
  const [type, setType] = useState<PrizeTypeDTO>("OTHER_PHYSICAL");
  const [images, setImages] = useState<UploadedPrizeImage[]>([]);
  const [isRemoving, setIsRemoving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [isPending, startTransition] = useTransition();

  const imagesRef = useRef<UploadedPrizeImage[]>([]);
  const assignedRef = useRef(false);
  const cleanupRef = useRef(false);

  useEffect(() => {
    imagesRef.current = images;
  }, [images]);

  const resetForm = () => {
    setName("");
    setDescription("");
    setType("OTHER_PHYSICAL");
    setQuantity("1");
    setImages([]);
    imagesRef.current = [];
    assignedRef.current = false;
    cleanupRef.current = false;
  };

  const cleanupImages = async () => {
    if (assignedRef.current || cleanupRef.current) return;

    cleanupRef.current = true;

    const uploadedImages = [...imagesRef.current];
    const failedImages: UploadedPrizeImage[] = [];

    for (const image of uploadedImages) {
      const result = await deleteUploadedFileAction(image.key);

      if ("error" in result) {
        failedImages.push(image);
        toast.error(`Could not clean up ${image.name}: ${result.error}`);
      }
    }

    imagesRef.current = failedImages;
    setImages(failedImages);
    cleanupRef.current = failedImages.length > 0;
  };

  const handleOpenChange = async (nextOpen: boolean) => {
    if (isPending || isRemoving || isUploading) return;

    if (!nextOpen) {
      await cleanupImages();

      if (imagesRef.current.length > 0) {
        toast.error("Some uploaded images could not be removed.");
        return;
      }

      resetForm();
    }

    onOpenChange(nextOpen);
  };

  const handleUploadComplete = async (files: UploadFile[]) => {
    if (!files.length) {
      toast.error("No images were uploaded.");
      return;
    }

    const remainingSlots = MAX_PRIZE_IMAGES - imagesRef.current.length;

    if (remainingSlots <= 0) {
      for (const file of files) {
        await deleteFileAction(file.key);
      }

      toast.error(`You can upload a maximum of ${MAX_PRIZE_IMAGES} images.`);
      return;
    }

    setIsUploading(true);

    const acceptedFiles = files.slice(0, remainingSlots);
    const excessFiles = files.slice(remainingSlots);

    for (const file of excessFiles) {
      await deleteFileAction(file.key);
    }

    if (excessFiles.length) {
      toast.warning(
        `Only ${remainingSlots} more image(s) can be added. Extra uploads were discarded.`,
      );
    }

    const registeredImages: UploadedPrizeImage[] = [];

    try {
      for (const file of acceptedFiles) {
        const result = await createUploadedFileAssetAction({
          key: file.key,
          url: file.url,
          name: file.name,
          size: file.size,
          type: file.type,
        });

        if ("error" in result) {
          await deleteFileAction(file.key);
          toast.error(`${file.name}: ${result.error}`);
          continue;
        }

        registeredImages.push({
          assetId: result.asset.id,
          key: result.asset.key,
          url: result.asset.url,
          name: result.asset.name,
          size: result.asset.size,
          type: result.asset.type,
        });
      }

      const updatedImages = [...imagesRef.current, ...registeredImages];

      imagesRef.current = updatedImages;
      setImages(updatedImages);

      if (registeredImages.length) {
        toast.success(`${registeredImages.length} prize image(s) uploaded.`);
      }
    } catch {
      for (const image of registeredImages) {
        await deleteUploadedFileAction(image.key);
      }

      toast.error("Unable to register the uploaded images.");
    } finally {
      setIsUploading(false);
    }
  };

  const removeImage = async (image: UploadedPrizeImage) => {
    if (isRemoving || isPending || isUploading) return;

    setIsRemoving(true);

    try {
      const result = await deleteUploadedFileAction(image.key);

      if ("error" in result) {
        toast.error(result.error);
        return;
      }

      const updatedImages = imagesRef.current.filter(
        (item) => item.assetId !== image.assetId,
      );

      imagesRef.current = updatedImages;
      setImages(updatedImages);

      toast.success("Prize image removed.");
    } catch {
      toast.error("Unable to remove the prize image.");
    } finally {
      setIsRemoving(false);
    }
  };

  const assignPrize = () => {
    if (!submission) return;

    const trimmedName = name.trim();
    const parsedQuantity = Number(quantity);

    if (!trimmedName) {
      toast.error("Enter a prize name.");
      return;
    }

    if (
      !Number.isInteger(parsedQuantity) ||
      parsedQuantity < 1 ||
      parsedQuantity > 1000
    ) {
      toast.error("Quantity must be between 1 and 1000.");
      return;
    }

    startTransition(async () => {
      const result = await assignSubmissionPrizeAction({
        submissionId: submission.id,
        name: trimmedName,
        description: description.trim() || undefined,
        type,
        quantity: parsedQuantity,
        imageFileAssetIds: imagesRef.current.map((image) => image.assetId),
      });

      if (!result.success) {
        toast.error(result.message);
        return;
      }

      assignedRef.current = true;
      imagesRef.current = [];

      resetForm();
      onOpenChange(false);
      onSuccess(result.message);
    });
  };

  const isBusy = isPending || isRemoving || isUploading;

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Assign prize</DialogTitle>
          <DialogDescription>
            Assign a physical prize to{" "}
            <span className="font-medium text-foreground">
              {submission
                ? `${submission.fan.firstName} ${submission.fan.lastName}`
                : "this submission"}
            </span>
            .
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-5 py-2">
          <div className="space-y-2">
            <label htmlFor="prize-name" className="text-sm font-medium">
              Prize name
            </label>
            <Input
              id="prize-name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              maxLength={150}
              placeholder="e.g. Exclusive Merchandise Package"
              disabled={isBusy}
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="prize-description" className="text-sm font-medium">
              Description
            </label>
            <Textarea
              id="prize-description"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              maxLength={2000}
              rows={3}
              placeholder="Describe the prize..."
              disabled={isBusy}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <label className="text-sm font-medium">Prize type</label>
              <Select
                value={type}
                onValueChange={(value) => setType(value as PrizeTypeDTO)}
                disabled={isBusy}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select prize type" />
                </SelectTrigger>
                <SelectContent>
                  {PRIZE_TYPE_OPTIONS.map((item) => (
                    <SelectItem key={item.value} value={item.value}>
                      {item.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label htmlFor="prize-quantity" className="text-sm font-medium">
                Quantity
              </label>
              <Input
                id="prize-quantity"
                type="number"
                min={1}
                max={1000}
                step={1}
                value={quantity}
                onChange={(event) => setQuantity(event.target.value)}
                disabled={isBusy}
              />
            </div>
          </div>

          <div className="space-y-3 rounded-lg border p-4">
            <div>
              <p className="text-sm font-medium">Prize images</p>
              <p className="text-xs text-muted-foreground">
                Upload up to {MAX_PRIZE_IMAGES} images showing the prize. This
                is optional.
              </p>
            </div>

            {images.length > 0 && (
              <div
                className={
                  images.length === 1
                    ? "grid grid-cols-1 gap-3"
                    : "grid grid-cols-2 gap-3 sm:grid-cols-3"
                }
              >
                {images.map((image, index) => (
                  <div
                    key={image.assetId}
                    className="group relative overflow-hidden rounded-md border"
                  >
                    <img
                      src={image.url}
                      alt={`Item ${index + 1}`}
                      className="aspect-square w-full object-cover"
                    />

                    <div className="space-y-1 p-2">
                      <p className="text-xs font-medium">Item {index + 1}</p>
                      <p className="text-xs text-muted-foreground">
                        {(image.size / 1024 / 1024).toFixed(2)} MB
                      </p>
                      <button
                        type="button"
                        onClick={() => void removeImage(image)}
                        disabled={isBusy}
                        className="text-xs text-destructive disabled:opacity-50"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {images.length < MAX_PRIZE_IMAGES && (
              <div className="inline-flex items-center rounded-xl bg-slate-800 p-1.5 shadow-sm dark:bg-black">
                <UploadButton
                  endpoint="campaignImages"
                  onUploadBegin={() => setIsUploading(true)}
                  onClientUploadComplete={(files) => {
                    void handleUploadComplete(
                      files.map((file) => ({
                        key: file.key,
                        url: file.url,
                        name: file.name,
                        size: file.size,
                        type: file.type,
                      })),
                    );
                  }}
                  onUploadError={(error) => {
                    setIsUploading(false);
                    toast.error(error.message || "Image upload failed.");
                  }}
                />
              </div>
            )}

            <p className="text-xs text-muted-foreground">
              {images.length} of {MAX_PRIZE_IMAGES} images uploaded.
            </p>
          </div>
        </div>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => void handleOpenChange(false)}
            disabled={isBusy}
          >
            Cancel
          </Button>
          <Button
            type="button"
            onClick={assignPrize}
            disabled={isBusy || !submission}
          >
            {isPending ? "Assigning..." : "Assign prize"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
