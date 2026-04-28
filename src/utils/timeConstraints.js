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
export function toMinutes(timeStr) {
  if (!timeStr) return null;
  const [h, m] = timeStr.split(':').map(Number);
  return h * 60 + m;
}

/**
 * Convert minutes-since-midnight back to "HH:MM" (24h).
 */
export function fromMinutes(mins) {
  const h = Math.floor(mins / 60) % 24;
  const m = mins % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

/**
 * Round minutes UP to next `step`-minute boundary.
 */
export function ceilToStep(mins, step = 15) {
  return Math.ceil(mins / step) * step;
}

/**
 * Get the availability for a specific date from weeklyAvailability.
 * @returns {{ shifts: Array<{open: string, close: string}>, status: string } | null}
 */
export function getAvailabilityForDate(selectedDate, weeklyAvailability) {
  if (!selectedDate || !weeklyAvailability) return null;

  const date = new Date(selectedDate + 'T00:00:00');
  const dayName = DAY_NAMES[date.getDay()];

  const avail = weeklyAvailability[dayName];
  if (!avail) return null;

  // Support both new multi-shift and old single-shift formats
  let shifts =
    avail.shifts && avail.shifts.length > 0
      ? avail.shifts
      : avail.open && avail.close
      ? [{ open: avail.open, close: avail.close }]
      : [];

  // Filter out any shifts with empty/missing times
  shifts = shifts.filter((s) => s.open && s.close);

  return {
    shifts,
    status: avail.status || (shifts.length > 0 ? 'Open' : 'Closed'),
  };
}

/**
 * Check if a time is within any of the provided shifts.
 */
export function isTimeInAnyShift(timeMin, shifts) {
  if (!shifts || shifts.length === 0) return false;

  return shifts.some((shift) => {
    const openMin = toMinutes(shift.open);
    const closeMin = toMinutes(shift.close);
    const overnight = closeMin < openMin;
    return isTimeInWindow(timeMin, openMin, closeMin, overnight);
  });
}

/**
 * Determine if the entity has overnight hours (close < open).
 */
export function isOvernightSchedule(openStr, closeStr) {
  const openMin = toMinutes(openStr);
  const closeMin = toMinutes(closeStr);
  return closeMin !== null && openMin !== null && closeMin < openMin;
}

/**
 * Check if time (in minutes) falls within the availability window.
 * Handles overnight correctly without normalisation hacks.
 */
export function isTimeInWindow(timeMin, openMin, closeMin, overnight) {
  if (overnight) {
    // Two valid blocks: [open, 23:59] and [00:00, close]
    return timeMin >= openMin || timeMin <= closeMin;
  }
  return timeMin >= openMin && timeMin <= closeMin;
}

/**
 * Returns true if the minute is considered "today" in an overnight context.
 * In a 6PM-2AM shift, 8PM is today (> open), 1AM is tomorrow (< close).
 */
export function isSameDayInShift(timeMin, openMin, closeMin, overnight) {
  if (!overnight) return true;
  return timeMin >= openMin; // if it's past opening, it's considered "today" in the shift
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
 * @param {Date} [opts.nowOverride]        - override current time (for testing)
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
  nowOverride,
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

  if (!avail || avail.status === 'Closed' || avail.shifts.length === 0) {
    result.closedDay = true;
    result.availabilityHint = 'Closed on this day';
    result.disabledHours = new Set(Array.from({ length: 24 }, (_, i) => i));
    result.disabledMinutes = () => new Set(Array.from({ length: 60 }, (_, i) => i));
    return result;
  }

  // For hints, use the overall range (first shift open to last shift close)
  // Note: this might be slightly misleading if there are gaps, but it's the best single-line hint.
  const sortedShifts = [...avail.shifts].sort((a, b) => toMinutes(a.open) - toMinutes(b.open));
  const firstOpen = sortedShifts[0].open;
  const lastClose = sortedShifts[sortedShifts.length - 1].close;

  result.openTime = firstOpen;
  result.closeTime = lastClose;

  const openMin = toMinutes(firstOpen);
  const closeMin = toMinutes(lastClose);
  const overnight = closeMin < openMin;

  result.availabilityHint = avail.shifts
    .map((s) => `${formatHintTime(s.open)} – ${formatHintTime(s.close)}`)
    .join(', ');

  // 2. Compute "earliest allowed" minute for same-day bookings
  let earliestAllowedMin = null; // null means no past-time constraint
  const now = nowOverride || new Date();

  // Format local date correctly (avoiding UTC timezone shift issues)
  const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  const isToday = selectedDate === todayStr;

  if (role === 'start' && isToday) {
    const nowMin = now.getHours() * 60 + now.getMinutes();
    earliestAllowedMin = nowMin + cutoffMinutes;
    // Note: if earliestAllowedMin >= 1440, it pushes into tomorrow.
  }

  const pairedMin = pairedTime ? toMinutes(pairedTime) : null;

  // 3. Build disabled logic
  const disabledHrs = new Set();
  const validMinutesCache = new Map(); // hour -> Set of valid minutes

  let anyMinuteValidForDay = false; // To track if the entire day has elapsed

  for (let h = 0; h < 24; h++) {
    const validMinutes = new Set();
    const hourStart = h * 60;

    for (let m = 0; m <= 59; m++) {
      const t = hourStart + m;
      if (
        isMinuteValid(t, avail.shifts, earliestAllowedMin, pairedMin, role, isToday)
      ) {
        validMinutes.add(m);
        anyMinuteValidForDay = true;
      }
    }

    if (validMinutes.size === 0) {
      disabledHrs.add(h);
    }
    validMinutesCache.set(h, validMinutes);
  }

  result.disabledHours = disabledHrs;
  result.disabledMinutes = (hour24) => {
    const validMins = validMinutesCache.get(hour24) || new Set();
    const disabledMins = new Set();
    for (let m = 0; m <= 59; m++) {
      if (!validMins.has(m)) disabledMins.add(m);
    }
    return disabledMins;
  };

  // 4. Handle "Too Late" scenario
  if (!anyMinuteValidForDay) {
    result.closedDay = true; // Effectively closed because the time has passed
    result.availabilityHint = 'No available slots remaining today';
    return result;
  }

  // 5. Compute defaultTime intelligently
  let defaultMin = null;

  if (role === 'start') {
    // Determine where to start searching for the default time
    let startSearch = openMin;

    if (earliestAllowedMin !== null) {
      if (overnight) {
        // Is earliestAllowedMin in the "tomorrow morning" block? (0 to closeMin)
        if (earliestAllowedMin <= closeMin) {
          startSearch = earliestAllowedMin; // e.g., 1:00 AM (60 mins)
        } else if (earliestAllowedMin > openMin) {
          startSearch = earliestAllowedMin; // e.g., 8:00 PM (1200 mins)
        }
      } else {
        if (earliestAllowedMin > openMin) {
          startSearch = earliestAllowedMin;
        }
      }
    }

    // Check 15-min increments (max 96 checks)
    for (let i = 0; i < 24 * 60; i += 15) {
      // Start trying at the ceil of our starting point
      let candidate = ceilToStep(startSearch, 15) + i;
      candidate = candidate % 1440; // Wrap around safely if overnight

      if (
        isMinuteValid(
          candidate,
          avail.shifts,
          earliestAllowedMin,
          pairedMin,
          role,
          isToday,
        )
      ) {
        defaultMin = candidate;
        break;
      }
    }
  } else if (role === 'end' && pairedMin !== null) {
    // Default end is start + 60, rounded up
    const candidateEnd = ceilToStep(pairedMin + 60, 15);
    const candidateWrapped = candidateEnd % 1440;

    // Is start + 60 valid?
    if (
      isMinuteValid(
        candidateWrapped,
        avail.shifts,
        earliestAllowedMin,
        pairedMin,
        role,
        isToday,
      )
    ) {
      defaultMin = candidateWrapped;
    } else {
      // Fallback: Just snap to the absolute closing time
      defaultMin = closeMin;
    }
  }

  // Final fallback (just in case no 15-min step matched, though unlikely if anyMinuteValidForDay is true)
  if (defaultMin === null) {
    // fallback to first valid minute available, irrespective of 15-min rounding
    for (let m = 0; m < 1440; m++) {
      if (
        isMinuteValid(m, avail.shifts, earliestAllowedMin, pairedMin, role, isToday)
      ) {
        defaultMin = ceilToStep(m, 15) % 1440;
        break;
      }
    }
  }

  result.defaultTime = defaultMin !== null ? fromMinutes(defaultMin) : null;

  return result;
}

/**
 * Core validation logic for a specific minute
 */
export function isMinuteValid(
  timeMin,
  shifts,
  earliestAllowedMin,
  pairedMin,
  role,
  isToday,
) {
  // 1. Must be in any availability shift
  if (!isTimeInAnyShift(timeMin, shifts)) {
    return false;
  }

  // 2. Must not be in the past (only applies if booking for today)
  if (isToday && earliestAllowedMin !== null) {
    // Check if timeMin is in the past
    // With multiple shifts, we need to be careful about overnight shifts.
    // However, the simple comparison works for most cases since earliestAllowedMin is also in minutes.
    
    // For overnight shifts, we might need more complex logic, but let's assume standard day for now
    // and see if we can reuse the logic from before.
    
    // Re-check each shift to see if it's overnight
    const currentShift = shifts.find(shift => {
      const oMin = toMinutes(shift.open);
      const cMin = toMinutes(shift.close);
      const overnight = cMin < oMin;
      return isTimeInWindow(timeMin, oMin, cMin, overnight);
    });

    if (currentShift) {
      const oMin = toMinutes(currentShift.open);
      const cMin = toMinutes(currentShift.close);
      const overnight = cMin < oMin;

      if (overnight) {
        if (timeMin >= oMin) {
          if (earliestAllowedMin < oMin) return false;
          if (timeMin < earliestAllowedMin) return false;
        } else if (timeMin <= cMin) {
          if (earliestAllowedMin < oMin) {
            if (timeMin < earliestAllowedMin) return false;
          }
        }
      } else {
        if (timeMin < earliestAllowedMin) return false;
      }
    }
  }

  // 3. Paired time relationships
  if (pairedMin !== null) {
    if (role === 'end') {
      // Find the shift containing the paired start time
      const startShift = shifts.find(s => {
        const oMin = toMinutes(s.open);
        const cMin = toMinutes(s.close);
        const overnight = cMin < oMin;
        return isTimeInWindow(pairedMin, oMin, cMin, overnight);
      });

      if (startShift) {
        const oMin = toMinutes(startShift.open);
        const cMin = toMinutes(startShift.close);
        const overnight = cMin < oMin;

        if (overnight) {
          const normTime = timeMin <= cMin ? timeMin + 1440 : timeMin;
          const normPaired = pairedMin <= cMin ? pairedMin + 1440 : pairedMin;
          if (normTime <= normPaired) return false;
        } else {
          if (timeMin <= pairedMin) return false;
        }
      } else {
        // If start time is somehow not in a shift, just do standard comparison
        if (timeMin <= pairedMin) return false;
      }
    }
  }

  return true;
}

/**
 * Format time for human-readable hint (12h format).
 */
export function formatHintTime(time24) {
  if (!time24) return '';
  const [H, M] = time24.split(':').map(Number);
  const period = H >= 12 ? 'PM' : 'AM';
  const h12 = H % 12 === 0 ? 12 : H % 12;
  return `${h12}:${String(M).padStart(2, '0')} ${period}`;
}
