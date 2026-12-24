const DEFAULT_MAPS_URL = 'https://maps.app.goo.gl/Agmg7MwYb7p7xfG48';
const CACHE_TTL_MS = 6 * 60 * 60 * 1000;

let cache = {
  expiresAt: 0,
  placeId: null,
  data: null,
};

export function isGooglePlacesConfigured() {
  return Boolean(process.env.GOOGLE_PLACES_API_KEY && process.env.GOOGLE_PLACE_ID);
}

export function clearGoogleReviewsCache() {
  cache = { expiresAt: 0, placeId: null, data: null };
}

export async function fetchGoogleReviews({ forceRefresh = false } = {}) {
  const apiKey = process.env.GOOGLE_PLACES_API_KEY?.trim();
  const placeId = process.env.GOOGLE_PLACE_ID?.trim();
  const googleMapsUrl = process.env.GOOGLE_MAPS_URL?.trim() || DEFAULT_MAPS_URL;

  if (!apiKey || !placeId) {
    return {
      configured: false,
      googleMapsUrl,
      rating: null,
      userRatingCount: null,
      reviews: [],
    };
  }

  const now = Date.now();
  if (!forceRefresh && cache.data && cache.placeId === placeId && cache.expiresAt > now) {
    return cache.data;
  }

  const endpoint = `https://places.googleapis.com/v1/places/${encodeURIComponent(placeId)}`;
  const response = await fetch(endpoint, {
    headers: {
      'X-Goog-Api-Key': apiKey,
      'X-Goog-FieldMask': 'displayName,rating,userRatingCount,googleMapsUri,reviews',
    },
  });

  if (!response.ok) {
    const errorBody = await response.text().catch(() => '');
    throw new Error(`Google Places API error (${response.status}): ${errorBody || response.statusText}`);
  }

  const place = await response.json();
  const reviews = (place.reviews || [])
    .map((review) => ({
      externalId: review.name || '',
      clientName: review.authorAttribution?.displayName || 'Google Reviewer',
      photoUrl: review.authorAttribution?.photoUri || '',
      authorUrl: review.authorAttribution?.uri || place.googleMapsUri || googleMapsUrl,
      rating: Number(review.rating || 5),
      reviewText: review.text?.text || review.originalText?.text || '',
      reviewTimeLabel: review.relativePublishTimeDescription || '',
      publishedAt: review.publishTime || null,
      source: 'google',
    }))
    .filter((review) => review.reviewText.trim().length > 0);

  const result = {
    configured: true,
    placeName: place.displayName?.text || 'Active Learning Child Development Centre',
    googleMapsUrl: place.googleMapsUri || googleMapsUrl,
    rating: typeof place.rating === 'number' ? place.rating : null,
    userRatingCount: typeof place.userRatingCount === 'number' ? place.userRatingCount : null,
    reviews,
  };

  cache = {
    expiresAt: now + CACHE_TTL_MS,
    placeId,
    data: result,
  };

  return result;
}
