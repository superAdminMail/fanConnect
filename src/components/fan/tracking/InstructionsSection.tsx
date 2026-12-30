"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, FileText, MessageSquare } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/src/components/ui/button";
import { Textarea } from "@/src/components/ui/textarea";
import FileUpload, {
  type UploadedAsset,
} from "@/src/components/shared/FileUpload";

import { submitInstructionResponseAction } from "@/src/actions/fan/submit-instruction-response";
import { formatDate, StatusBadge } from "./tracking-shared";
import FanImagePreview from "./FanImagePreview";

type InstructionAttachment = {
  id: string;
  url: string | null;
  name: string;
  mimeType: string;
  size: number;
};

type InstructionResponse = {
  id: string;
  message: string | null;
  status: "SUBMITTED" | "ACCEPTED" | "ACTION_REQUIRED";
  adminFeedback: string | null;
  submittedAt: string;
  reviewedAt: string | null;
  attachments: InstructionAttachment[];
};

export type FanInstruction = {
  id: string;
  title: string;
  description: string | null;
  details: string | null;
  mode: "INFORMATIONAL" | "REQUIRES_RESPONSE";
  responseType: "TEXT" | "FILE" | "TEXT_AND_FILE" | null;
  status:
    | "PENDING"
    | "SUBMITTED"
    | "UNDER_REVIEW"
    | "ACTION_REQUIRED"
    | "SETTLED"
    | "CANCELLED"
    | null;
  dueAt: string | null;
  issuedAt: string;
  settledAt: string | null;
  attachments: InstructionAttachment[];
  responses: InstructionResponse[];
};

type InstructionsSectionProps = {
  referenceCode: string;
  instructions: FanInstruction[];
};

const responseTypeLabels = {
  TEXT: "Written response",
  FILE: "File attachment",
  TEXT_AND_FILE: "Written response and file attachment",
};

