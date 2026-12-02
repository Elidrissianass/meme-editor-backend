export const IMAGE_UPLOAD_LIMITS = {
  maxFileSizeBytes: 15 * 1024 * 1024, // 15 MB
  maxLongestSide: 1600, // 1600 px
  maxPixels: 16_000_000, // 16 million pixels
  acceptedTypes: ["image/jpeg", "image/png", "image/webp"],
} as const;
