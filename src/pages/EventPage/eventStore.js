import {
  EVENT_DEFAULT_IMAGE,
  EVENT_REVIEW_STORAGE_KEY,
  HOSTED_SEED_EVENTS,
  PUBLIC_SEED_EVENTS,
} from './eventMockData';
import { getEventSortTime } from './eventPageUtils';

const EVENT_STORE_KEY = 'workleisure_frontend_events_v2';

const buildLocation = (event = {}) => ({
  search: event.location?.search || event.city || event.venueName || '',
  fullAddress: event.location?.fullAddress || event.venueAddress || '',
  city: event.location?.city || event.city || '',
  state: event.location?.state || '',
  postalCode: event.location?.postalCode || '',
});

const normalizeCategories = (category) => {
  if (Array.isArray(category)) return category.filter(Boolean);
  if (category) return [category];
  return [];
};

const normalizeAttendees = (attendees = []) =>
  Array.isArray(attendees)
    ? attendees.map((attendee) => ({
        userId: attendee.userId || '',
        userName: attendee.userName || 'Current User',
        bookedSeats: Number(attendee.bookedSeats || 1),
        totalAmount: Number(attendee.totalAmount || 0),
        appliedCoupon: attendee.appliedCoupon || null,
        paymentMethod: attendee.paymentMethod || '',
        paymentStatus: attendee.paymentStatus || (Number(attendee.totalAmount || 0) > 0 ? 'Paid' : 'Free'),
        joinedStatus: attendee.joinedStatus || 'Confirmed',
        registeredAt: attendee.registeredAt || new Date().toISOString(),
      }))
    : [];

const toBaseEvent = (event = {}) => {
  const capacity = Number(event.capacity || 0);
  const attendees = normalizeAttendees(event.attendees);
  const bookedSeats = attendees.reduce((sum, attendee) => sum + Number(attendee.bookedSeats || 0), 0);
  const remainingSeats =
    typeof event.remainingSeats === 'number'
      ? event.remainingSeats
      : Math.max(capacity - bookedSeats, 0);

  return {
    _id: event._id || `event-${Date.now()}`,
    title: event.title || '',
    tagline: event.tagline || '',
    images: Array.isArray(event.images)
      ? event.images.filter(Boolean)
      : event.image
        ? [event.image]
        : [],
    image:
      event.image ||
      (Array.isArray(event.images) ? event.images.find(Boolean) : null) ||
      EVENT_DEFAULT_IMAGE,
    description: event.description || '',
    category: normalizeCategories(event.category),
    startDateTime: event.startDateTime || '',
    endDateTime: event.endDateTime || '',
    date: event.date || '',
    startTime: event.startTime || '',
    endTime: event.endTime || '',
    capacity,
    remainingSeats,
    pricingType: event.pricingType || (Number(event.price || 0) > 0 ? 'Paid' : 'Free'),
    price: Number(event.price || 0),
    status: event.status || 'Pending Approval',
    rules: event.rules || '',
    venueId: event.venueId || '',
    venueName: event.venueName || '',
    venueAddress: event.venueAddress || event.location?.fullAddress || '',
    hostId: event.hostId || '',
    hostName: event.hostName || 'Current User',
    location: buildLocation(event),
    groupingOffers: Array.isArray(event.groupingOffers) ? event.groupingOffers : [],
    questionnaire: event.questionnaire || '',
    coupons: Array.isArray(event.coupons) ? event.coupons : [],
    internalNotes: event.internalNotes || '',
    attendees,
    createdBy: event.createdBy || event.hostId || '',
    createdAt: event.createdAt || new Date().toISOString(),
    updatedAt: event.updatedAt || new Date().toISOString(),
    visibility: event.visibility || 'public',
    source: event.source || 'seed',
    notifications: {
      venueOwnerNotified: event.notifications?.venueOwnerNotified ?? true,
      adminNotified: event.notifications?.adminNotified ?? true,
      lastNotificationAt: event.notifications?.lastNotificationAt || new Date().toISOString(),
    },
  };
};

const seedEvents = [...HOSTED_SEED_EVENTS, ...PUBLIC_SEED_EVENTS].map((event) => toBaseEvent(event));

const readEventReviews = () => {
  if (typeof window === 'undefined') return {};

  try {
    const storedReviews = window.localStorage.getItem(EVENT_REVIEW_STORAGE_KEY);
    return storedReviews ? JSON.parse(storedReviews) : {};
  } catch (error) {
    console.error('Failed to read stored event reviews:', error);
    return {};
  }
};

const writeEventReviews = (reviews) => {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(EVENT_REVIEW_STORAGE_KEY, JSON.stringify(reviews));
};

const applyStoredReviews = (events) => {
  const reviews = readEventReviews();
  return events.map((event) => (reviews[event._id] ? { ...event, ...reviews[event._id] } : event));
};

const sortEvents = (events) =>
  [...events].sort((left, right) => {
    const leftTime = getEventSortTime(left);
    const rightTime = getEventSortTime(right);
    return leftTime - rightTime;
  });

export const getStoredEvents = () => {
  if (typeof window === 'undefined') {
    return sortEvents(applyStoredReviews(seedEvents));
  }

  try {
    const raw = window.localStorage.getItem(EVENT_STORE_KEY);
    const parsed = raw ? JSON.parse(raw) : seedEvents;
    return sortEvents(applyStoredReviews(parsed.map((event) => toBaseEvent(event))));
  } catch (error) {
    console.error('Failed to read stored events:', error);
    return sortEvents(applyStoredReviews(seedEvents));
  }
};

