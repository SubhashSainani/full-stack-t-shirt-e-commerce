import { v2 as cloudinary } from 'cloudinary';
import { env } from '../config/env';
import { asyncHandler } from '../utils/asyncHandler';
import { AppError } from '../utils/errors';

cloudinary.config({
  cloud_name: env.CLOUDINARY_CLOUD_NAME,
  api_key: env.CLOUDINARY_API_KEY,
  api_secret: env.CLOUDINARY_API_SECRET
});

const uploadBuffer = (buffer: Buffer) =>
  new Promise<{ secure_url: string }>((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder: 'threadlab/products', resource_type: 'image' },
      (error, result) => {
        if (error || !result) return reject(error);
        resolve({ secure_url: result.secure_url });
      }
    );
    stream.end(buffer);
  });

export const uploadImage = asyncHandler(async (req, res) => {
  if (!req.file) throw new AppError(422, 'Image file is required', 'IMAGE_REQUIRED');
  const result = await uploadBuffer(req.file.buffer);
  res.status(201).json(result);
});

