import multer from 'multer';
import cloudinary from '../config/cloudinary.js';
import { asyncHandler } from './errorHandler.js';
import { badRequest } from './validation.js';

const allowedTypes = new Set(['image/jpeg', 'image/png', 'image/webp']);
const parser = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 5, fields: 30, fieldSize: 64 * 1024, parts: 35, fieldArrayIndexLimit: 10 },
  fileFilter(req, file, callback) {
    callback(allowedTypes.has(file.mimetype) ? null : badRequest('Only JPEG, PNG and WebP images are allowed.'), allowedTypes.has(file.mimetype));
  },
});
function matchesSignature(file) {
  const b = file.buffer;
  if (file.mimetype === 'image/jpeg') return b.length >= 3 && b[0] === 255 && b[1] === 216 && b[2] === 255;
  if (file.mimetype === 'image/png') return b.subarray(0, 8).equals(Buffer.from([137,80,78,71,13,10,26,10]));
  if (file.mimetype === 'image/webp') return b.toString('ascii', 0, 4) === 'RIFF' && b.toString('ascii', 8, 12) === 'WEBP';
  return false;
}
function uploadImage(file, folder) {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream({
      folder: 'child-therapy/' + folder, resource_type: 'image', allowed_formats: ['jpg','jpeg','png','webp'],
      transformation: [{ quality: 'auto', fetch_format: 'auto' }],
    }, (error, result) => error ? reject(error) : resolve({ ...file, buffer: undefined, path: result.secure_url, filename: result.public_id }));
    stream.end(file.buffer);
  });
}
const sendToCloud = asyncHandler(async (req, res, next) => {
  const files = req.file ? [req.file] : req.files || [];
  if (!files.every(matchesSignature)) throw badRequest('Invalid image content.');
  const uploaded = [];
  try {
    for (const file of files) uploaded.push(await uploadImage(file, req.uploadFolder || 'uploads'));
  } catch (error) {
    await Promise.allSettled(uploaded.map(file => cloudinary.uploader.destroy(file.filename)));
    throw error;
  }
  if (req.file) req.file = uploaded[0];
  else if (req.files) req.files = uploaded;
  next();
});
export const upload = {
  single: field => [parser.single(field), sendToCloud],
  array: (field, count) => [parser.array(field, Math.min(count, 5)), sendToCloud],
};
export const setUploadFolder = folder => (req, res, next) => { req.uploadFolder = folder; next(); };
