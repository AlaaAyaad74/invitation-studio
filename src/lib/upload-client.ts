/** Browser side of /api/upload: files go straight to Cloudinary. */

export type UploadKind = "photo" | "music" | "receipt";

const MB = 1024 * 1024;
const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];

/** Checked here before upload; Cloudinary also rejects other formats. */
export const UPLOAD_LIMITS: Record<UploadKind, { types: string[]; bytes: number }> = {
  photo: { types: IMAGE_TYPES, bytes: 8 * MB },
  music: { types: ["audio/mpeg", "audio/mp3", "audio/mp4", "audio/x-m4a", "audio/aac"], bytes: 10 * MB },
  receipt: { types: IMAGE_TYPES, bytes: 8 * MB },
};

/** Uploads one file under requests/<uploadId>/ and returns its https URL. */
export async function uploadFile(file: File, kind: UploadKind, uploadId: string) {
  const limit = UPLOAD_LIMITS[kind];
  if (!limit.types.includes(file.type)) throw new Error("content type not allowed");
  if (file.size > limit.bytes) throw new Error("file too large");

  // 1. Our server signs the upload; 2. the file goes straight to Cloudinary.
  const signRes = await fetch("/api/upload", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ kind, uploadId }),
  });
  const signed = (await signRes.json().catch(() => ({}))) as {
    url?: string;
    fields?: Record<string, string>;
    error?: string;
  };
  if (!signRes.ok || !signed.url || !signed.fields) throw new Error(signed.error ?? "Upload failed");

  const body = new FormData();
  for (const [key, value] of Object.entries(signed.fields)) body.append(key, value);
  body.append("file", file);
  const res = await fetch(signed.url, { method: "POST", body });
  const data = (await res.json().catch(() => ({}))) as { secure_url?: string; error?: { message?: string } };
  if (!res.ok || !data.secure_url) throw new Error(data.error?.message ?? "Upload failed");
  return data.secure_url;
}
