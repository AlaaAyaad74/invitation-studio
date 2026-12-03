import "server-only";
import { createHash, randomUUID } from "node:crypto";

/**
 * Cloudinary account from CLOUDINARY_URL
 * (cloudinary://<api_key>:<api_secret>@<cloud_name>).
 */
export function cloudinaryConfig() {
  const raw = process.env.CLOUDINARY_URL;
  if (!raw) return null;
  try {
    const url = new URL(raw);
    const cloudName = url.hostname;
    const apiKey = decodeURIComponent(url.username);
    const apiSecret = decodeURIComponent(url.password);
    if (url.protocol !== "cloudinary:" || !cloudName || !apiKey || !apiSecret || !/^\d+$/.test(apiKey)) return null;
    return { cloudName, apiKey, apiSecret };
  } catch {
    return null;
  }
}

export type UploadKind = "photo" | "music" | "receipt";

/** Formats Cloudinary accepts for each kind; it rejects anything else. */
const FORMATS: Record<UploadKind, string> = {
  photo: "jpg,jpeg,png,webp",
  music: "mp3,m4a,aac",
  receipt: "jpg,jpeg,png,webp",
};

/**
 * Signed parameters for one direct browser upload. The server picks the
 * public id, so files can only land under requests/<upload id>/.
 */
export function signUpload(kind: UploadKind, uploadId: string) {
  const config = cloudinaryConfig();
  if (!config) return null;
  const params: Record<string, string> = {
    allowed_formats: FORMATS[kind],
    public_id: `requests/${uploadId}/${kind}-${randomUUID()}`,
    timestamp: String(Math.floor(Date.now() / 1000)),
  };
  // https://cloudinary.com/documentation/authentication_signatures
  const toSign = Object.keys(params)
    .sort()
    .map((key) => `${key}=${params[key]}`)
    .join("&");
  const signature = createHash("sha1").update(toSign + config.apiSecret).digest("hex");
  return {
    url: `https://api.cloudinary.com/v1_1/${config.cloudName}/${kind === "music" ? "video" : "image"}/upload`,
    fields: { ...params, api_key: config.apiKey, signature },
  };
}

/** True only for files the /create form uploaded to our own account. */
export function isOurUpload(value: string, kind?: UploadKind) {
  const config = cloudinaryConfig();
  if (!config) return false;
  try {
    const { protocol, hostname, pathname } = new URL(value);
    const prefix = new RegExp(`^/${config.cloudName}/(image|video)/upload/(v\\d+/)?requests/[0-9a-f-]{36}/${kind ?? "(photo|music)"}-`);
    return protocol === "https:" && hostname === "res.cloudinary.com" && prefix.test(pathname);
  } catch {
    return false;
  }
}
