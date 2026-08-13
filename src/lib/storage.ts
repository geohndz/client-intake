import { put, del } from "@vercel/blob";

const ALLOWED_EXTENSIONS = new Set([
  "jpg",
  "jpeg",
  "png",
  "svg",
  "pdf",
  "ai",
  "eps",
  "psd",
  "zip",
  "doc",
  "docx",
  "ppt",
  "pptx",
]);

const ALLOWED_MIME_PREFIXES = [
  "image/jpeg",
  "image/png",
  "image/svg+xml",
  "application/pdf",
  "application/postscript",
  "application/illustrator",
  "image/vnd.adobe.photoshop",
  "application/zip",
  "application/x-zip-compressed",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.ms-powerpoint",
  "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  "application/octet-stream",
];

export const MAX_FILE_SIZE_BYTES = 15 * 1024 * 1024; // 15 MB

export function getExtension(filename: string) {
  const parts = filename.toLowerCase().split(".");
  return parts.length > 1 ? parts.at(-1)! : "";
}

export function validateUploadFile(file: File): string | null {
  if (file.size <= 0) return "File is empty.";
  if (file.size > MAX_FILE_SIZE_BYTES) {
    return `File exceeds the ${MAX_FILE_SIZE_BYTES / (1024 * 1024)} MB limit.`;
  }

  const ext = getExtension(file.name);
  if (!ALLOWED_EXTENSIONS.has(ext)) {
    return `File type .${ext || "unknown"} is not supported.`;
  }

  const mime = file.type || "application/octet-stream";
  const mimeOk = ALLOWED_MIME_PREFIXES.some(
    (allowed) => mime === allowed || mime.startsWith(allowed)
  );
  if (!mimeOk) {
    return "File type is not allowed.";
  }

  return null;
}

export async function uploadPrivateFile(
  file: File,
  folder: string
): Promise<{ url: string; pathname: string }> {
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
  const pathname = `${folder}/${Date.now()}-${safeName}`;

  const blob = await put(pathname, file, {
    access: "private",
    addRandomSuffix: true,
    contentType: file.type || "application/octet-stream",
  });

  return { url: blob.url, pathname: blob.pathname };
}

export async function deletePrivateFile(url: string) {
  try {
    await del(url);
  } catch (error) {
    console.error("Failed to delete blob", error);
  }
}

export const ALLOWED_FILE_LABEL =
  "JPG, PNG, SVG, PDF, AI, EPS, PSD, ZIP, DOC/DOCX, PPT/PPTX — up to 15 MB each";
