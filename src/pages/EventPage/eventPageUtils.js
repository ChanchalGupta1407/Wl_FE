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
  if (!dateString) return 'upcoming';

  const eventStart = new Date(`${dateString}T${startTime || '00:00'}`);
  const eventEnd = new Date(`${dateString}T${endTime || startTime || '23:59'}`);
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

export const getDisplayVenueLabel = (event = {}) =>
  [event.venueName, event.location?.search || event.location?.city]
    .filter(Boolean)
    .join(', ');
