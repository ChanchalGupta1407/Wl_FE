/**
 * Smart Time Constraints Utility
 *
 * Computes which hours and minutes should be disabled in a time picker
 * based on:
 *   1. Entity weeklyAvailability (open/close/status per day)
 *   2. Current time + cutoff buffer (for today only)
 *   3. Paired time (start ↔ end relationship)
 *
 * This is a pure utility — zero UI, zero React.
 */

const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

/**
 * Convert "HH:MM" to minutes-since-midnight.
 */
function toMinutes(timeStr) {
  if (!timeStr) return null;
  const [h, m] = timeStr.split(':').map(Number);
  return h * 60 + m;
}

/**
 * Convert minutes-since-midnight back to "HH:MM" (24h).
 */
function fromMinutes(mins) {
  const h = Math.floor(mins / 60) % 24;
  const m = mins % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

/**
 * Round minutes UP to next `step`-minute boundary.
 */
function ceilToStep(mins, step = 15) {
  return Math.ceil(mins / step) * step;
}

/**
 * Get the availability for a specific date from weeklyAvailability.
 * @returns {{ open: string, close: string, status: string } | null}
 */
function getAvailabilityForDate(selectedDate, weeklyAvailability) {
  if (!selectedDate || !weeklyAvailability) return null;

  const date = new Date(selectedDate + 'T00:00:00');
  const dayName = DAY_NAMES[date.getDay()];

  const avail = weeklyAvailability[dayName];
  if (!avail) return null;

  return {
    open: avail.open || '00:00',
    close: avail.close || '23:59',
    status: avail.status || 'Open',
  };
}

/**
 * Determine if the entity has overnight hours (close < open).
 */
function isOvernightSchedule(openStr, closeStr) {
  const openMin = toMinutes(openStr);
  const closeMin = toMinutes(closeStr);
  return closeMin !== null && openMin !== null && closeMin < openMin;
}

/**
 * Check if time (in minutes) falls within the availability window.
 * Handles overnight wrapping.
 */
function isTimeInWindow(timeMin, openMin, closeMin, overnight) {
  if (overnight) {
    // e.g. open=18:00 (1080), close=02:00 (120)
    // Valid: 1080..1439 or 0..120
    return timeMin >= openMin || timeMin <= closeMin;
  }
  // Normal: open <= time <= close
  return timeMin >= openMin && timeMin <= closeMin;
}

/**
 * Main constraint computation.
 *
 * @param {Object} opts
 * @param {string} opts.selectedDate       – "YYYY-MM-DD"
 * @param {Object} opts.weeklyAvailability – entity's weeklyAvailability map
 * @param {'start'|'end'} opts.role        – which picker this is for
 * @param {string} [opts.pairedTime]       – the other picker's value ("HH:MM" 24h)
 * @param {number} [opts.cutoffMinutes=15] – booking cutoff buffer
 * @returns {{
 *   closedDay: boolean,
 *   openTime: string|null,
 *   closeTime: string|null,
 *   disabledHours: Set<number>,
 *   disabledMinutes: (hour24: number) => Set<number>,
 *   defaultTime: string|null,
 *   availabilityHint: string
 * }}
 */
export function getTimeConstraints({
  selectedDate,
  weeklyAvailability,
  role = 'start',
  pairedTime,
  cutoffMinutes = 15,
} = {}) {
  const result = {
    closedDay: false,
    openTime: null,
    closeTime: null,
    disabledHours: new Set(),
    disabledMinutes: () => new Set(),
    defaultTime: null,
    availabilityHint: '',
  };

  if (!selectedDate) return result;

  // 1. Get the day's availability
  const avail = getAvailabilityForDate(selectedDate, weeklyAvailability);

  if (!avail || avail.status === 'Closed') {
    result.closedDay = true;
    result.availabilityHint = 'Closed on this day';
    // Disable everything
    result.disabledHours = new Set(Array.from({ length: 24 }, (_, i) => i));
    result.disabledMinutes = () => new Set(Array.from({ length: 60 }, (_, i) => i));
    return result;
  }

  result.openTime = avail.open;
  result.closeTime = avail.close;

  const openMin = toMinutes(avail.open);
  const closeMin = toMinutes(avail.close);
  const overnight = isOvernightSchedule(avail.open, avail.close);

  result.availabilityHint = `Open ${formatHintTime(avail.open)} – ${formatHintTime(avail.close)}`;

  // 2. Determine the "earliest allowed" minute (for past-time disabling)
  let earliestAllowedMin = null; // null means no past-time constraint
  const now = new Date();
  const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;

  if (role === 'start' && selectedDate === todayStr) {
    const nowMin = now.getHours() * 60 + now.getMinutes();
    earliestAllowedMin = nowMin + cutoffMinutes;
  }

  // 3. Determine paired-time constraint
  const pairedMin = pairedTime ? toMinutes(pairedTime) : null;

  // 4. Build disabled hours
  const disabledHrs = new Set();

  for (let h = 0; h < 24; h++) {
    const hourStart = h * 60;       // xx:00
    const hourEnd = h * 60 + 59;    // xx:59

    // Check if ANY minute in this hour is valid
    let anyValidInHour = false;

    for (let m = 0; m <= 59; m++) {
      const t = hourStart + m;
      if (isMinuteValid(t, openMin, closeMin, overnight, earliestAllowedMin, pairedMin, role)) {
        anyValidInHour = true;
        break;
      }
    }

    if (!anyValidInHour) {
      disabledHrs.add(h);
    }
  }

  result.disabledHours = disabledHrs;

  // 5. Build disabled minutes function (called per-hour)
  result.disabledMinutes = (hour24) => {
    const disabled = new Set();
    for (let m = 0; m <= 59; m++) {
      const t = hour24 * 60 + m;
      if (!isMinuteValid(t, openMin, closeMin, overnight, earliestAllowedMin, pairedMin, role)) {
        disabled.add(m);
      }
    }
    return disabled;
  };

  // 6. Compute a sensible default time
  let defaultMin = openMin;

  if (earliestAllowedMin !== null) {
    // Use whichever is later: opening time or earliest allowed
    if (overnight) {
      // For overnight, opening could be e.g. 18:00 and earliest could be 10:00
      // If earliest is before open AND not in the valid tail, snap to open
      if (earliestAllowedMin >= openMin) {
        defaultMin = Math.max(openMin, earliestAllowedMin);
      } else if (earliestAllowedMin <= closeMin) {
        defaultMin = earliestAllowedMin;
      } else {
        defaultMin = openMin;
      }
    } else {
      defaultMin = Math.max(openMin, earliestAllowedMin);
    }
  }

  if (role === 'end' && pairedMin !== null) {
    // Default end = paired start + 1 hour
    const candidateEnd = pairedMin + 60;
    if (overnight) {
      defaultMin = candidateEnd % (24 * 60);
    } else {
      defaultMin = Math.min(candidateEnd, closeMin);
    }
  }

  // Round up to next 15-minute slot for cleanliness
  defaultMin = ceilToStep(defaultMin, 15);

  // Clamp within close if not overnight
  if (!overnight && defaultMin > closeMin) {
    defaultMin = closeMin;
  }
  if (defaultMin >= 24 * 60) {
    defaultMin = defaultMin % (24 * 60);
  }

  result.defaultTime = fromMinutes(defaultMin);

  return result;
}

/**
 * Check if a specific minute-of-day is a valid, selectable time.
 */
function isMinuteValid(timeMin, openMin, closeMin, overnight, earliestAllowedMin, pairedMin, role) {
  // Must be inside availability window
  if (!isTimeInWindow(timeMin, openMin, closeMin, overnight)) {
    return false;
  }

  // Normalize timeMin for comparison if overnight
  // If overnight, times from 0 to closeMin are effectively "next day" hours (1440+)
  const normTime = (overnight && timeMin <= closeMin) ? timeMin + 1440 : timeMin;

  // Must not be in the past (start role, today only)
  if (earliestAllowedMin !== null) {
    // earliestAllowedMin is calculated from nowMin + cutoff.
    // Since we only apply this if selectedDate === today, if it's 11pm Monday,
    // earliestAllowedMin is e.g. 1395. Our 12:15am (Tuesday) normTime is 1455.
    // 1455 < 1395 is FALSE, so it stays enabled.
    if (normTime < earliestAllowedMin) {
      return false;
    }
  }

  // Paired-time relationship
  if (pairedMin !== null) {
    const normPaired = (overnight && pairedMin <= closeMin) ? pairedMin + 1440 : pairedMin;

    if (role === 'end') {
      // End must be > start
      if (normTime <= normPaired) {
        return false;
      }
    }
    // We don't constrain start based on end to avoid circular UI lockup
  }

  return true;
}

/**
 * Format time for human-readable hint (12h format).
 */
function formatHintTime(time24) {
  if (!time24) return '';
  const [H, M] = time24.split(':').map(Number);
  const period = H >= 12 ? 'PM' : 'AM';
  const h12 = H % 12 === 0 ? 12 : H % 12;
  return `${h12}:${String(M).padStart(2, '0')} ${period}`;
}
