"use client";

import { useActionState, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { UploadButton } from "@/src/utils/uploadthing";
import { updateCampaignAction } from "@/src/actions/admin/campaigns/update-campaign";
import {
  deleteCampaignImageAction,
  deleteFileAction,
} from "@/src/actions/files/deleteFileOnupload";
import type { UpdateCampaignActionState } from "@/src/lib/types/actions";
import type {
  AdminCampaignEditDTO,
  AdminCampaignGalleryImageDTO,
} from "@/src/lib/types/dto/admin-campaign-edit.dto";
import {
  DEFAULT_CAMPAIGN_EVENT_DETAILS,
  type CampaignEventDetailsDto,
} from "@/src/lib/types/dto/campaign-event";
import type { UploadedCampaignFile } from "@/src/lib/zodValidations/create-campaign";
import EventDetailsSection from "./EventDetailsSection";

type UpdateCampaignFormProps = {
  initialData: AdminCampaignEditDTO;
};

type CampaignGalleryImage = AdminCampaignGalleryImageDTO | UploadedCampaignFile;

const initialState: UpdateCampaignActionState = {
  status: "idle",
  message: "",
};

const toDateInputValue = (value: string | null) =>
  value ? new Date(value).toISOString().slice(0, 16) : "";

const serializeFile = (file: UploadedCampaignFile | null) =>
  file
    ? {
        key: file.key,
        url: file.url,
        name: file.name,
        size: file.size,
        type: file.type,
      }
    : null;

export function UpdateCampaignForm({ initialData }: UpdateCampaignFormProps) {
  const router = useRouter();

  const [state, formAction, isPending] = useActionState(
    updateCampaignAction.bind(null, initialData.id),
    initialState,
  );

  const [coverImage, setCoverImage] = useState<UploadedCampaignFile | null>(
    initialData.coverImage,
  );

  const [ogImage, setOgImage] = useState<UploadedCampaignFile | null>(
    initialData.ogImage,
  );

  const [galleryImages, setGalleryImages] = useState<CampaignGalleryImage[]>(
    initialData.galleryImages,
  );

  const [eventDetails, setEventDetails] = useState<CampaignEventDetailsDto>(
    initialData.eventDetails ?? DEFAULT_CAMPAIGN_EVENT_DETAILS,
  );

  const [removingImageKey, setRemovingImageKey] = useState<string | null>(null);

  useEffect(() => {
    if (state.status === "success") {
      toast.success(state.message);
      router.push("/account/dashboard/admin/campaigns");
      router.refresh();
    }

    if (state.status === "error") {
      toast.error(state.message);
    }
  }, [state, router]);

  const isEvent = initialData.type === "EVENT";

  const removeGalleryImage = async (image: CampaignGalleryImage) => {
    if (removingImageKey) return;

    setRemovingImageKey(image.key);

    try {
      const result =
        "campaignImageId" in image
          ? await deleteCampaignImageAction(image.campaignImageId)
          : await deleteFileAction(image.key);

      if ("error" in result) {
        toast.error(result.error);
        return;
      }

      setGalleryImages((current) =>
        current.filter((item) => item.key !== image.key),
      );

      toast.success("Gallery image removed successfully.");
    } catch {
      toast.error("Unable to remove the gallery image.");
    } finally {
      setRemovingImageKey(null);
    }
  };

  const uploadGalleryImages = (
    files: {
      key: string;
      url: string;
      name: string;
      size: number;
      type: string;
    }[],
  ) => {
    const availableSlots = 10 - galleryImages.length;

    const acceptedFiles = files.slice(0, availableSlots);

    const uploadedImages: UploadedCampaignFile[] = acceptedFiles.map(
      (file) => ({
        key: file.key,
        url: file.url,
        name: file.name,
        size: file.size,
        type: file.type,
      }),
    );

    setGalleryImages((current) => [...current, ...uploadedImages]);

    if (files.length > availableSlots) {
      toast.info(`Only ${availableSlots} additional image(s) could be added.`);
    }
  };

  return (
    <form action={formAction} className="space-y-8">
      <input
        type="hidden"
        name="coverImage"
        value={JSON.stringify(serializeFile(coverImage))}
      />

      <input
        type="hidden"
        name="ogImage"
        value={JSON.stringify(serializeFile(ogImage))}
      />

      <input
        type="hidden"
        name="galleryImages"
        value={JSON.stringify(
          galleryImages.map((image) => serializeFile(image)),
        )}
      />

      {isEvent && (
        <input
          type="hidden"
          name="eventDetails"
          value={JSON.stringify(eventDetails)}
        />
      )}

      <section className="space-y-5 rounded-xl border p-5">
        <div>
          <h2 className="text-lg font-semibold">Campaign information</h2>
          <p className="text-sm text-muted-foreground">
            Update the main details of this campaign.
          </p>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium">Campaign type</label>
          <input
            value={initialData.type}
            disabled
            className="w-full rounded-md border bg-muted px-3 py-2 text-sm"
          />
          <p className="text-xs text-muted-foreground">
            Campaign type cannot be changed after creation.
          </p>
        </div>

        <div className="space-y-2">
          <label htmlFor="title" className="text-sm font-medium">
            Campaign title
          </label>
          <input
            id="title"
            name="title"
            defaultValue={initialData.title}
            required
            className="w-full rounded-md border px-3 py-2 text-sm"
          />
          {state.fieldErrors?.title?.[0] && (
            <p className="text-sm text-destructive">
              {state.fieldErrors.title[0]}
            </p>
          )}
        </div>

        <div className="space-y-2">
          <label htmlFor="description" className="text-sm font-medium">
            Description
          </label>
          <textarea
            id="description"
            name="description"
            defaultValue={initialData.description ?? ""}
            rows={5}
            className="w-full rounded-md border px-3 py-2 text-sm"
          />
          {state.fieldErrors?.description?.[0] && (
            <p className="text-sm text-destructive">
              {state.fieldErrors.description[0]}
            </p>
          )}
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          <div className="space-y-2">
            <label htmlFor="startsAt" className="text-sm font-medium">
              Campaign starts
            </label>
            <input
              id="startsAt"
              name="startsAt"
              type="datetime-local"
              defaultValue={toDateInputValue(initialData.startsAt)}
              className="w-full rounded-md border px-3 py-2 text-sm"
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="endsAt" className="text-sm font-medium">
              Campaign ends
            </label>
            <input
              id="endsAt"
              name="endsAt"
              type="datetime-local"
              defaultValue={toDateInputValue(initialData.endsAt)}
              className="w-full rounded-md border px-3 py-2 text-sm"
            />
          </div>
        </div>
      </section>

      {isEvent && (
        <section className="space-y-5 rounded-xl border p-5">
          <div>
            <h2 className="text-lg font-semibold">Event details</h2>
            <p className="text-sm text-muted-foreground">
              Update the event schedule, venue, and fan support settings.
            </p>
          </div>

          <EventDetailsSection
            value={eventDetails}
            onChange={setEventDetails}
          />
        </section>
      )}

      <section className="space-y-5 rounded-xl border p-5">
        <div>
          <h2 className="text-lg font-semibold">Campaign images</h2>
          <p className="text-sm text-muted-foreground">
            Manage the cover image, social sharing image, and gallery.
          </p>
        </div>

        <ImageUploadField
          label="Cover image"
          image={coverImage}
          onChange={setCoverImage}
        />

        <ImageUploadField
          label="Social sharing image"
          image={ogImage}
          onChange={setOgImage}
        />

        <div className="space-y-3">
          <label className="text-sm font-medium">Gallery images</label>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {galleryImages.map((image) => (
              <div key={image.key} className="space-y-2 rounded-lg border p-2">
                <img
                  src={image.url}
                  alt={image.name}
                  className="h-36 w-full rounded-md object-cover"
                />

                <p className="truncate text-xs text-muted-foreground">
                  {image.name}
                </p>

                <button
                  type="button"
                  disabled={removingImageKey === image.key}
                  onClick={() => removeGalleryImage(image)}
                  className="text-sm text-destructive hover:underline disabled:opacity-50"
                >
                  {removingImageKey === image.key
                    ? "Removing..."
                    : "Remove from gallery"}
                </button>
              </div>
            ))}
          </div>

          {galleryImages.length < 10 && (
            <UploadButton
              endpoint="campaignImages"
              onClientUploadComplete={(files) => {
                uploadGalleryImages(files);
              }}
              onUploadError={(error) => {
                toast.error(error.message);
              }}
            />
          )}

          <p className="text-xs text-muted-foreground">
            You can add up to 10 gallery images.
          </p>
        </div>
      </section>

      <section className="space-y-5 rounded-xl border p-5">
        <div>
          <h2 className="text-lg font-semibold">SEO metadata</h2>
          <p className="text-sm text-muted-foreground">
            Configure how search engines display this campaign.
          </p>
        </div>

        <TextField
          label="SEO title"
          name="seoTitle"
          defaultValue={initialData.seoTitle ?? ""}
        />

        <TextAreaField
          label="SEO description"
          name="seoDescription"
          defaultValue={initialData.seoDescription ?? ""}
        />
      </section>

      <section className="space-y-5 rounded-xl border p-5">
        <div>
          <h2 className="text-lg font-semibold">Social sharing metadata</h2>
          <p className="text-sm text-muted-foreground">
            Configure the title and description used when the campaign is shared
            on social platforms.
          </p>
        </div>

        <TextField
          label="Social title"
          name="socialTitle"
          defaultValue={initialData.socialTitle ?? ""}
        />

        <TextAreaField
          label="Social description"
          name="socialDescription"
          defaultValue={initialData.socialDescription ?? ""}
        />
      </section>

      {state.message && state.status === "error" && (
        <p className="text-sm text-destructive">{state.message}</p>
      )}

      <div className="flex flex-wrap justify-end gap-3">
        <button
          type="button"
          onClick={() => router.back()}
          disabled={isPending || removingImageKey !== null}
          className="rounded-md border px-5 py-2 text-sm font-medium"
        >
          Cancel
        </button>

        <button
          type="submit"
          disabled={isPending || removingImageKey !== null}
          className="rounded-md bg-primary px-5 py-2 text-sm font-medium text-primary-foreground disabled:opacity-50"
        >
          {isPending ? "Saving changes..." : "Save changes"}
        </button>
      </div>
    </form>
  );
}

type ImageUploadFieldProps = {
  label: string;
  image: UploadedCampaignFile | null;
  onChange: (image: UploadedCampaignFile | null) => void;
};

function ImageUploadField({ label, image, onChange }: ImageUploadFieldProps) {
  return (
    <div className="space-y-3">
      <label className="text-sm font-medium">{label}</label>

      {image && (
        <div className="max-w-sm space-y-2 rounded-lg border p-2">
          <img
            src={image.url}
            alt={image.name}
            className="h-40 w-full rounded-md object-cover"
          />

          <p className="truncate text-xs text-muted-foreground">{image.name}</p>

          <button
            type="button"
            onClick={() => onChange(null)}
            className="text-sm text-destructive hover:underline"
          >
            Remove image
          </button>
        </div>
      )}

      <UploadButton
        endpoint="campaignImages"
        onClientUploadComplete={(files) => {
          const file = files[0];

          if (!file) return;

          onChange({
            key: file.key,
            url: file.url,
            name: file.name,
            size: file.size,
            type: file.type,
          });
        }}
        onUploadError={(error) => {
          toast.error(error.message);
        }}
      />
    </div>
  );
}

type TextFieldProps = {
  label: string;
  name: string;
  defaultValue: string;
};

function TextField({ label, name, defaultValue }: TextFieldProps) {
  return (
    <div className="space-y-2">
      <label htmlFor={name} className="text-sm font-medium">
        {label}
      </label>
      <input
        id={name}
        name={name}
        defaultValue={defaultValue}
        className="w-full rounded-md border px-3 py-2 text-sm"
      />
    </div>
  );
}

type TextAreaFieldProps = {
  label: string;
  name: string;
  defaultValue: string;
};

function TextAreaField({ label, name, defaultValue }: TextAreaFieldProps) {
  return (
    <div className="space-y-2">
      <label htmlFor={name} className="text-sm font-medium">
        {label}
      </label>
      <textarea
        id={name}
        name={name}
        defaultValue={defaultValue}
        rows={3}
        className="w-full rounded-md border px-3 py-2 text-sm"
      />
    </div>
  );
}
