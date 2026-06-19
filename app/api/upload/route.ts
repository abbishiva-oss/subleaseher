import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/session";
import {
  cloudinary,
  isCloudinaryConfigured,
  UPLOAD_FOLDER,
} from "@/lib/cloudinary";
import { jsonError, withErrorHandling } from "@/lib/api";

// Returns a short-lived signature so the browser can upload directly to
// Cloudinary without routing image bytes through our server.
export async function POST() {
  return withErrorHandling(async () => {
    const user = await getSessionUser();
    if (!user) return jsonError("You must be signed in to upload", 401);

    if (!isCloudinaryConfigured()) {
      return jsonError(
        "Image uploads are not configured. Set CLOUDINARY_* env vars.",
        503
      );
    }

    const timestamp = Math.round(Date.now() / 1000);
    const folder = `${UPLOAD_FOLDER}/${user.id}`;

    const signature = cloudinary.utils.api_sign_request(
      { timestamp, folder },
      process.env.CLOUDINARY_API_SECRET as string
    );

    return NextResponse.json({
      timestamp,
      signature,
      folder,
      apiKey: process.env.CLOUDINARY_API_KEY,
      cloudName: process.env.CLOUDINARY_CLOUD_NAME,
    });
  });
}
