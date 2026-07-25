import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import CommonTimePickerV2 from './CommonTimePickerV2';

const pad2 = (n) => String(n).padStart(2, '0');

const format12hLabel = (time24) => {
  if (!time24) return '';
  const [H, M] = time24.split(':').map(Number);
  const period = H >= 12 ? 'PM' : 'AM';
  const hour12 = H % 12 === 0 ? 12 : H % 12;
  return `${pad2(hour12)}:${pad2(M)} ${period}`;
};

const to24hValue = (hour12, minute, period) => {
  let h = Number(hour12);
  const m = Number(minute);

  if (period === 'AM') {
    if (h === 12) h = 0;
  } else {
    if (h !== 12) h = h + 12;
  }

  return `${pad2(h)}:${pad2(m)}`;
};

/**
 * Convert a 24h hour (0-23) to its 12h representation string (01-12).
 */
const to12hString = (h24) => {
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return pad2(h12);
};

/**
 * Convert a 12h hour string + period to 24h hour number.
 */
const to24hHour = (hour12Str, period) => {
  let h = Number(hour12Str);
  if (period === 'AM') {
    if (h === 12) h = 0;
  } else {
    if (h !== 12) h += 12;
  }
  return h;
};

const CommonTimePicker = ({
  variant = 'v1',
  value,
  onChange,
  disabled = false,
  placeholder = 'hh:mm',
  className = '',
  theme = 'dark', // 'dark' | 'light'
  // Smart constraint props
  disabledHours, // Set<number> of disabled hours in 24h format (0-23)
  disabledMinutes, // (hour24: number) => Set<number> of disabled minutes
  closedDay = false, // If true, show "Closed" state instead of picker
  availabilityHint = '', // e.g. "Open 9:00 AM – 6:00 PM"
  defaultTime, // Optional default time "HH:MM" 24h format
}) => {
  // ── V2 delegation ──
  if (variant === 'v2') {
    return (
      <CommonTimePickerV2
        value={value}
        onChange={onChange}
        disabled={disabled}
        placeholder={placeholder}
        className={className}
        theme={theme}
        disabledHours={disabledHours}
        disabledMinutes={disabledMinutes}
        closedDay={closedDay}
        availabilityHint={availabilityHint}
        defaultTime={defaultTime}
      />
    );
  }

  const wrapperRef = useRef(null);
  const popupRef = useRef(null);
  const hourListRef = useRef(null);
  const minuteListRef = useRef(null);

  const [open, setOpen] = useState(false);
  const [popupStyle, setPopupStyle] = useState({});
  const ignoreScrollUntil = useRef(0);

  const hours = useMemo(() => Array.from({ length: 12 }, (_, i) => pad2(i + 1)), []);
  const minutes = useMemo(() => Array.from({ length: 60 }, (_, i) => pad2(i)), []);
  const periods = useMemo(() => ['AM', 'PM'], []);

  const initial = useMemo(() => {
    if (!value) return { h: '01', m: '00', p: 'AM' };

    const [H, M] = value.split(':').map(Number);
    const period = H >= 12 ? 'PM' : 'AM';
    const hour12 = H % 12 === 0 ? 12 : H % 12;

    return {
      h: pad2(hour12),
      m: pad2(M),
      p: period,
    };
  }, [value]);

  const [selectedHour, setSelectedHour] = useState(initial.h);
  const [selectedMinute, setSelectedMinute] = useState(initial.m);
  const [selectedPeriod, setSelectedPeriod] = useState(initial.p);

  useEffect(() => {
    setSelectedHour(initial.h);
    setSelectedMinute(initial.m);
    setSelectedPeriod(initial.p);
  }, [initial]);

  const finalValue24 = useMemo(() => {
    return to24hValue(selectedHour, selectedMinute, selectedPeriod);
  }, [selectedHour, selectedMinute, selectedPeriod]);

  const displayValue = value ? format12hLabel(value) : '';

  // -- Constraint helpers --

  /**
   * Check if a specific 12h hour + period is disabled.
   */
  const isHourDisabled = (hour12Str, period) => {
    if (!disabledHours || disabledHours.size === 0) return false;
    const h24 = to24hHour(hour12Str, period);
    return disabledHours.has(h24);
  };

  /**
   * Check if a specific minute is disabled for the currently selected hour.
   */
  const isMinuteDisabled = (minuteStr) => {
    if (!disabledMinutes) return false;
    const h24 = to24hHour(selectedHour, selectedPeriod);
    const disabled = disabledMinutes(h24);
    return disabled && disabled.has(Number(minuteStr));
  };

  /**
   * Check if an entire period (AM/PM) is fully disabled.
   */
  const isPeriodDisabled = (period) => {
    if (!disabledHours || disabledHours.size === 0) return false;
    // A period is disabled if ALL 12 hours in it are disabled
    for (let h12 = 1; h12 <= 12; h12++) {
      const h24 = to24hHour(pad2(h12), period);
      if (!disabledHours.has(h24)) return false;
    }
    return true;
  };

  // -- Handlers --

  const handleHourClick = (h) => {
    if (isHourDisabled(h, selectedPeriod)) return;
    setSelectedHour(h);

    // Check if current minute is valid for this new hour
    const newH24 = to24hHour(h, selectedPeriod);
    let newMinute = selectedMinute;
    if (disabledMinutes) {
      const disabled = disabledMinutes(newH24);
      if (disabled && disabled.has(Number(selectedMinute))) {
        // Find first valid minute
        for (let m = 0; m < 60; m++) {
          if (!disabled.has(m)) {
            newMinute = pad2(m);
            break;
          }
        }
        setSelectedMinute(newMinute);
      }
    }
    onChange?.(to24hValue(h, newMinute, selectedPeriod));
  };

  const handleMinuteClick = (m) => {
    if (isMinuteDisabled(m)) return;
    setSelectedMinute(m);
    onChange?.(to24hValue(selectedHour, m, selectedPeriod));
  };

  const handlePeriodClick = (p) => {
    if (isPeriodDisabled(p)) return;
    setSelectedPeriod(p);

    // Check if current hour is valid in the new period
    let newHour = selectedHour;
    if (isHourDisabled(selectedHour, p)) {
      // Find first valid hour in this period
      for (let h12 = 1; h12 <= 12; h12++) {
        const h12Str = pad2(h12);
        if (!isHourDisabled(h12Str, p)) {
          newHour = h12Str;
          break;
        }
      }
      setSelectedHour(newHour);
    }

    // Check if current minute is valid
    const newH24 = to24hHour(newHour, p);
    let newMinute = selectedMinute;
    if (disabledMinutes) {
      const disabled = disabledMinutes(newH24);
      if (disabled && disabled.has(Number(selectedMinute))) {
        for (let m = 0; m < 60; m++) {
          if (!disabled.has(m)) {
            newMinute = pad2(m);
            break;
          }
        }
        setSelectedMinute(newMinute);
      }
    }

    onChange?.(to24hValue(newHour, newMinute, p));
  };

  // -- Auto-scroll to first enabled option on open --
  useEffect(() => {
    if (!open) return;

    // Small delay to let the portal render
    const timer = setTimeout(() => {
      // Set grace period to ignore global scroll events caused by auto-scrolling
      ignoreScrollUntil.current = Date.now() + 300;

      // Scroll hour list to selected or first enabled
      if (hourListRef.current) {
        const selectedEl =
          hourListRef.current.querySelector('[data-selected="true"]') ||
          hourListRef.current.querySelector('[data-enabled="true"]');
        if (selectedEl) {
          selectedEl.scrollIntoView({ block: 'center', behavior: 'instant' });
        }
      }

      // Scroll minute list to selected or first enabled
      if (minuteListRef.current) {
        const selectedEl =
          minuteListRef.current.querySelector('[data-selected="true"]') ||
          minuteListRef.current.querySelector('[data-enabled="true"]');
        if (selectedEl) {
          selectedEl.scrollIntoView({ block: 'center', behavior: 'instant' });
        }
      }
    }, 50);

    return () => clearTimeout(timer);
  }, [open]);

  // Calculate position when opening
  useEffect(() => {
    if (open && wrapperRef.current) {
      const rect = wrapperRef.current.getBoundingClientRect();
      const scrollTop = window.scrollY || document.documentElement.scrollTop;
      const isRightHalf = rect.left > window.innerWidth / 2;

      if (isRightHalf) {
        setPopupStyle({
          top: rect.bottom + scrollTop + 8,
          right: window.innerWidth - rect.right,
          position: 'absolute',
        });
      } else {
        setPopupStyle({
          top: rect.bottom + scrollTop + 8,
          left: rect.left,
          position: 'absolute',
        });
      }
    }
  }, [open]);

  // Close on click outside (wrapper OR popup)
  useEffect(() => {
    const handler = (e) => {
      if (!open) return;
      const clickedInsideWrapper = wrapperRef.current && wrapperRef.current.contains(e.target);
      const clickedInsidePopup = popupRef.current && popupRef.current.contains(e.target);

      if (!clickedInsideWrapper && !clickedInsidePopup) {
        setOpen(false);
      }
    };
    window.addEventListener('mousedown', handler);
    return () => window.removeEventListener('mousedown', handler);
  }, [open]);

  // Close on scroll or resize to prevent detachment
  useEffect(() => {
    if (!open) return;

    const handleScroll = (e) => {
      // Ignore scroll events during the initial open grace period (prevents auto-scroll closing)
      if (Date.now() < ignoreScrollUntil.current) return;

      if (popupRef.current && popupRef.current.contains(e.target)) {
        return;
      }
      setOpen(false);
    };

    const closePopup = () => setOpen(false);

    window.addEventListener('scroll', handleScroll, true);
    window.addEventListener('resize', closePopup);
    return () => {
      window.removeEventListener('scroll', handleScroll, true);
      window.removeEventListener('resize', closePopup);
    };
  }, [open]);

  // Theme-based classes
  const iconClass = theme === 'light' ? 'text-gray-500' : 'text-white/70';
  const textClass = theme === 'light' ? 'text-gray-900' : 'text-white';
  const placeholderClass = theme === 'light' ? 'text-gray-400' : 'text-white/60';

  const isFullyDisabled = disabled || closedDay;

  return (
    <div ref={wrapperRef} className={`relative ${className}`}>
      <button
        type="button"
        disabled={isFullyDisabled}
        onClick={() => setOpen((p) => !p)}
        className="
          flex items-center justify-between
          w-full
          bg-transparent
          text-sm
          outline-none
        "
      >
        <span
          className={`${closedDay ? 'text-red-400' : displayValue ? textClass : placeholderClass}`}
        >
          {closedDay ? 'Closed' : displayValue || placeholder}
        </span>

        {/*  clock icon */}
        <span className={`ml-2 ${closedDay ? 'text-red-400' : iconClass}`}>
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            className="w-4 h-4"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="12" cy="12" r="10" />
            <path d="M12 6v6l4 2" />
          </svg>
        </span>
      </button>

      {open &&
        createPortal(
          <div
            ref={popupRef}
            style={popupStyle}
            className="
            min-w-[200px] md:min-w-[260px] max-w-[calc(100vw-32px)]
            bg-white
            rounded-[14px]
            border border-gray-300
            shadow-lg
            p-4
            z-[9999]
          "
          >
            {/* Availability hint */}
            {availabilityHint && (
              <div className="mb-3 text-center text-xs font-medium text-emerald-600 bg-emerald-50 rounded-lg py-1.5 px-2">
                {availabilityHint}
              </div>
            )}

            <div className="grid grid-cols-3 gap-4 text-sm">
              {/* Hours column */}
              <ul ref={hourListRef} className="space-y-1 text-center max-h-40 overflow-y-auto">
                {hours.map((h) => {
                  const hourDisabled = isHourDisabled(h, selectedPeriod);
                  const isSelected = selectedHour === h;
                  return (
                    <li key={h}>
                      <button
                        type="button"
                        data-selected={isSelected ? 'true' : undefined}
                        data-enabled={!hourDisabled ? 'true' : undefined}
                        onClick={() => handleHourClick(h)}
                        disabled={hourDisabled}
                        title={
                          hourDisabled
                            ? 'This hour is unavailable for the selected date or period.'
                            : undefined
                        }
                        className={`w-full py-1 rounded-md transition-colors ${
                          hourDisabled
                            ? 'opacity-30 cursor-not-allowed line-through text-gray-400'
                            : isSelected
                              ? 'font-semibold text-emerald-600 cursor-pointer'
                              : 'text-[#4B5563] cursor-pointer hover:bg-emerald-50'
                        }`}
                      >
                        {isSelected && !hourDisabled ? `${h} h` : h}
                      </button>
                    </li>
                  );
                })}
              </ul>

              {/* Minutes column */}
              <ul ref={minuteListRef} className="space-y-1 text-center max-h-40 overflow-y-auto">
                {minutes.map((m) => {
                  const minuteDisabled = isMinuteDisabled(m);
                  const isSelected = selectedMinute === m;
                  return (
                    <li key={m}>
                      <button
                        type="button"
                        data-selected={isSelected ? 'true' : undefined}
                        data-enabled={!minuteDisabled ? 'true' : undefined}
                        onClick={() => handleMinuteClick(m)}
                        disabled={minuteDisabled}
                        title={
                          minuteDisabled
                            ? 'This minute is unavailable for the selected date or period.'
                            : undefined
                        }
                        className={`w-full py-1 rounded-md transition-colors ${
                          minuteDisabled
                            ? 'opacity-30 cursor-not-allowed line-through text-gray-400'
                            : isSelected
                              ? 'font-semibold text-emerald-600 cursor-pointer'
                              : 'text-[#4B5563] cursor-pointer hover:bg-emerald-50'
                        }`}
                      >
                        {isSelected && !minuteDisabled ? `${m} min` : m}
                      </button>
                    </li>
                  );
                })}
              </ul>

              {/* Period column */}
              <ul className="space-y-1 text-center max-h-40 overflow-y-auto">
                {periods.map((p) => {
                  const periodDisabled = isPeriodDisabled(p);
                  const isSelected = selectedPeriod === p;
                  return (
                    <li key={p}>
                      <button
                        type="button"
                        onClick={() => handlePeriodClick(p)}
                        disabled={periodDisabled}
                        title={
                          periodDisabled
                            ? 'This period is unavailable for the selected date or period.'
                            : undefined
                        }
                        className={`w-full py-1 rounded-md transition-colors ${
                          periodDisabled
                            ? 'opacity-30 cursor-not-allowed text-gray-400'
                            : isSelected
                              ? 'font-semibold text-emerald-600 cursor-pointer'
                              : 'text-[#4B5563] cursor-pointer hover:bg-emerald-50'
                        }`}
                      >
                        {p}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>

            <div className="mt-3 flex items-center justify-between border-t border-gray-100 pt-3 text-xs text-gray-500">
              <div>
                Selected: <span className="font-semibold">{format12hLabel(finalValue24)}</span>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setOpen(false);
                  }}
                  className="rounded-md px-3 py-1.5 font-medium text-gray-600 hover:bg-gray-100 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setOpen(false);
                  }}
                  className="rounded-md bg-emerald-600 px-3 py-1.5 font-medium text-white hover:bg-emerald-700 transition-colors"
                >
                  OK
                </button>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
};

export default CommonTimePicker;