export const saveStoredEvents = (events) => {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(EVENT_STORE_KEY, JSON.stringify(sortEvents(events.map((event) => toBaseEvent(event)))));
};

export const initializeEventStore = () => {
  if (typeof window === 'undefined') return [];
  const events = getStoredEvents();
  saveStoredEvents(events);
  return events;
};

export const getEventById = (eventId) =>
  getStoredEvents().find((event) => String(event._id) === String(eventId)) || null;

export const getVenueEvents = (venueId) =>
  getStoredEvents().filter(
    (event) =>
      String(event.venueId) === String(venueId) &&
      event.status === 'Approved' &&
      event.visibility === 'public',
  );

export const getPublicEvents = () =>
  getStoredEvents().filter((event) => event.status === 'Approved' && event.visibility === 'public');

export const getPendingEvents = () =>
  getStoredEvents().filter((event) => String(event.status || '').toLowerCase() === 'pending approval');

export const upsertEvent = (eventInput) => {
  const events = getStoredEvents();
  const normalizedEvent = toBaseEvent({
    ...eventInput,
    updatedAt: new Date().toISOString(),
  });

  const existingIndex = events.findIndex((event) => String(event._id) === String(normalizedEvent._id));
  const nextEvents = [...events];

  if (existingIndex >= 0) {
    nextEvents[existingIndex] = {
      ...nextEvents[existingIndex],
      ...normalizedEvent,
      attendees:
        normalizedEvent.attendees.length > 0
          ? normalizedEvent.attendees
          : nextEvents[existingIndex].attendees || [],
    };
  } else {
    nextEvents.unshift(normalizedEvent);
  }

  saveStoredEvents(nextEvents);
  return normalizedEvent;
};

export const reviewEvent = (eventId, updates = {}) => {
  const nextEvents = getStoredEvents().map((event) =>
    String(event._id) === String(eventId)
      ? {
          ...event,
          ...updates,
          updatedAt: new Date().toISOString(),
        }
      : event,
  );

  saveStoredEvents(nextEvents);

  const reviews = readEventReviews();
  writeEventReviews({
    ...reviews,
    [eventId]: {
      ...(reviews[eventId] || {}),
      ...updates,
    },
  });

  return nextEvents.find((event) => String(event._id) === String(eventId)) || null;
};

export const registerForEvent = ({
  eventId,
  userId,
  userName,
  bookedSeats = 1,
  totalAmount = 0,
  appliedCoupon = null,
  paymentMethod = '',
  paymentStatus,
}) => {
  const events = getStoredEvents();
  let updatedEvent = null;

  const nextEvents = events.map((event) => {
    if (String(event._id) !== String(eventId)) return event;

    const attendees = Array.isArray(event.attendees) ? [...event.attendees] : [];
    const registration = {
      userId,
      userName: userName || 'Current User',
      bookedSeats: Number(bookedSeats || 1),
      totalAmount: Number(totalAmount || 0),
      appliedCoupon,
      paymentMethod,
      paymentStatus:
        paymentStatus || (Number(totalAmount || 0) > 0 ? (paymentMethod === 'pay-at-venue' ? 'Pending' : 'Paid') : 'Free'),
      joinedStatus: 'Confirmed',
      registeredAt: new Date().toISOString(),
    };

    const existingIndex = attendees.findIndex((attendee) => String(attendee.userId) === String(userId));
    if (existingIndex >= 0) {
      attendees[existingIndex] = registration;
    } else {
      attendees.push(registration);
    }

    const usedSeats = attendees.reduce((sum, attendee) => sum + Number(attendee.bookedSeats || 0), 0);
    updatedEvent = {
      ...event,
      attendees,
      remainingSeats: Math.max(Number(event.capacity || 0) - usedSeats, 0),
      updatedAt: new Date().toISOString(),
    };

    return updatedEvent;
  });

  saveStoredEvents(nextEvents);
  return updatedEvent;
};

export const getHostedEventsForUser = (user = {}) => {
  const userId = user?.id || user?._id;
  const userName = user?.name;

  return getStoredEvents().filter((event) => {
    if (userId && String(event.hostId) === String(userId)) return true;
    if (userName && event.hostName === userName) return true;
    return false;
  });
};

export const getJoinedEventsForUser = (user = {}) => {
  const userId = user?.id || user?._id;
  const userName = user?.name;

  return getStoredEvents()
    .filter((event) =>
      (event.attendees || []).some((attendee) => {
        if (userId && String(attendee.userId) === String(userId)) return true;
        if (userName && attendee.userName === userName) return true;
        return false;
      }),
    )
    .map((event) => {
      const attendee = (event.attendees || []).find((item) => {
        if (userId && String(item.userId) === String(userId)) return true;
        if (userName && item.userName === userName) return true;
        return false;
      });

      return {
        ...event,
        joinedStatus: attendee?.joinedStatus || 'Confirmed',
        bookedSeats: attendee?.bookedSeats || 1,
        totalAmount: attendee?.totalAmount || 0,
        paymentMethod: attendee?.paymentMethod || '',
        paymentStatus: attendee?.paymentStatus || 'Free',
      };
    });
};

export const getEventsForVenueOwner = (venueId) =>
  getStoredEvents().filter((event) => String(event.venueId) === String(venueId));
