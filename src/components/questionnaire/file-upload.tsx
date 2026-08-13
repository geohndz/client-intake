"use client";

import { useMemo, useRef, useState, useTransition } from "react";
import {
  deleteQuestionnaireFile,
  uploadQuestionnaireFile,
} from "@/app/actions/upload";
import { Button } from "@/components/ui/button";
import { ALLOWED_FILE_LABEL } from "@/lib/storage";
import { formatBytes } from "@/lib/format";
import { useQuestionnaireStore } from "@/lib/questionnaire/store";
import { cn } from "@/lib/utils";

export function FileUpload({
  category,
  label,
  description,
}: {
  category: "inspiration" | "asset";
  label: string;
  description?: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const inputId = `${category}-files`;
  const [error, setError] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const [uploadingName, setUploadingName] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const pendingUploads = useQuestionnaireStore((s) => s.data.pendingUploads);
  const addUpload = useQuestionnaireStore((s) => s.addUpload);
  const removeUpload = useQuestionnaireStore((s) => s.removeUpload);
  const uploads = useMemo(
    () => pendingUploads.filter((u) => u.category === category),
    [pendingUploads, category]
  );

  function onFiles(fileList: FileList | File[] | null) {
    if (!fileList || !("length" in fileList) || !fileList.length) return;
    setError(null);

    startTransition(async () => {
      for (const file of Array.from(fileList)) {
        setUploadingName(file.name);
        const formData = new FormData();
        formData.set("file", file);
        formData.set("category", category);
        const result = await uploadQuestionnaireFile(formData);
        if (!result.ok) {
          setError(result.error);
          break;
        }
        addUpload(result.upload);
      }
      setUploadingName(null);
    });
  }

  function remove(id: string, storagePath: string) {
    startTransition(async () => {
      await deleteQuestionnaireFile(storagePath);
      removeUpload(id);
    });
  }

  return (
    <div className="flex flex-col gap-3">
      <div
        onDragOver={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setDragging(false);
          onFiles(event.dataTransfer.files);
        }}
        className={cn(
          "bk-tile flex flex-col items-start gap-3 border border-dashed border-[var(--bk-hairline)] px-5 py-6",
          dragging && "border-[var(--bk-ink)] bg-[var(--bk-card)]"
        )}
      >
        <label htmlFor={inputId} className="bk-card-title cursor-pointer">
          {label}
        </label>
        <p className="bk-support">
          {description ||
            "Drop files here, or choose them from your computer."}
        </p>
        <p className="bk-meta">{ALLOWED_FILE_LABEL}</p>
        <Button
          type="button"
          variant="secondary"
          size="sm"
          disabled={pending}
          onClick={() => inputRef.current?.click()}
        >
          {pending && uploadingName
            ? `Uploading ${uploadingName}…`
            : pending
              ? "Uploading…"
              : "Choose files"}
        </Button>
        <input
          ref={inputRef}
          id={inputId}
          type="file"
          className="sr-only"
          multiple
          accept=".jpg,.jpeg,.png,.svg,.pdf,.ai,.eps,.psd,.zip,.doc,.docx,.ppt,.pptx,image/*,application/pdf"
          onChange={(e) => {
            onFiles(e.target.files);
            e.target.value = "";
          }}
        />
      </div>
      {error ? (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      ) : null}
      {uploads.length ? (
        <ul className="flex flex-col gap-2">
          {uploads.map((file) => (
            <li
              key={file.id}
              className="flex items-center justify-between gap-3 rounded-[14px] bg-[var(--bk-card)] px-4 py-3"
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold">{file.filename}</p>
                <p className="bk-meta">{formatBytes(file.fileSize)}</p>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="xs"
                disabled={pending}
                onClick={() => remove(file.id, file.storagePath)}
              >
                Remove
              </Button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
