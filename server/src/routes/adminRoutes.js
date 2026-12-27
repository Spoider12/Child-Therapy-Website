import { Router } from 'express';
import { createCrudController } from '../controllers/crudFactory.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import { setUploadFolder, upload } from '../middleware/upload.js';
import { fetchGoogleReviews, isGooglePlacesConfigured } from '../services/googleReviewsService.js';
import Blog from '../models/Blog.js';
import Testimonial from '../models/Testimonial.js';
import GalleryImage from '../models/GalleryImage.js';
import ContactSubmission from '../models/ContactSubmission.js';
import Appointment from '../models/Appointment.js';
import Service from '../models/Service.js';
import { updateAppointmentStatus } from '../controllers/appointmentController.js';

const resources = [
  ['blogs', Blog, 'blog', 'blogs'],
  ['testimonials', Testimonial, 'testimonial', 'testimonials'],
  ['gallery', GalleryImage, 'gallery image', 'gallery'],
  ['contacts', ContactSubmission, 'contact submission', 'contacts'],
  ['appointments', Appointment, 'appointment', 'appointments'],
  ['services', Service, 'service', 'services'],
];

const router = Router();

for (const [path, Model, label, folder] of resources) {
  const controller = createCrudController(Model, label);
  router.get(`/${path}`, controller.list);
  router.get(`/${path}/:id`, controller.get);
  router.post(`/${path}`, setUploadFolder(folder), upload.single('image'), controller.create);
  router.put(`/${path}/:id`, setUploadFolder(folder), upload.single('image'), controller.update);
  router.delete(`/${path}/:id`, controller.remove);
}

router.patch('/appointments/:id/status', updateAppointmentStatus);

router.post('/testimonials/sync-google', asyncHandler(async (req, res) => {
  if (!isGooglePlacesConfigured()) {
    return res.status(400).json({
      message: 'Google Places API is not configured yet. Set GOOGLE_PLACES_API_KEY and GOOGLE_PLACE_ID in server/.env.',
    });
  }

  const googleData = await fetchGoogleReviews({ forceRefresh: true });
  let importedCount = 0;
  let updatedCount = 0;

  for (const review of googleData.reviews) {
    const existing = await Testimonial.findOne({
      $or: [
        ...(review.externalId ? [{ externalId: review.externalId }] : []),
        { clientName: review.clientName, reviewText: review.reviewText },
      ],
    });

    if (existing) {
      existing.rating = review.rating;
      existing.reviewTimeLabel = review.reviewTimeLabel || existing.reviewTimeLabel;
      existing.source = 'google';
      existing.authorUrl = review.authorUrl || existing.authorUrl;
      if (review.photoUrl && !existing.clientPhoto?.url) {
        existing.clientPhoto = { url: review.photoUrl };
      }
      await existing.save();
      updatedCount += 1;
    } else {
      await Testimonial.create({
        clientName: review.clientName,
        clientPhoto: review.photoUrl ? { url: review.photoUrl } : undefined,
        rating: review.rating,
        reviewText: review.reviewText,
        source: 'google',
        reviewTimeLabel: review.reviewTimeLabel,
        externalId: review.externalId,
        authorUrl: review.authorUrl,
        isVisible: true,
      });
      importedCount += 1;
    }
  }

  const items = await Testimonial.find().sort({ createdAt: -1 });
  res.json({
    message: `Synced ${googleData.reviews.length} Google reviews (${importedCount} new, ${updatedCount} updated).`,
    importedCount,
    updatedCount,
    rating: googleData.rating,
    totalReviews: googleData.userRatingCount,
    items,
  });
}));

router.post('/testimonials/bulk', asyncHandler(async (req, res) => {
  const input = Array.isArray(req.body?.reviews) ? req.body.reviews : [];
  if (!input.length) {
    return res.status(400).json({ message: 'Provide at least one review in reviews array.' });
  }

  if (input.length > 100) return res.status(400).json({ message: "Maximum 100 reviews per batch." });
  const created = [];
  for (const raw of input) {
    const clientName = String(raw.clientName || raw.name || '').trim();
    const reviewText = String(raw.reviewText || raw.text || raw.review || '').trim();
    const rating = Math.min(5, Math.max(1, Number(raw.rating || 5)));
    if (!clientName || !reviewText) continue;

    const exists = await Testimonial.findOne({ clientName, reviewText });
    if (exists) continue;

    const doc = await Testimonial.create({
      clientName,
      rating,
      reviewText,
      source: raw.source === 'clinic' ? 'clinic' : 'google',
      reviewTimeLabel: String(raw.reviewTimeLabel || raw.time || '').trim() || undefined,
      authorUrl: String(raw.authorUrl || '').trim() || undefined,
      isVisible: raw.isVisible !== false,
    });
    created.push(doc);
  }

  res.status(201).json({
    message: `Imported ${created.length} review${created.length === 1 ? '' : 's'}.`,
    items: created,
  });
}));

router.post('/gallery/bulk', setUploadFolder('gallery'), upload.array('images', 5), asyncHandler(async (req, res) => {
  const images = await GalleryImage.insertMany(req.files.map((file) => ({ title: file.originalname, category: req.body.category || 'General', isVisible: req.body.approved === 'true', image: { url: file.path, publicId: file.filename } })));
  res.status(201).json(images);
}));

export default router;
