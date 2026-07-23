const asValidDate = (value) => {
  if (!value) return null;
  const nextDate = value instanceof Date ? value : new Date(value);
  return Number.isNaN(nextDate.getTime()) ? null : nextDate;
};

const pad2 = (value) => String(value).padStart(2, '0');
const DATE_ONLY_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const EVENT_TIME_ZONE = 'Asia/Kolkata';
const IST_OFFSET_MINUTES = 330;

const formatLocalDateParts = (date) =>
  `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;

const parseDateOnlyAsLocal = (value) => {
  if (!DATE_ONLY_PATTERN.test(String(value || ''))) return null;
  const [year, month, day] = String(value).split('-').map(Number);
  return new Date(year, month - 1, day);
};

export const getTimeZoneParts = (date, timeZone = EVENT_TIME_ZONE) => {
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  });

  const parts = formatter.formatToParts(date);
  const getPart = (type) => parts.find((part) => part.type === type)?.value || '';

  return {
    year: getPart('year'),
    month: getPart('month'),
    day: getPart('day'),
    hour: getPart('hour'),
    minute: getPart('minute'),
  };
};

const parseDateTimeInIST = (date, time) => {
  if (!DATE_ONLY_PATTERN.test(String(date || '')) || !String(time || '').trim()) {
    return null;
  }

  const [year, month, day] = String(date).split('-').map(Number);
  const [hour = 0, minute = 0] = String(time).split(':').map(Number);
  const utcMillis = Date.UTC(year, month - 1, day, hour, minute) - IST_OFFSET_MINUTES * 60 * 1000;
  return new Date(utcMillis);
};

/**
 * Extracts schedule information from an event object
 * All datetimes are stored in UTC on backend, converted to local time for display
 * @param {Object|string} eventOrDate - Event object or date string
 * @param {string} maybeStartTime - Start time string (only if first param is date string)
 * @param {string} maybeEndTime - End time string (only if first param is date string)
 * @returns {Object} Schedule object with startDateTime, endDateTime, date, startTime, endTime in local time
 */
export const getEventSchedule = (eventOrDate, maybeStartTime, maybeEndTime) => {
  if (typeof eventOrDate === 'object' && eventOrDate !== null) {
    const startDateTime = asValidDate(eventOrDate.startDateTime);
    const endDateTime = asValidDate(eventOrDate.endDateTime);
    const legacyDate = eventOrDate.date || '';
    const legacyStartTime = eventOrDate.startTime || '';
    const legacyEndTime = eventOrDate.endTime || '';

    if (startDateTime || endDateTime) {
      const normalizedStart =
        startDateTime || parseDateTimeInIST(legacyDate, legacyStartTime || '00:00');
      let normalizedEnd =
        endDateTime || parseDateTimeInIST(legacyDate, legacyEndTime || legacyStartTime || '23:59');

      if (normalizedStart && normalizedEnd && normalizedEnd <= normalizedStart) {
        normalizedEnd = new Date(normalizedEnd.getTime() + 24 * 60 * 60 * 1000);
      }

      const startParts = normalizedStart ? getTimeZoneParts(normalizedStart) : null;
      const endParts = normalizedEnd ? getTimeZoneParts(normalizedEnd) : null;

      return {
        startDateTime: normalizedStart,
        endDateTime: normalizedEnd,
        date: startParts
          ? `${startParts.year}-${startParts.month}-${startParts.day}`
          : legacyDate,
        startTime: startParts ? `${startParts.hour}:${startParts.minute}` : legacyStartTime,
        endTime: endParts ? `${endParts.hour}:${endParts.minute}` : legacyEndTime,
      };
    }

    if (legacyDate || legacyStartTime || legacyEndTime) {
      return getEventSchedule(legacyDate, legacyStartTime, legacyEndTime);
    }

    return { startDateTime: null, endDateTime: null, date: '', startTime: '', endTime: '' };
  }

  const date = eventOrDate || '';
  const startTime = maybeStartTime || '';
  const endTime = maybeEndTime || '';

  if (!date) {
    return { startDateTime: null, endDateTime: null, date: '', startTime, endTime };
  }

  const startDateTime = parseDateTimeInIST(date, startTime || '00:00');
  let endDateTime = parseDateTimeInIST(date, endTime || startTime || '23:59');

  if (startDateTime && endDateTime && endDateTime <= startDateTime) {
    endDateTime = new Date(endDateTime.getTime() + 24 * 60 * 60 * 1000);
  }

  return { startDateTime, endDateTime, date, startTime, endTime };
};

export const formatDate = (dateString) => {
  if (!dateString) return '-';

  const date =
    dateString instanceof Date
      ? dateString
      : parseDateOnlyAsLocal(dateString) || new Date(dateString);
  if (Number.isNaN(date.getTime())) return dateString;

  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    timeZone: EVENT_TIME_ZONE,
  });
};

export const formatCurrency = (amount = 0) => `Rs. ${Number(amount || 0)}`;

/**
 * Given an event's active, non-expired, non-hidden coupons, compute the lowest
 * effective per-seat price that a user could pay after applying one coupon.
 * Returns null if no valid coupon discount can be computed.
 */
const getLowestCouponPrice = (basePrice, coupons = []) => {
  const now = new Date();
  let lowestPrice = null;

  for (const coupon of coupons) {
    // Skip hidden, inactive, or expired coupons
    if (coupon.isHidden || coupon.isActive === false) continue;

    const expiryRaw = coupon.expiryDate || coupon.expiryDateTime || coupon.valid_until;
    if (expiryRaw && new Date(expiryRaw) < now) continue;

    const discountVal = Number(coupon.discountValue || 0);
    if (discountVal <= 0) continue;

    let effectivePrice;
    if (coupon.discountType === 'Value' || coupon.discount_type === 'fixed_amount') {
      effectivePrice = Math.max(0, basePrice - discountVal);
    } else {
      // Percentage
      effectivePrice = Math.max(0, basePrice - Math.round((basePrice * discountVal) / 100));
    }

    if (lowestPrice === null || effectivePrice < lowestPrice) {
      lowestPrice = effectivePrice;
    }
  }

  return lowestPrice;
};

export const formatPrice = (event = {}) => {
  if ((event.pricingType || 'Free') === 'Free') return 'Free';

  const basePrice = Number(event.price || 0);

  // Determine the floor price from group offers (1-seat baseline stays at basePrice)
  let floorFromOffers = basePrice;
  if (event.groupingOffers && event.groupingOffers.length > 0) {
    const validOfferPrices = event.groupingOffers
      .map((offer) => Number(offer.price || 0))
      .filter((price) => price > 0);

    if (validOfferPrices.length > 0) {
      floorFromOffers = Math.min(basePrice, ...validOfferPrices);
    }
  }

  // Compute the best (lowest) coupon-adjusted price from the base seat price
  const activeCoupons = Array.isArray(event.coupons) ? event.coupons : [];
  const lowestCouponPrice = getLowestCouponPrice(basePrice, activeCoupons);

  // Pick the absolute minimum across offers and coupons
  const displayPrice =
    lowestCouponPrice !== null
      ? Math.min(floorFromOffers, lowestCouponPrice)
      : floorFromOffers;

  if (displayPrice < basePrice) {
    return `Starting from Rs. ${displayPrice}`;
  }

  return formatCurrency(basePrice);
};

export const formatCategoryLabel = (category) =>
  Array.isArray(category) ? category.join(', ') : category || '-';

export const parseParticipantFaq = (rawFaq = '') => {
  const content = String(rawFaq || '').trim();
  if (!content) return [];

  const blocks = content
    .split(/\n\s*\n/)
    .map((block) => block.trim())
    .filter(Boolean);

  const parsedBlocks = blocks
    .map((block) => {
      const lines = block
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean);

      if (!lines.length) return null;

      const questionLine = lines.find((line) => /^q(uestion)?\s*:/i.test(line));
      const answerLines = lines.filter((line) => /^a(nswer)?\s*:/i.test(line));

      if (questionLine || answerLines.length) {
        const question = (questionLine || lines[0])
          .replace(/^q(uestion)?\s*:/i, '')
          .replace(/^\d+\.\s*/, '')
          .trim();
        const answer = answerLines
          .map((line) => line.replace(/^a(nswer)?\s*:/i, '').trim())
          .join('\n')
          .trim();

        return question && answer ? { question, answer } : null;
      }

      if (lines.length >= 2) {
        return {
          question: lines[0].replace(/^\d+\.\s*/, '').trim(),
          answer: lines.slice(1).join('\n'),
        };
      }

      return null;
    })
    .filter(Boolean);

  if (parsedBlocks.length) {
    return parsedBlocks;
  }

  const lines = content
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);

  const alternatingPairs = [];
  for (let index = 0; index < lines.length; index += 2) {
    const question = lines[index];
    const answer = lines[index + 1];

    if (question && answer) {
      alternatingPairs.push({
        question: question.replace(/^\d+\.\s*/, '').trim(),
        answer,
      });
    }
  }

  if (alternatingPairs.length) {
    return alternatingPairs;
  }

  const inlinePairs = content
    .split(/\?\s+/)
    .map((item) => item.trim())
    .filter(Boolean);

  if (inlinePairs.length >= 2) {
    return inlinePairs
      .map((item, index, source) => {
        if (index % 2 !== 0) return null;
        const question = `${item.replace(/^\d+\.\s*/, '').trim()}?`;
        const answer = source[index + 1];
        return answer ? { question, answer } : null;
      })
      .filter(Boolean);
  }

  return [];
};

export const formatAttendees = (count) => `${count}+ joined`;

export const getEventStatusLabel = (event = {}) => {
  if ((event.joinedStatus || '').trim()) return event.joinedStatus;
  if ((event.status || '').trim()) return event.status;
  return 'Approved';
};

export const getTimeBucket = (time) => {
  const hour = Number(time?.split(':')?.[0] || 0);
  if (hour < 12) return 'Morning';
  if (hour < 17) return 'Afternoon';
  return 'Evening';
};

export const formatTimeTo12Hour = (time) => {
  if (!time) return '-';

  const [hour = '0', minute = '00'] = time.split(':');
  const date = new Date();
  date.setHours(Number(hour), Number(minute), 0, 0);

  return date.toLocaleTimeString('en-IN', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
};

export const formatTimeRange = (startTimeOrEvent, endTime) => {
  // Handle both old signature: formatTimeRange(startTime, endTime)
  // and new signature: formatTimeRange(event)
  if (typeof startTimeOrEvent === 'object' && startTimeOrEvent !== null) {
    const { startTime, endTime: eventEndTime } = getEventSchedule(startTimeOrEvent);
    if (!startTime && !eventEndTime) return '-';
    if (!eventEndTime) return formatTimeTo12Hour(startTime);
    return `${formatTimeTo12Hour(startTime)} - ${formatTimeTo12Hour(eventEndTime)}`;
  }

  const startTime = startTimeOrEvent || '';
  if (!startTime && !endTime) return '-';
  if (!endTime) return formatTimeTo12Hour(startTime);
  return `${formatTimeTo12Hour(startTime)} - ${formatTimeTo12Hour(endTime)}`;
};

export const getEventDateStatus = (eventObject, startTime = '00:00', endTime = '23:59') => {
  // Support both new format (event object) and legacy format (date string, startTime, endTime)
  const eventInput =
    typeof eventObject === 'object' && eventObject !== null
      ? eventObject
      : { date: eventObject, startTime, endTime };

  const { startDateTime: eventStart, endDateTime: eventEnd } = getEventSchedule(eventInput);
  if (!eventStart || !eventEnd) return 'upcoming';
  if (Number.isNaN(eventStart.getTime()) || Number.isNaN(eventEnd.getTime())) return 'upcoming';

  const now = new Date();
  const todayStart = new Date(now);
  todayStart.setHours(0, 0, 0, 0);
  const todayEnd = new Date(now);
  todayEnd.setHours(23, 59, 59, 999);

  if (eventEnd.getTime() < now.getTime()) return 'past';
  if (eventStart.getTime() > todayEnd.getTime()) return 'upcoming';
  if (eventStart.getTime() < todayStart.getTime()) return 'today';
  return 'upcoming';
};

export const getEventSortTime = (event = {}) => {
  const { startDateTime } = getEventSchedule(event);
  return startDateTime ? startDateTime.getTime() : Number.POSITIVE_INFINITY;
};

export const getDisplayVenueLabel = (event = {}) =>
  [event.venueName, event.location?.search || event.location?.city]
    .filter(Boolean)
    .join(', ');
