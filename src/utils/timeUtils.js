/**
 * Determine if an entity is currently open based on its operating hours.
 * This mirrors the backend logic exactly, ensuring it runs on the frontend locally.
 *
 * @param {Object} entity - The entity object containing weeklyAvailability and specialHours
 * @returns {boolean} true if open, false if closed
 */
export const checkIsOpenNow = (entity) => {
  if (!entity) return false;

  const now = new Date();
  // Convert to IST (UTC+5:30)
  const istOffset = 5.5 * 60 * 60 * 1000;
  const istTime = new Date(now.getTime() + istOffset);

  const currentMinutes = istTime.getUTCHours() * 60 + istTime.getUTCMinutes();

  const yyyy = istTime.getUTCFullYear();
  const mm = String(istTime.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(istTime.getUTCDate()).padStart(2, '0');
  const todayStr = `${yyyy}-${mm}-${dd}`;

  // 1. Check special hours
  if (entity.specialHours && entity.specialHours.length > 0) {
    const specialDay = entity.specialHours.find((sh) => sh.date === todayStr);
    if (specialDay) {
      if (specialDay.status === 'Closed') return false;
      if (!specialDay.shifts || specialDay.shifts.length === 0) return false;
      return specialDay.shifts.some((shift) => {
        const [openH, openM] = (shift.open || '00:00').split(':').map(Number);
        const [closeH, closeM] = (shift.close || '23:59').split(':').map(Number);
        const openMin = openH * 60 + openM;
        const closeMin = closeH * 60 + closeM;
        if (closeMin < openMin) {
          return currentMinutes >= openMin || currentMinutes <= closeMin;
        }
        return currentMinutes >= openMin && currentMinutes <= closeMin;
      });
    }
  }

  // 2. Check weekly availability
  if (!entity.weeklyAvailability) return false;

  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const currentDay = days[istTime.getUTCDay()];

  let dayInfo = null;
  if (typeof entity.weeklyAvailability.get === 'function') {
    dayInfo = entity.weeklyAvailability.get(currentDay);
  } else if (typeof entity.weeklyAvailability === 'object') {
    dayInfo = entity.weeklyAvailability[currentDay];
  }

  if (!dayInfo || dayInfo.status === 'Closed') return false;

  const schedule = dayInfo.toObject ? dayInfo.toObject() : dayInfo;
  const shifts =
    schedule.shifts && schedule.shifts.length > 0
      ? schedule.shifts
      : schedule.open && schedule.close
        ? [{ open: schedule.open, close: schedule.close }]
        : [];

  if (shifts.length === 0) return false;

  return shifts.some((shift) => {
    const [openH, openM] = (shift.open || '00:00').split(':').map(Number);
    const [closeH, closeM] = (shift.close || '23:59').split(':').map(Number);
    const openMin = openH * 60 + openM;
    const closeMin = closeH * 60 + closeM;
    if (closeMin < openMin) {
      return currentMinutes >= openMin || currentMinutes <= closeMin;
    }
    return currentMinutes >= openMin && currentMinutes <= closeMin;
  });
};

export const formatTo12Hour = (timeStr) => {
  if (!timeStr) return '';
  const [hours, minutes] = timeStr.split(':');
  let h = parseInt(hours, 10);
  const ampm = h >= 12 ? 'PM' : 'AM';
  h = h % 12;
  h = h ? h : 12;
  return `${h}:${minutes} ${ampm}`;
};
