import { uploadToS3 } from "./s3Upload";

/**
 * Compatibility wrapper that replaces Cloudinary with S3 upload.
 * Matches the original output format containing secure_url and public_id.
 */
export async function uploadVideoToCloudinaryUnsigned(file, options = {}) {
  try {
    const result = await uploadToS3(file, options.folder || "courseVideos");
    return {
      secure_url: result.url,
      url: result.url,
      public_id: result.publicId,
    };
  } catch (error) {
    console.error("Error uploading to S3 (via cloudinaryUpload):", error);
    throw error;
  }
}
