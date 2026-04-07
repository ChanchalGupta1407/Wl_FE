/**
 * Event Configuration Constants
 * Contains enums, constants, and configuration for event features
 * NO MOCK/SEED DATA - All event data comes from RTK Query API
 */

export const EVENT_REVIEW_STORAGE_KEY = 'workleisure_event_reviews';

export const EVENT_CATEGORY_OPTIONS = [
  'All Categories',
  'Networking',
  'Board Games',
  'Founder Talk',
  'Founder Meetup',
  'Workshop',
  'Game Night',
  'Community',
];

export const EVENT_FORM_CATEGORY_OPTIONS = EVENT_CATEGORY_OPTIONS.filter(
  (item) => item !== 'All Categories',
);

export const EVENT_CITY_OPTIONS = [
  'All Cities',
  'Jaipur',
  'Delhi',
  'Gurugram',
  'Noida',
  'Bengaluru',
  'Mumbai',
];

export const EVENT_TIME_OPTIONS = ['Any Time', 'Morning', 'Afternoon', 'Evening'];

export const EVENT_PAYMENT_METHODS = [
  {
    value: 'upi',
    label: 'UPI',
    note: 'Instant confirmation in demo mode.',
  },
  {
    value: 'card',
    label: 'Credit or Debit Card',
    note: 'Dummy gateway with card summary only.',
  },
  {
    value: 'netbanking',
    label: 'Net Banking',
    note: 'Simulated bank redirect and success state.',
  },
  {
    value: 'pay-at-venue',
    label: 'Pay At Venue',
    note: 'Seat is held with a pending payment tag.',
  },
];

export const EVENT_DEFAULT_IMAGE =
  'https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=1200&q=80';

// Event reviews utility functions
export const getStoredEventReviews = () => {
  if (typeof window === 'undefined') return {};

  try {
    const storedReviews = window.localStorage.getItem(EVENT_REVIEW_STORAGE_KEY);
    return storedReviews ? JSON.parse(storedReviews) : {};
  } catch (error) {
    console.error('Failed to read stored event reviews:', error);
    return {};
  }
};

export const mergeEventReviewData = (event) => {
  if (!event?._id) return event;

  const storedReviews = getStoredEventReviews();
  const reviewData = storedReviews[event._id];

  return reviewData ? { ...event, ...reviewData } : event;
};
