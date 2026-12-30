"use client";

import { useRef, useState } from "react";
import { generateReactHelpers } from "@uploadthing/react";
import type { OurFileRouter } from "@/src/app/api/uploadthing/core";
import { createUploadedFileAssetAction } from "@/src/actions/files/createFileAssetFromUpload";
import { deleteUploadedFileAction } from "@/src/actions/files/deleteFileOnupload";
import { deleteFanReceiptAction } from "@/src/actions/files/deleteFanReceipt";
import {
  FileText,
  Image as ImageIcon,
  Loader2,
  Paperclip,
  Trash2,
  Upload,
} from "lucide-react";
import { toast } from "sonner";

const { useUploadThing } = generateReactHelpers<OurFileRouter>();

export type UploadedAsset = {
  id: string;
  key: string;
  url: string;
  name: string;
  size: number;
  type: string;
};

type UploadEndpoint = "photoManager" | "fanReceipt";

type FileUploadProps = {
  endpoint: UploadEndpoint;
  onUploadComplete: (files: UploadedAsset[]) => void;
  onRemove?: (file: UploadedAsset) => void;
  initialFiles?: UploadedAsset[];
  multiple?: boolean;
  maxFiles?: number;
  disabled?: boolean;
  label?: string;
  description?: string;
};

export default function FileUpload({
  endpoint,
  onUploadComplete,
  onRemove,
  initialFiles = [],
  multiple,
  maxFiles,
  disabled = false,
  label = "Upload files",
  description,
}: FileUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [files, setFiles] = useState<UploadedAsset[]>(initialFiles);
  const [isDeleting, setIsDeleting] = useState<string | null>(null);

  const isAdmin = endpoint === "photoManager";
  const allowMultiple = multiple ?? isAdmin;
  const fileLimit = maxFiles ?? (isAdmin ? 5 : 1);

  const { startUpload, isUploading } = useUploadThing(endpoint);

  const acceptedTypes = isAdmin
    ? "image/jpeg,image/png,image/webp"
    : "image/jpeg,image/png,application/pdf";

  const handleUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = Array.from(event.target.files ?? []);

    if (!selectedFiles.length) return;

    const remainingSlots = fileLimit - files.length;

    if (remainingSlots <= 0) {
      toast.error(`You can upload a maximum of ${fileLimit} files.`);
      event.target.value = "";
      return;
    }

    if (selectedFiles.length > remainingSlots) {
      toast.error(`You can upload ${remainingSlots} more file(s).`);
      event.target.value = "";
      return;
    }

    try {
      const uploadedFiles = await startUpload(
        allowMultiple ? selectedFiles : selectedFiles.slice(0, 1),
      );

      if (!uploadedFiles?.length) {
        event.target.value = "";
        return;
      }

      const savedAssets: UploadedAsset[] = [];

      for (const uploaded of uploadedFiles) {
        if (isAdmin) {
          const result = await createUploadedFileAssetAction({
            key: uploaded.key,
            url: uploaded.ufsUrl,
            name: uploaded.name,
            size: uploaded.size,
            type: uploaded.type,
          });

          if ("error" in result) {
            toast.error(result.error);
            continue;
          }

          savedAssets.push(result.asset);
          continue;
        }

        const serverData = uploaded.serverData;

        if (
          !serverData ||
          !("assetId" in serverData) ||
          typeof serverData.assetId !== "string"
        ) {
          toast.error(`Unable to save ${uploaded.name}.`);
          continue;
        }

        savedAssets.push({
          id: serverData.assetId,
          key: uploaded.key,
          url: uploaded.ufsUrl,
          name: uploaded.name,
          size: uploaded.size,
          type: uploaded.type,
        });
      }

      if (savedAssets.length) {
        setFiles((current) => [...current, ...savedAssets]);
        onUploadComplete(savedAssets);
        toast.success(
          savedAssets.length === 1
            ? "File uploaded successfully."
            : `${savedAssets.length} files uploaded successfully.`,
        );
      }
    } catch {
      toast.error("Unable to upload files. Please try again.");
    } finally {
      event.target.value = "";
    }
  };

  const handleRemove = async (file: UploadedAsset) => {
    setIsDeleting(file.id);

    try {
      const result = isAdmin
        ? await deleteUploadedFileAction(file.key)
        : await deleteFanReceiptAction(file.id);

      if ("error" in result) {
        toast.error(result.error);
        return;
      }

      setFiles((current) => current.filter((item) => item.id !== file.id));
      onRemove?.(file);
      toast.success("File removed successfully.");
    } catch {
      toast.error("Unable to remove this file. Please try again.");
    } finally {
      setIsDeleting(null);
    }
  };

  const canUpload = files.length < fileLimit && !disabled && !isUploading;

  return (
    <div className="space-y-3">
      <div>
        <p className="text-sm font-medium">{label}</p>
        {description && (
          <p className="mt-1 text-xs text-muted-foreground">{description}</p>
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept={acceptedTypes}
        multiple={allowMultiple}
        disabled={!canUpload}
        onChange={handleUpload}
        className="hidden"
      />

      <button
        type="button"
        disabled={!canUpload}
        onClick={() => inputRef.current?.click()}
        className="flex w-full flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-border bg-muted/30 px-4 py-6 text-center transition-colors hover:bg-muted/60 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {isUploading ? (
          <Loader2 className="size-6 animate-spin text-muted-foreground" />
        ) : (
          <Upload className="size-6 text-muted-foreground" />
        )}

        <span className="text-sm font-medium">
          {isUploading ? "Uploading files..." : "Click to upload"}
        </span>

        <span className="text-xs text-muted-foreground">
          {isAdmin
            ? "PNG, JPG or WebP · Maximum 4MB per image"
            : "PNG, JPG or PDF · Maximum 4MB per file"}
        </span>
      </button>

      {files.length > 0 && (
        <div className="space-y-2">
          {files.map((file) => {
            const isImage = file.type.startsWith("image/");

            return (
              <div
                key={file.id}
                className="flex items-center gap-3 rounded-lg border bg-background p-3"
              >
                {isImage ? (
                  <a
                    href={file.url}
                    target="_blank"
                    rel="noreferrer"
                    className="size-12 shrink-0 overflow-hidden rounded-md bg-muted"
                  >
                    <img
                      src={file.url}
                      alt={file.name}
                      className="size-full object-cover"
                    />
                  </a>
                ) : (
                  <div className="flex size-12 shrink-0 items-center justify-center rounded-md bg-muted">
                    <FileText className="size-5 text-muted-foreground" />
                  </div>
                )}

                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{file.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {(file.size / 1024 / 1024).toFixed(2)} MB
                  </p>
                </div>

                <button
                  type="button"
                  disabled={isDeleting === file.id || disabled}
                  onClick={() => handleRemove(file)}
                  aria-label={`Remove ${file.name}`}
                  className="rounded-md p-2 text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {isDeleting === file.id ? (
                    <Loader2 className="size-4 animate-spin" />
                  ) : (
                    <Trash2 className="size-4" />
                  )}
                </button>
              </div>
            );
          })}
        </div>
      )}

      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <span className="flex items-center gap-1">
          {isAdmin ? (
            <ImageIcon className="size-3.5" />
          ) : (
            <Paperclip className="size-3.5" />
          )}
          {files.length} of {fileLimit} files
        </span>
      </div>
    </div>
  );
}
