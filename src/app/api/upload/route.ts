import { NextResponse } from "next/server";
import { signUpload, type UploadKind } from "@/lib/cloudinary";
import { underLimit } from "@/lib/ratelimit";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

/**
 * Signs one Cloudinary upload for the /create form. The file then goes from
 * the browser straight to Cloudinary, under requests/<upload id>/.
 */
export async function POST(request: Request) {
  let kind: unknown;
  let uploadId: unknown;
  try {
    ({ kind, uploadId } = await request.json());
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
  if ((kind !== "photo" && kind !== "music" && kind !== "receipt") || typeof uploadId !== "string" || !UUID.test(uploadId)) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
  if (!(await underLimit("upload"))) {
    return NextResponse.json({ error: "Too many uploads, try again later" }, { status: 429 });
  }

  const signed = signUpload(kind as UploadKind, uploadId);
  if (!signed) {
    // Missing or incomplete CLOUDINARY_URL: a setup problem, not the customer's.
    console.error("Upload route not configured: set CLOUDINARY_URL");
    return NextResponse.json({ error: "Uploads are not available right now" }, { status: 503 });
  }
  return NextResponse.json(signed);
}