export default function InstructionsSection({
  referenceCode,
  instructions,
}: InstructionsSectionProps) {
  const router = useRouter();

  const [activeInstructionId, setActiveInstructionId] = useState<string | null>(
    null,
  );
  const [message, setMessage] = useState("");
  const [attachments, setAttachments] = useState<UploadedAsset[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (instructions.length === 0) return null;

  function openResponseForm(instructionId: string) {
    setActiveInstructionId(instructionId);
    setMessage("");
    setAttachments([]);
  }

  function closeResponseForm() {
    if (isSubmitting) return;

    if (attachments.length > 0) {
      toast.error("Remove the uploaded files before closing this form.");
      return;
    }

    setActiveInstructionId(null);
    setMessage("");
  }

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>,
    instruction: FanInstruction,
  ) {
    event.preventDefault();

    if (!instruction.responseType) {
      toast.error("This instruction does not have a response type.");
      return;
    }

    const requiresText =
      instruction.responseType === "TEXT" ||
      instruction.responseType === "TEXT_AND_FILE";

    const requiresFile =
      instruction.responseType === "FILE" ||
      instruction.responseType === "TEXT_AND_FILE";

    if (requiresText && !message.trim()) {
      toast.error("Enter your response before submitting.");
      return;
    }

    if (requiresFile && attachments.length === 0) {
      toast.error("Upload the required file before submitting.");
      return;
    }

    setIsSubmitting(true);

    try {
      const result = await submitInstructionResponseAction({
        referenceCode,
        instructionId: instruction.id,
        message: message.trim() || null,
        attachmentFileAssetIds: attachments.map((file) => file.id),
      });

      if (!result.success) {
        toast.error(result.message);
        return;
      }

      toast.success(result.message);
      setActiveInstructionId(null);
      setMessage("");
      setAttachments([]);
      router.refresh();
    } catch {
      toast.error("Unable to submit your response. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section className="public-card mt-6 rounded-2xl p-6 shadow-sm sm:p-8">
      <div className="flex items-center gap-3">
        <div className="flex size-10 items-center justify-center rounded-xl bg-[#E8E3D7] text-[#1D2D50]">
          <FileText className="size-5" />
        </div>

        <div>
          <h2 className="public-heading font-bold">Instructions</h2>
          <p className="public-description mt-1 text-xs">
            Review updates and respond to any information or documents requested
            from you.
          </p>
        </div>
      </div>

      <div className="mt-6 space-y-4">
        {instructions.map((instruction) => {
          const isResponseRequired = instruction.mode === "REQUIRES_RESPONSE";

          const canRespond =
            isResponseRequired &&
            (instruction.status === "PENDING" ||
              instruction.status === "ACTION_REQUIRED") &&
            instruction.responseType !== null &&
            (!instruction.dueAt ||
              new Date(instruction.dueAt).getTime() >= Date.now());

          const isFormOpen = activeInstructionId === instruction.id;

          return (
            <div
              key={instruction.id}
              className="public-surface rounded-xl border border-[#DCD5C6] p-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="public-heading text-sm font-semibold">
                  {instruction.title}
                </h3>

                <StatusBadge
                  status={
                    instruction.status ??
                    (isResponseRequired ? "PENDING" : "INFORMATIONAL")
                  }
                />
              </div>

              <div className="mt-2 flex flex-wrap gap-2">
                <span className="rounded-full bg-[#E8E3D7] px-2.5 py-1 text-xs font-medium text-[#1D2D50]">
                  {isResponseRequired
                    ? "Response required"
                    : "Informational update"}
                </span>

                {instruction.responseType && (
                  <span className="rounded-full border border-[#C8C0B0] bg-[#F5F2EB] px-2.5 py-1 text-xs text-[#706B60]">
                    {responseTypeLabels[instruction.responseType]}
                  </span>
                )}
              </div>

              {instruction.description && (
                <p className="public-description mt-3 text-sm leading-6">
                  {instruction.description}
                </p>
              )}

              {instruction.details && (
                <div className="public-panel mt-3 whitespace-pre-wrap rounded-lg p-3 text-sm leading-6">
                  <p className="public-text">{instruction.details}</p>
                </div>
              )}

              {instruction.dueAt && isResponseRequired && (
                <p className="public-muted-secondary mt-3 text-xs">
                  Response deadline: {formatDate(instruction.dueAt)}
                </p>
              )}

              {instruction.attachments.length > 0 && (
                <div className="mt-4 space-y-3">
                  <p className="public-heading text-xs font-semibold">
                    Supporting attachments
                  </p>

                  <FanImagePreview
                    images={instruction.attachments
                      .filter(
                        (file) =>
                          file.url && file.mimeType.startsWith("image/"),
                      )
                      .map((file, index) => ({
                        id: file.id,
                        url: file.url!,
                        name: `Item ${index + 1}`,
                      }))}
                  />

                  {instruction.attachments
                    .filter(
                      (file) => file.mimeType === "application/pdf" && file.url,
                    )
                    .map((file) => (
                      <a
                        key={file.id}
                        href={file.url!}
                        target="_blank"
                        rel="noreferrer"
                        className="public-link flex items-center gap-2 text-sm hover:underline"
                      >
                        <FileText className="size-4" />
                        {file.name}
                      </a>
                    ))}
                </div>
              )}

              {instruction.settledAt && (
                <div className="mt-4 flex items-center gap-2 text-xs font-medium text-emerald-700">
                  <CheckCircle2 className="size-4" />
                  Accepted and settled on {formatDate(instruction.settledAt)}
                </div>
              )}

              {instruction.responses.length > 0 && (
                <div className="mt-5 space-y-3">
                  <h4 className="public-heading text-xs font-semibold">
                    Your response history
                  </h4>

                  {instruction.responses.map((response, index) => (
                    <div
                      key={response.id}
                      className="public-panel rounded-lg p-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="public-muted text-xs font-medium">
                          Response {instruction.responses.length - index}
                        </p>
                        <StatusBadge status={response.status} />
                      </div>

                      {response.message && (
                        <p className="public-text mt-3 whitespace-pre-wrap text-sm leading-6">
                          {response.message}
                        </p>
                      )}

                      {response.attachments.length > 0 && (
                        <div className="mt-3 space-y-3">
                          <p className="public-heading text-xs font-semibold">
                            Your submitted attachments
                          </p>

                          <div className="max-w-[220px]">
                            <FanImagePreview
                              images={response.attachments
                                .filter(
                                  (file) =>
                                    file.url &&
                                    file.mimeType.startsWith("image/"),
                                )
                                .map((file, index) => ({
                                  id: file.id,
                                  url: file.url!,
                                  name: `Item ${index + 1}`,
                                }))}
                            />
                          </div>

                          {response.attachments
                            .filter(
                              (file) =>
                                file.mimeType === "application/pdf" && file.url,
                            )
                            .map((file) => (
                              <a
                                key={file.id}
                                href={file.url!}
                                target="_blank"
                                rel="noreferrer"
                                className="public-surface public-link flex items-center gap-2 rounded-lg border border-[#C8C0B0] p-3 text-xs hover:bg-[#DCD5C6]"
                              >
                                <FileText className="size-4 shrink-0" />
                                <span className="break-all">{file.name}</span>
                              </a>
                            ))}
                        </div>
                      )}

                      {response.adminFeedback && (
                        <div className="mt-3 rounded-md border border-amber-200 bg-amber-50 p-3">
                          <p className="text-xs font-semibold text-amber-800">
                            Administrator feedback
                          </p>
                          <p className="mt-1 whitespace-pre-wrap text-sm leading-6 text-amber-900">
                            {response.adminFeedback}
                          </p>
                        </div>
                      )}

                      <p className="public-muted-secondary mt-3 text-xs">
                        Submitted on {formatDate(response.submittedAt)}
                        {response.reviewedAt &&
                          ` · Reviewed on ${formatDate(response.reviewedAt)}`}
                      </p>
                    </div>
                  ))}
                </div>
              )}

              {isResponseRequired && canRespond && !isFormOpen && (
                <Button
                  type="button"
                  size="sm"
                  className="public-button mt-4"
                  onClick={() => openResponseForm(instruction.id)}
                >
                  <MessageSquare className="mr-2 size-4" />
                  {instruction.status === "ACTION_REQUIRED"
                    ? "Submit corrected response"
                    : "Submit response"}
                </Button>
              )}

              {isResponseRequired &&
                !canRespond &&
                instruction.status !== "SETTLED" &&
                instruction.status !== "CANCELLED" &&
                instruction.status !== "SUBMITTED" &&
                instruction.status !== "UNDER_REVIEW" &&
                instruction.dueAt &&
                new Date(instruction.dueAt).getTime() < Date.now() && (
                  <p className="mt-4 text-xs text-red-700">
                    The response deadline has passed. Please contact the
                    administrator if you need assistance.
                  </p>
                )}

              {isFormOpen && (
                <form
                  onSubmit={(event) => handleSubmit(event, instruction)}
                  className="public-panel mt-5 space-y-4 rounded-lg p-4"
                >
                  <div>
                    <h4 className="public-heading text-sm font-semibold">
                      Your response
                    </h4>
                    <p className="public-description mt-1 text-xs">
                      Submit the information requested by the administrator.
                    </p>
                  </div>

                  {(instruction.responseType === "TEXT" ||
                    instruction.responseType === "TEXT_AND_FILE") && (
                    <div className="space-y-2">
                      <label
                        htmlFor={`response-${instruction.id}`}
                        className="public-text text-sm font-medium"
                      >
                        Written response
                      </label>
                      <Textarea
                        id={`response-${instruction.id}`}
                        value={message}
                        onChange={(event) => setMessage(event.target.value)}
                        placeholder="Enter your response..."
                        rows={4}
                        maxLength={5000}
                        disabled={isSubmitting}
                        className="border-[#C8C0B0] bg-white text-[#25251F] placeholder:text-[#817968] focus-visible:ring-[#1D2D50]"
                      />
                    </div>
                  )}

                  {(instruction.responseType === "FILE" ||
                    instruction.responseType === "TEXT_AND_FILE") && (
                    <div className="space-y-2">
                      <label className="public-text text-sm font-medium">
                        Attach files
                      </label>

                      <FileUpload
                        endpoint="fanReceipt"
                        multiple
                        maxFiles={2}
                        disabled={isSubmitting}
                        onUploadComplete={(uploadedFiles) => {
                          setAttachments((current) => [
                            ...current,
                            ...uploadedFiles,
                          ]);
                        }}
                        onRemove={(file) => {
                          setAttachments((current) =>
                            current.filter((item) => item.id !== file.id),
                          );
                        }}
                      />

                      <p className="public-description text-xs">
                        Upload the requested supporting file. Accepted formats
                        are JPG, PNG, and PDF, up to 4 MB per file.
                      </p>
                    </div>
                  )}

                  <div className="flex flex-wrap justify-end gap-2">
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      className="public-button-secondary"
                      disabled={isSubmitting}
                      onClick={closeResponseForm}
                    >
                      Cancel
                    </Button>

                    <Button
                      type="submit"
                      size="sm"
                      className="public-button"
                      disabled={isSubmitting}
                    >
                      {isSubmitting ? "Submitting..." : "Submit response"}
                    </Button>
                  </div>
                </form>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
