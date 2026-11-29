import { handleUpload, type HandleUploadBody } from "@vercel/blob/client";
import { NextResponse } from "next/server";
import { underLimit } from "@/lib/ratelimit";

const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
const AUDIO_TYPES = ["audio/mpeg", "audio/mp3", "audio/mp4", "audio/x-m4a", "audio/aac"];
const MB = 1024 * 1024;

/**
 * Issues short-lived Vercel Blob tokens for the /create form. Files go from
 * the browser straight to Blob, under requests/<draft id>/.
 */
export async function POST(request: Request) {
  const body = (await request.json()) as HandleUploadBody;

  try {
    const result = await handleUpload({
      body,
      request,
      onBeforeGenerateToken: async (pathname) => {
        if (!(await underLimit("upload"))) throw new Error("Too many uploads, try again later");

        const match = pathname.match(/^requests\/[0-9a-f-]{36}\/(photo|music)-[\w.-]+$/);
        if (!match) throw new Error("Invalid upload path");
        const music = match[1] === "music";

        return {
          allowedContentTypes: music ? AUDIO_TYPES : IMAGE_TYPES,
          maximumSizeInBytes: music ? 10 * MB : 8 * MB,
          addRandomSuffix: true,
          validUntil: Date.now() + 10 * 60 * 1000,
        };
      },
    });
    return NextResponse.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Upload failed";
    // Missing BLOB_READ_WRITE_TOKEN: a setup problem, not the customer's.
    if (/token/i.test(message)) {
      console.error("Upload route not configured:", message);
      return NextResponse.json({ error: "Uploads are not available right now" }, { status: 503 });
    }
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
