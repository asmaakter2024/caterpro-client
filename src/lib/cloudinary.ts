import { apiFetch } from "./api";

interface UploadSignature {
  uploadUrl: string;
  apiKey: string;
  folder: string;
  timestamp: number;
  signature: string;
}

interface SignatureResponse {
  success: boolean;
  upload: UploadSignature;
}

interface CloudinaryUploadResponse {
  secure_url?: string;
  error?: { message?: string };
}

const IMAGE_EXTENSION = /\.(avif|bmp|gif|jpe?g|png|svg|webp)$/i;

/** Browsers sometimes leave `file.type` empty (e.g. some mobile image formats). */
export function isImageFile(file: File): boolean {
  return file.type ? file.type.startsWith("image/") : IMAGE_EXTENSION.test(file.name);
}

/**
 * Uploads an image file directly to Cloudinary using short-lived signed
 * params from our backend (§15: the API secret never leaves the server).
 * Resolves with the uploaded `secure_url`.
 */
export async function uploadImageToCloudinary(
  file: File,
  signatureEndpoint: string,
): Promise<string> {
  if (!isImageFile(file)) {
    throw new Error("Please select an image file.");
  }

  const { upload } = await apiFetch<SignatureResponse>(signatureEndpoint, {
    method: "POST",
  });

  const formData = new FormData();
  formData.append("file", file);
  formData.append("api_key", upload.apiKey);
  formData.append("timestamp", String(upload.timestamp));
  formData.append("signature", upload.signature);
  formData.append("folder", upload.folder);

  const uploadResponse = await fetch(upload.uploadUrl, {
    method: "POST",
    body: formData,
  });
  const uploadBody = (await uploadResponse.json().catch(() => null)) as
    | CloudinaryUploadResponse
    | null;

  if (!uploadResponse.ok || !uploadBody?.secure_url) {
    const fallbackMessage =
      uploadResponse.status === 413
        ? "Image is too large to upload. Please choose a smaller file."
        : `Cloudinary upload failed (${uploadResponse.status}). Please try another image.`;
    throw new Error(uploadBody?.error?.message ?? fallbackMessage);
  }

  return uploadBody.secure_url;
}

/** Only object URLs created for local previews can be revoked. */
export function releasePreviewUrl(url: string | null) {
  if (url?.startsWith("blob:")) URL.revokeObjectURL(url);
}
