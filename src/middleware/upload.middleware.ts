import multer from "multer";
import { HttpError } from "@/utils/httpError";
import { IMAGE_UPLOAD_LIMITS } from "@/utils/imageUploadRule";

const accepted: readonly string[] = IMAGE_UPLOAD_LIMITS.acceptedTypes;

export const uploadImage = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: IMAGE_UPLOAD_LIMITS.maxFileSizeBytes, files: 1 },
  fileFilter: (_req, file, cb) => {
    if (accepted.includes(file.mimetype)) cb(null, true);
    else
      cb(new HttpError(400, "invalid_image", "Only JPEG, PNG or WebP images."));
  },
}).single("image");
