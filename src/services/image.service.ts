import sharp from "sharp";
import { HttpError } from "@/utils/httpError";
import { IMAGE_UPLOAD_LIMITS } from "@/utils/imageUploadRule";

export type ProcessedImage = {
  data: Buffer;
  mimeType: string;
  width: number;
  height: number;
};

export async function processImage(input: Buffer): Promise<ProcessedImage> {
  const max = IMAGE_UPLOAD_LIMITS.maxLongestSide;
  try {
    const { data, info } = await sharp(input, {
      limitInputPixels: IMAGE_UPLOAD_LIMITS.maxPixels,
    })
      .rotate()
      .resize({
        width: max,
        height: max,
        fit: "inside",
        withoutEnlargement: true,
      })
      .webp({ quality: 90 })
      .toBuffer({ resolveWithObject: true });
    return {
      data,
      mimeType: "image/webp",
      width: info.width,
      height: info.height,
    };
  } catch {
    throw new HttpError(
      400,
      "invalid_image",
      "This file is not a valid image.",
    );
  }
}
