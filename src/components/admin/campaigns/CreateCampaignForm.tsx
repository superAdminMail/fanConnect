"use client";

import { useActionState, useEffect, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { UploadButton } from "@/src/utils/uploadthing";

import {
  CAMPAIGN_TYPES,
  type CampaignTypeDto,
} from "@/src/lib/types/dto/campaign";
import {
  DEFAULT_CAMPAIGN_EVENT_DETAILS,
  type CampaignEventDetailsDto,
} from "@/src/lib/types/dto/campaign-event";
import EventDetailsSection from "@/src/components/admin/campaigns/EventDetailsSection";

import type {
  CreateCampaignInput,
  UploadedCampaignFile,
} from "@/src/lib/zodValidations/create-campaign";
import { deleteFileAction } from "@/src/actions/files/deleteFileOnupload";
import { createCampaignAction } from "@/src/actions/admin/campaigns/create-campaign";
import type { CreateCampaignActionState } from "@/src/lib/types/actions";

type FieldErrors = Partial<
  Record<keyof CreateCampaignInput, string[] | undefined>
>;

type FormSectionProps = {
  title: string;
  description?: string;
  children: ReactNode;
};

function FormSection({ title, description, children }: FormSectionProps) {
  return (
    <section className="space-y-5 rounded-xl border bg-card p-5">
      <div className="space-y-1">
        <h2 className="text-base font-semibold">{title}</h2>
        {description && (
          <p className="text-sm text-muted-foreground">{description}</p>
        )}
      </div>
      <div className="space-y-5">{children}</div>
    </section>
  );
}

type FieldProps = {
  label: string;
  htmlFor: string;
  required?: boolean;
  error?: string;
  children: ReactNode;
};

function Field({ label, htmlFor, required, error, children }: FieldProps) {
  return (
    <div className="space-y-2">
      <label htmlFor={htmlFor} className="text-sm font-medium">
        {label}
        {required && <span className="ml-1 text-destructive">*</span>}
      </label>
      {children}
      {error && <p className="text-sm text-destructive">{error}</p>}
    </div>
  );
}

type ImageUploadProps = {
  title: string;
  description: string;
  image: UploadedCampaignFile | null;
  onUpload: (image: UploadedCampaignFile) => void;
  onRemove: () => void;
  isRemoving: boolean;
};

function ImageUpload({
  title,
  description,
  image,
  onUpload,
  onRemove,
  isRemoving,
}: ImageUploadProps) {
  return (
    <div className="space-y-3 rounded-lg border p-4">
      <div>
        <p className="text-sm font-medium">{title}</p>
        <p className="text-xs text-muted-foreground">{description}</p>
      </div>

      {image ? (
        <div className="flex items-center gap-4">
          <img
            src={image.url}
            alt={image.name}
            className="h-20 w-24 rounded-md border object-cover"
          />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium">{image.name}</p>
            <p className="text-xs text-muted-foreground">
              {(image.size / 1024 / 1024).toFixed(2)} MB
            </p>
            <button
              type="button"
              onClick={onRemove}
              disabled={isRemoving}
              className="mt-2 text-sm text-destructive disabled:opacity-50"
            >
              {isRemoving ? "Removing..." : "Remove image"}
            </button>
          </div>
        </div>
      ) : (
        <div className="inline-flex items-center rounded-xl bg-slate-800 p-1.5 shadow-sm dark:bg-black">
          <UploadButton
            endpoint="campaignImages"
            onClientUploadComplete={(files) => {
              const file = files?.[0];

              if (!file) {
                toast.error("No image was uploaded.");
                return;
              }

              onUpload({
                key: file.key,
                url: file.url,
                name: file.name,
                size: file.size,
                type: file.type,
              });
            }}
            onUploadError={(error) => {
              toast.error(error.message || "Image upload failed.");
            }}
          />
        </div>
      )}
    </div>
  );
}

const initialCreateCampaignState: CreateCampaignActionState = {
  status: "idle",
  message: "",
};

export default function CreateCampaignForm() {
  const router = useRouter();

  const [state, formAction, isPending] = useActionState(
    createCampaignAction,
    initialCreateCampaignState,
  );

  const [type, setType] = useState<CampaignTypeDto>(CAMPAIGN_TYPES.GIVEAWAY);

  const [eventDetails, setEventDetails] = useState<CampaignEventDetailsDto>(
    DEFAULT_CAMPAIGN_EVENT_DETAILS,
  );

  const [coverImage, setCoverImage] = useState<UploadedCampaignFile | null>(
    null,
  );

  const [ogImage, setOgImage] = useState<UploadedCampaignFile | null>(null);

  const [galleryImages, setGalleryImages] = useState<UploadedCampaignFile[]>(
    [],
  );

  const [removingKey, setRemovingKey] = useState<string | null>(null);

  const fieldErrors = (state.fieldErrors ?? {}) as FieldErrors;

  const isGiveaway = type === CAMPAIGN_TYPES.GIVEAWAY;
  const isEvent = type === CAMPAIGN_TYPES.EVENT;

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

  const removeImage = async (
    image: UploadedCampaignFile,
    onRemove: () => void,
  ) => {
    if (removingKey) return;

    setRemovingKey(image.key);

    try {
      const result = await deleteFileAction(image.key);

      if ("error" in result) {
        toast.error(result.error);
        return;
      }

      onRemove();
      toast.success("Image removed.");
    } catch {
      toast.error("Unable to remove the image.");
    } finally {
      setRemovingKey(null);
    }
  };

  const addGalleryImages = (files: UploadedCampaignFile[]) => {
    const remainingSlots = 10 - galleryImages.length;
    const acceptedFiles = files.slice(0, remainingSlots);
    const rejectedFiles = files.slice(remainingSlots);

    if (acceptedFiles.length > 0) {
      setGalleryImages((current) => [...current, ...acceptedFiles]);
    }

    if (rejectedFiles.length > 0) {
      toast.error("A campaign can have a maximum of 10 gallery images.");

      void Promise.all(rejectedFiles.map((file) => deleteFileAction(file.key)));
    }
  };

  return (
    <form action={formAction} className="space-y-6">
      <input type="hidden" name="type" value={type} />

      {isEvent && (
        <input
          type="hidden"
          name="eventDetails"
          value={JSON.stringify(eventDetails)}
        />
      )}

      <input
        type="hidden"
        name="coverImage"
        value={JSON.stringify(coverImage)}
      />

      <input type="hidden" name="ogImage" value={JSON.stringify(ogImage)} />

      <input
        type="hidden"
        name="galleryImages"
        value={JSON.stringify(galleryImages)}
      />

      <FormSection
        title="Campaign details"
        description="Choose the campaign type and provide the basic information fans will see."
      >
        <Field label="Campaign type" htmlFor="campaign-type" required>
          <select
            id="campaign-type"
            value={type}
            onChange={(event) => setType(event.target.value as CampaignTypeDto)}
            className="h-10 w-full rounded-md border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-ring"
          >
            <option value={CAMPAIGN_TYPES.GIVEAWAY}>Giveaway</option>
            <option value={CAMPAIGN_TYPES.EVENT}>Event</option>
          </select>
        </Field>

        <Field
          label="Campaign title"
          htmlFor="title"
          required
          error={fieldErrors.title?.[0]}
        >
          <input
            id="title"
            name="title"
            type="text"
            required
            minLength={3}
            maxLength={150}
            placeholder={
              isGiveaway
                ? "e.g. Exclusive Fan Giveaway"
                : "e.g. 2027 World Tour"
            }
            className="h-10 w-full rounded-md border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-ring"
          />
        </Field>

        <Field
          label="Description"
          htmlFor="description"
          error={fieldErrors.description?.[0]}
        >
          <textarea
            id="description"
            name="description"
            rows={5}
            maxLength={5000}
            placeholder={
              isGiveaway
                ? "Describe the giveaway and what fans should know..."
                : "Describe the event, tour or experience..."
            }
            className="w-full rounded-md border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring"
          />
        </Field>

        <div className="grid gap-5 sm:grid-cols-2">
          <Field
            label="Registration opens"
            htmlFor="startsAt"
            error={fieldErrors.startsAt?.[0]}
          >
            <input
              id="startsAt"
              name="startsAt"
              type="datetime-local"
              className="h-10 w-full rounded-md border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-ring"
            />
          </Field>

          <Field
            label="Registration closes"
            htmlFor="endsAt"
            error={fieldErrors.endsAt?.[0]}
          >
            <input
              id="endsAt"
              name="endsAt"
              type="datetime-local"
              className="h-10 w-full rounded-md border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-ring"
            />
          </Field>
        </div>

        <p className="text-xs text-muted-foreground">
          New campaigns are saved as drafts. You can activate them separately
          after completing their setup.
        </p>
      </FormSection>

      {isEvent && (
        <EventDetailsSection value={eventDetails} onChange={setEventDetails} />
      )}

      <FormSection
        title="Campaign images"
        description="Add images that represent this campaign."
      >
        <div className="grid gap-4 md:grid-cols-2">
          <ImageUpload
            title="Campaign cover image"
            description="Main image displayed on the campaign page."
            image={coverImage}
            onUpload={setCoverImage}
            onRemove={() =>
              coverImage &&
              void removeImage(coverImage, () => setCoverImage(null))
            }
            isRemoving={removingKey === coverImage?.key}
          />

          <ImageUpload
            title="Social sharing image"
            description="Image used for Open Graph and social previews."
            image={ogImage}
            onUpload={setOgImage}
            onRemove={() =>
              ogImage && void removeImage(ogImage, () => setOgImage(null))
            }
            isRemoving={removingKey === ogImage?.key}
          />
        </div>

        <div className="space-y-3">
          <div>
            <p className="text-sm font-medium">Gallery images</p>
            <p className="text-xs text-muted-foreground">
              Add up to 10 additional campaign images.
            </p>
          </div>

          <div className="inline-flex items-center rounded-xl bg-slate-800 p-1.5 shadow-sm dark:bg-black">
            <UploadButton
              endpoint="campaignImages"
              onClientUploadComplete={(files) => {
                if (!files?.length) {
                  toast.error("No images were uploaded.");
                  return;
                }

                addGalleryImages(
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
                toast.error(error.message || "Gallery upload failed.");
              }}
            />
          </div>

          {galleryImages.length > 0 && (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
              {galleryImages.map((image) => (
                <div
                  key={image.key}
                  className="overflow-hidden rounded-lg border"
                >
                  <img
                    src={image.url}
                    alt={image.name}
                    className="h-32 w-full object-cover"
                  />

                  <div className="space-y-1 p-2">
                    <p className="truncate text-xs">{image.name}</p>
                    <button
                      type="button"
                      onClick={() =>
                        void removeImage(image, () =>
                          setGalleryImages((current) =>
                            current.filter((item) => item.key !== image.key),
                          ),
                        )
                      }
                      disabled={removingKey !== null}
                      className="text-xs text-destructive disabled:opacity-50"
                    >
                      {removingKey === image.key ? "Removing..." : "Remove"}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          <p className="text-xs text-muted-foreground">
            {galleryImages.length} of 10 gallery images selected.
          </p>

          {fieldErrors.galleryImages?.[0] && (
            <p className="text-sm text-destructive">
              {fieldErrors.galleryImages[0]}
            </p>
          )}
        </div>
      </FormSection>

      <FormSection
        title="Search engine optimisation"
        description="Optional metadata used by search engines."
      >
        <Field
          label="SEO title"
          htmlFor="seoTitle"
          error={fieldErrors.seoTitle?.[0]}
        >
          <input
            id="seoTitle"
            name="seoTitle"
            type="text"
            maxLength={70}
            placeholder="Search engine title"
            className="h-10 w-full rounded-md border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-ring"
          />
        </Field>

        <Field
          label="SEO description"
          htmlFor="seoDescription"
          error={fieldErrors.seoDescription?.[0]}
        >
          <textarea
            id="seoDescription"
            name="seoDescription"
            rows={3}
            maxLength={300}
            placeholder="Short description for search engines"
            className="w-full rounded-md border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring"
          />
        </Field>
      </FormSection>

      <FormSection
        title="Social sharing metadata"
        description="Optional title and description shown when the campaign link is shared."
      >
        <Field
          label="Social title"
          htmlFor="socialTitle"
          error={fieldErrors.socialTitle?.[0]}
        >
          <input
            id="socialTitle"
            name="socialTitle"
            type="text"
            maxLength={100}
            placeholder="Social sharing title"
            className="h-10 w-full rounded-md border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-ring"
          />
        </Field>

        <Field
          label="Social description"
          htmlFor="socialDescription"
          error={fieldErrors.socialDescription?.[0]}
        >
          <textarea
            id="socialDescription"
            name="socialDescription"
            rows={3}
            maxLength={300}
            placeholder="Description displayed in social previews"
            className="w-full rounded-md border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring"
          />
        </Field>
      </FormSection>

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <button
          type="button"
          onClick={() => router.back()}
          disabled={isPending}
          className="h-10 rounded-md border px-5 text-sm font-medium disabled:opacity-50"
        >
          Cancel
        </button>

        <button
          type="submit"
          disabled={isPending || removingKey !== null}
          className="h-10 rounded-md bg-primary px-5 text-sm font-medium text-primary-foreground disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isPending ? "Creating campaign..." : "Create campaign"}
        </button>
      </div>
    </form>
  );
}
