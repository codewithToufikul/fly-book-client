import { uploadToS3 } from "./s3Upload";

/**
 * Compatibility wrapper that replaces ImgBB with S3 upload.
 * Matches the original output format containing a 'url' property inside returned data.
 */
export async function uploadImageToImgBB(file, options = {}) {
  try {
    const result = await uploadToS3(file, "images");
    return {
      url: result.url,
      display_url: result.url,
      delete_url: "",
    };
  } catch (error) {
    console.error("Error uploading to S3 (via imgbbUpload):", error);
    throw error;
  }
}
