import { Router } from 'express';
import { asyncHandler } from '../middleware/errorHandler.js';
import Appointment from '../models/Appointment.js';
import ContactSubmission from '../models/ContactSubmission.js';
import Testimonial from '../models/Testimonial.js';
import { sendContactNotification } from '../services/mailService.js';
import { fetchGoogleReviews } from '../services/googleReviewsService.js';

const router = Router();

router.get('/testimonials', asyncHandler(async (req, res) => {
  const [dbTestimonials, googleResult] = await Promise.all([
    Testimonial.find({ isVisible: true }).sort({ createdAt: -1 }).lean(),
    fetchGoogleReviews().catch((error) => {
      console.error('Google Places review fetch failed:', error.message);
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
    ? Number((reviews.reduce((sum, r) => sum + Number(r.rating || 5), 0) / reviews.length).toFixed(1))
    : null;

  res.json({
    configured: Boolean(googleResult.configured),
    googleMapsUrl: googleResult.googleMapsUrl,
    rating: googleResult.rating ?? averageDbRating,
    totalReviews: googleResult.userRatingCount ?? reviews.length,
    reviews,
  });
}));

router.post('/appointments', asyncHandler(async (req, res) => {
  const appointment = await Appointment.create({
    parentName: req.body.parentName,
    childName: req.body.childName || req.body.patientName,
    age: req.body.age,
    phone: req.body.phone,
    email: req.body.email,
    therapyType: req.body.therapyType || req.body.therapy,
    appointmentDate: req.body.appointmentDate || req.body.preferredDate,
  });

  res.status(201).json({ message: 'Appointment request submitted.', appointment });
}));

router.post('/contacts', asyncHandler(async (req, res) => {
  const contact = await ContactSubmission.create({
    name: req.body.name,
    email: req.body.email,
    phone: req.body.phone,
    service: req.body.service,
    message: req.body.message,
  });

  let emailResult = { sent: false };
  try {
    emailResult = await sendContactNotification(contact);
  } catch (error) {
    console.error('Contact notification email failed:', error.message);
    emailResult = { sent: false, reason: error.message };
  }

  res.status(201).json({
    message: emailResult.sent
      ? 'Message submitted and emailed successfully.'
      : 'Message submitted. Email notification is not configured yet.',
    contact,
    emailSent: emailResult.sent,
    emailReason: emailResult.reason,
  });
}));

export default router;