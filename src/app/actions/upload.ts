"use server";

import { randomUUID } from "crypto";
import {
  deletePrivateFile,
  uploadPrivateFile,
  validateUploadFile,
} from "@/lib/storage";
import { rateLimit } from "@/lib/rate-limit";
import { headers } from "next/headers";

export type UploadResult =
  | {
      ok: true;
      upload: {
        id: string;
        filename: string;
        storagePath: string;
        fileType: string;
        fileSize: number;
        category: "inspiration" | "asset";
      };
    }
  | { ok: false; error: string };

export async function uploadQuestionnaireFile(
  formData: FormData
): Promise<UploadResult> {
  const hdrs = await headers();
  const ip = hdrs.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const limited = rateLimit(`upload:${ip}`, 30, 60 * 60 * 1000);
  if (!limited.ok) {
    return { ok: false, error: "Upload limit reached. Please try again later." };
  }

  const file = formData.get("file");
  const category = formData.get("category");

  if (!(file instanceof File)) {
    return { ok: false, error: "No file provided." };
  }
  if (category !== "inspiration" && category !== "asset") {
    return { ok: false, error: "Invalid upload category." };
  }

  const validationError = validateUploadFile(file);
  if (validationError) {
    return { ok: false, error: validationError };
  }

  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    return {
      ok: false,
      error: "File storage is not configured. Please try again later.",
    };
  }

  try {
    const blob = await uploadPrivateFile(file, `inquiries/${category}`);
    return {
      ok: true,
      upload: {
        id: randomUUID(),
        filename: file.name,
        storagePath: blob.url,
        fileType: file.type || "application/octet-stream",
        fileSize: file.size,
        category,
      },
    };
  } catch (error) {
    console.error("Upload failed", error);
    return { ok: false, error: "Upload failed. Please try again." };
  }
}

export async function deleteQuestionnaireFile(url: string) {
  if (!url) return { ok: false as const, error: "Missing file." };
  try {
    await deletePrivateFile(url);
    return { ok: true as const };
  } catch (error) {
    console.error("Delete upload failed", error);
    return { ok: false as const, error: "Could not remove that file." };
  }
}
