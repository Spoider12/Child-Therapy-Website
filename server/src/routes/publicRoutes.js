import { Router } from 'express';
import SeoSettings from '../models/SeoSettings.js';
import GalleryImage from '../models/GalleryImage.js';
import { verifyForm } from '../middleware/antiSpam.js';
import { formLimiter } from '../middleware/requestSecurity.js';
import { appointmentInput, contactInput } from '../middleware/validation.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import Appointment from '../models/Appointment.js';
import ContactSubmission from '../models/ContactSubmission.js';
import Testimonial from '../models/Testimonial.js';
import { sendContactNotification } from '../services/mailService.js';
import { fetchGoogleReviews } from '../services/googleReviewsService.js';

const router = Router();

router.get('/testimonials', asyncHandler(async (req, res) => {
  if (process.env.PUBLISH_TESTIMONIALS !== 'true') return res.json({ configured: false, googleMapsUrl: process.env.GOOGLE_MAPS_URL || 'https://maps.app.goo.gl/Agmg7MwYb7p7xfG48', rating: null, totalReviews: 0, reviews: [] });
  const [dbTestimonials, googleResult] = await Promise.all([
    Testimonial.find({ isVisible: true }).sort({ createdAt: -1 }).lean(),
    fetchGoogleReviews().catch((error) => {
      console.error('Google Places review fetch failed:', error.name);
      return {
        configured: false,
        googleMapsUrl: process.env.GOOGLE_MAPS_URL?.trim() || 'https://maps.app.goo.gl/Agmg7MwYb7p7xfG48',
        rating: null,
        userRatingCount: null,
        reviews: [],
      };
    }),
  ]);

  const seenKeys = new Set();
  const reviews = [];

  for (const item of googleResult.reviews) {
    const key = item.externalId || `${item.clientName.toLowerCase()}::${item.reviewText.slice(0, 60).toLowerCase()}`;
    if (seenKeys.has(key)) continue;
    seenKeys.add(key);
    reviews.push({
      id: item.externalId || key,
      name: item.clientName,
      photoUrl: item.photoUrl || '',
      authorUrl: item.authorUrl || googleResult.googleMapsUrl,
      rating: item.rating,
      text: item.reviewText,
      time: item.reviewTimeLabel || 'Google Review',
      source: 'google',
    });
  }

  for (const item of dbTestimonials) {
    const key = item.externalId || `${item.clientName.toLowerCase()}::${item.reviewText.slice(0, 60).toLowerCase()}`;
    if (seenKeys.has(key)) continue;
    seenKeys.add(key);
    reviews.push({
      id: String(item._id),
      name: item.clientName,
      photoUrl: item.clientPhoto?.url || '',
      authorUrl: item.authorUrl || googleResult.googleMapsUrl,
      rating: item.rating,
      text: item.reviewText,
      time: item.reviewTimeLabel || (item.createdAt ? new Date(item.createdAt).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' }) : ''),
      source: item.source || 'clinic',
    });
  }

  const averageDbRating = reviews.length
    ? Number((reviews.reduce((sum, r) => sum + Number(r.rating || 0), 0) / reviews.length).toFixed(1))
    : null;

  res.json({
    configured: Boolean(googleResult.configured),
    googleMapsUrl: googleResult.googleMapsUrl,
    rating: googleResult.rating ?? averageDbRating,
    totalReviews: googleResult.userRatingCount ?? reviews.length,
    reviews,
  });
}));

router.get('/gallery', asyncHandler(async (req, res) => {
  if (process.env.PUBLISH_GALLERY !== 'true') return res.json({ items: [] });
  const items = await GalleryImage.find({ isVisible: true }).select('title category image.url').sort({ sortOrder:1, createdAt:-1 }).limit(100).lean();
  res.json({ items });
}));

// Public metadata is deliberately limited to fields intended for search engines.
router.get('/seo', asyncHandler(async (req, res) => {
  const item = await SeoSettings.findOne({}).select('metaTitle metaDescription openGraph -_id').lean();
  res.json(item || {});
}));

router.post('/appointments', formLimiter, verifyForm('appointment'), asyncHandler(async (req, res) => {
  res.set('Cache-Control', 'no-store');
  await Appointment.create(appointmentInput(req.body));
  res.status(201).json({ success: true, message: 'Appointment request submitted.' });
}));

router.post('/contacts', formLimiter, verifyForm('contact'), asyncHandler(async (req, res) => {
  res.set('Cache-Control', 'no-store');
  const contact = await ContactSubmission.create(contactInput(req.body));
  try {
    await sendContactNotification(contact);
  } catch (error) {
    console.error('Contact notification email failed:', error.name);
  }
  res.status(201).json({ success: true, message: 'Message submitted. Our team will contact you soon.' });
}));

export default router;
