import mongoose from 'mongoose';
const seoSettingsSchema = new mongoose.Schema({
  metaTitle: { type: String, required: true, trim: true, maxlength: 100 },
  metaDescription: { type: String, required: true, trim: true, maxlength: 300 },
  keywords: [String],
  openGraph: {
    title: String,
    description: String,
    image: { url: String, publicId: String },
    url: String,
  },
}, { timestamps: true });
export default mongoose.model('SeoSettings', seoSettingsSchema);
