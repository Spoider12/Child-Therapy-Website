import { asyncHandler } from '../middleware/errorHandler.js';
import { safeFields } from '../middleware/validation.js';
export const upsertSingleton = (Model) => asyncHandler(async (req, res) => {
  const isSeo = Model.modelName === 'SeoSettings';
  const payload = safeFields(req.body, isSeo ? ['metaTitle','metaDescription','openGraph'] : ['contact','social','email']);
  if (req.file) {
    const image = { url: req.file.path, publicId: req.file.filename };
    if (isSeo) payload.openGraph = { ...payload.openGraph, image };
    else payload.logo = image;
  }
  const item = await Model.findOneAndUpdate({}, { $set: payload }, { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true });
  res.json(item);
});
export const getSingleton = (Model) => asyncHandler(async (req, res) => {
  const item = await Model.findOne({});
  res.json(item || {});
});
