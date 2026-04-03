const asValidDate = (value) => {
  if (!value) return null;
  const nextDate = value instanceof Date ? value : new Date(value);
  return Number.isNaN(nextDate.getTime()) ? null : nextDate;
};

const pad2 = (value) => String(value).padStart(2, '0');

export const getEventSchedule = (eventOrDate, maybeStartTime, maybeEndTime) => {
  if (typeof eventOrDate === 'object' && eventOrDate !== null) {
    if (eventOrDate.date && eventOrDate.startTime && eventOrDate.endTime) {
      return getEventSchedule(eventOrDate.date, eventOrDate.startTime, eventOrDate.endTime);
    }

    const startDateTime = asValidDate(eventOrDate.startDateTime);
    const endDateTime = asValidDate(eventOrDate.endDateTime);

    if (startDateTime && endDateTime) {
      return {
        startDateTime,
        endDateTime,
        date: `${startDateTime.getFullYear()}-${pad2(startDateTime.getMonth() + 1)}-${pad2(startDateTime.getDate())}`,
        startTime: `${pad2(startDateTime.getHours())}:${pad2(startDateTime.getMinutes())}`,
        endTime: `${pad2(endDateTime.getHours())}:${pad2(endDateTime.getMinutes())}`,
      };
    }

    return getEventSchedule(eventOrDate.date, eventOrDate.startTime, eventOrDate.endTime);
  }

  const date = eventOrDate || '';
  const startTime = maybeStartTime || '';
  const endTime = maybeEndTime || '';

  if (!date) {
    return { startDateTime: null, endDateTime: null, date: '', startTime, endTime };
  }

  const startDateTime = asValidDate(`${date}T${startTime || '00:00'}`);
  let endDateTime = asValidDate(`${date}T${endTime || startTime || '23:59'}`);

  if (startDateTime && endDateTime && endDateTime <= startDateTime) {
    endDateTime = new Date(endDateTime.getTime() + 24 * 60 * 60 * 1000);
  }

  return { startDateTime, endDateTime, date, startTime, endTime };
};

export const formatDate = (dateString) => {
  if (!dateString) return '-';

  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return dateString;

  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

export const formatCurrency = (amount = 0) => `Rs. ${Number(amount || 0)}`;

export const formatPrice = (event = {}) =>
  (event.pricingType || 'Free') === 'Free' ? 'Free' : formatCurrency(event.price);

export const formatCategoryLabel = (category) =>
  Array.isArray(category) ? category.join(', ') : category || '-';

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

export const formatTimeRange = (startTime, endTime) => {
  if (!startTime && !endTime) return '-';
  if (!endTime) return formatTimeTo12Hour(startTime);
  return `${formatTimeTo12Hour(startTime)} - ${formatTimeTo12Hour(endTime)}`;
};

export const getEventDateStatus = (dateString, startTime = '00:00', endTime = '23:59') => {
  const eventInput =
    typeof dateString === 'object' && dateString !== null
      ? dateString
      : { date: dateString, startTime, endTime };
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
