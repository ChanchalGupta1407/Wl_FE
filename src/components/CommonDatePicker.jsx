import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

const pad2 = (n) => String(n).padStart(2, '0');

const formatDisplayDate = (dateObj) => {
  const dd = pad2(dateObj.getDate());
  const mm = pad2(dateObj.getMonth() + 1);
  const yyyy = dateObj.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
};

const toInputDateValue = (dateObj) => {
  const yyyy = dateObj.getFullYear();
  const mm = pad2(dateObj.getMonth() + 1);
  const dd = pad2(dateObj.getDate());
  return `${yyyy}-${mm}-${dd}`;
};

const parseInputDate = (value) => {
  if (!value) return null;
  const [y, m, d] = value.split('-').map(Number);
  if (!y || !m || !d) return null;
  const dt = new Date(y, m - 1, d);
  dt.setHours(0, 0, 0, 0);
  return dt;
};

const getMonthName = (monthIndex) =>
  [
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December',
  ][monthIndex];

const buildCalendarCells = (year, monthIndex) => {
  const firstDay = new Date(year, monthIndex, 1);
  const startWeekDay = firstDay.getDay();
  const totalDays = new Date(year, monthIndex + 1, 0).getDate();

  const cells = [];

  for (let i = 0; i < startWeekDay; i++) cells.push(null);

  for (let d = 1; d <= totalDays; d++) cells.push(d);

  return cells;
};

const isSameDay = (a, b) => {
  if (!a || !b) return false;
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
};

const CommonDatePicker = ({
  value,
  onChange,
  minDate,
  maxDate,
  disabled = false,
  placeholder = 'dd/mm/yyyy',
  className = '',
  theme = 'dark', // 'dark' | 'light'
}) => {
  const wrapperRef = useRef(null);
  const popupRef = useRef(null); // Ref for the portal popup

  const today = useMemo(() => {
    const t = new Date();
    t.setHours(0, 0, 0, 0);
    return t;
  }, []);

  const minAllowed = useMemo(() => {
    if (!minDate) return today;
    const m = new Date(minDate);
    m.setHours(0, 0, 0, 0);
    return m;
  }, [minDate, today]);

  const maxAllowed = useMemo(() => {
    if (!maxDate) return null;
    const m = new Date(maxDate);
    m.setHours(0, 0, 0, 0);
    return m;
  }, [maxDate]);

  const selectedDateObj = useMemo(() => parseInputDate(value), [value]);

  const [showCalendar, setShowCalendar] = useState(false);
  const [popupDate, setPopupDate] = useState('');
  const [popupStyle, setPopupStyle] = useState({}); // Store calculated position

  const initialMonth = selectedDateObj?.getMonth() ?? minAllowed.getMonth();
  const initialYear = selectedDateObj?.getFullYear() ?? minAllowed.getFullYear();

  const [calendarMonthIndex, setCalendarMonthIndex] = useState(initialMonth);
  const [calendarYear, setCalendarYear] = useState(initialYear);

  useEffect(() => {
    if (selectedDateObj) {
      setCalendarMonthIndex(selectedDateObj.getMonth());
      setCalendarYear(selectedDateObj.getFullYear());
    }
  }, [selectedDateObj]);

  const calendarCells = useMemo(
    () => buildCalendarCells(calendarYear, calendarMonthIndex),
    [calendarYear, calendarMonthIndex],
  );

  const calendarMonthName = useMemo(() => getMonthName(calendarMonthIndex), [calendarMonthIndex]);

  const isAtCurrentMonth = useMemo(() => {
    return (
      calendarYear === minAllowed.getFullYear() && calendarMonthIndex === minAllowed.getMonth()
    );
  }, [calendarYear, calendarMonthIndex, minAllowed]);

  const isAtMaxMonth = useMemo(() => {
    if (!maxAllowed) return false;
    return (
      calendarYear === maxAllowed.getFullYear() && calendarMonthIndex === maxAllowed.getMonth()
    );
  }, [calendarMonthIndex, calendarYear, maxAllowed]);

  const handlePrevCalendarMonth = () => {
    if (isAtCurrentMonth) return;
    setCalendarMonthIndex((m) => {
      if (m === 0) {
        setCalendarYear((y) => y - 1);
        return 11;
      }
      return m - 1;
    });
  };

  const handleNextCalendarMonth = () => {
    if (isAtMaxMonth) return;
    setCalendarMonthIndex((m) => {
      if (m === 11) {
        setCalendarYear((y) => y + 1);
        return 0;
      }
      return m + 1;
    });
  };

  const handleCalendarDateSelect = (day) => {
    const dt = new Date(calendarYear, calendarMonthIndex, day);
    dt.setHours(0, 0, 0, 0);

    if (dt < minAllowed) return;
    if (maxAllowed && dt > maxAllowed) return;

    onChange?.(toInputDateValue(dt));
    setPopupDate(formatDisplayDate(dt));
    setShowCalendar(false);
  };

  const handleInputTyping = (e) => {
    const val = e.target.value;
    setPopupDate(val);

    const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(val);
    if (!match) return;

    const dd = Number(match[1]);
    const mm = Number(match[2]);
    const yyyy = Number(match[3]);

    const dt = new Date(yyyy, mm - 1, dd);
    dt.setHours(0, 0, 0, 0);

    if (dt.getFullYear() !== yyyy || dt.getMonth() !== mm - 1 || dt.getDate() !== dd) return;

    if (dt < minAllowed) return;
    if (maxAllowed && dt > maxAllowed) return;

    onChange?.(toInputDateValue(dt));
  };

  // Calculate position when opening
  useEffect(() => {
    if (showCalendar && wrapperRef.current) {
      const rect = wrapperRef.current.getBoundingClientRect();
      const scrollTop = window.scrollY || document.documentElement.scrollTop;
      const isRightHalf = rect.left > window.innerWidth / 2;

      if (isRightHalf) {
        setPopupStyle({
          top: rect.bottom + scrollTop + 8,
          right: window.innerWidth - rect.right, // Align right edge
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
  }, [showCalendar]);

  // Close on click outside (wrapper OR popup)
  useEffect(() => {
    const handler = (e) => {
      if (!showCalendar) return;
      const clickedInsideWrapper = wrapperRef.current && wrapperRef.current.contains(e.target);
      const clickedInsidePopup = popupRef.current && popupRef.current.contains(e.target);

      if (!clickedInsideWrapper && !clickedInsidePopup) {
        setShowCalendar(false);
      }
    };
    window.addEventListener('mousedown', handler);
    return () => window.removeEventListener('mousedown', handler);
  }, [showCalendar]);

  // Close on scroll or resize to prevent detachment
  useEffect(() => {
    const handleScroll = (e) => {
      // Ignore scrolls that happen inside the popup
      if (popupRef.current && popupRef.current.contains(e.target)) {
        return;
      }
      setShowCalendar(false);
    };
    const closePopup = () => setShowCalendar(false);
    window.addEventListener('scroll', handleScroll, true); // Capture phase to catch all scrolls
    window.addEventListener('resize', closePopup);
    return () => {
      window.removeEventListener('scroll', handleScroll, true);
      window.removeEventListener('resize', closePopup);
    };
  }, []);

  const displayValue = popupDate || (selectedDateObj ? formatDisplayDate(selectedDateObj) : '');

  // Theme-based classes
  const iconClass = theme === 'light' ? 'text-gray-500' : 'text-white/90';
  const inputClass =
    theme === 'light'
      ? 'text-gray-900 placeholder:text-gray-400'
      : 'text-white placeholder:text-white/60';

  return (
    <div ref={wrapperRef} className={`relative ${className}`}>
      <div
        className="
          flex items-center justify-between
          px-0 py-2 gap-3
          bg-transparent
        "
      >
        <button
          type="button"
          disabled={disabled}
          onClick={() => setShowCalendar((p) => !p)}
          className="ml-3 flex items-center justify-center cursor-pointer"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            className={`h-5 w-5 ${iconClass}`}
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <rect x="3" y="4" width="18" height="18" rx="2" />
            <path d="M16 2v4M8 2v4M3 10h18" />
          </svg>
        </button>
        <input
          type="text"
          placeholder={placeholder}
          value={displayValue}
          onChange={handleInputTyping}
          disabled={disabled}
          className={`
            w-full
            bg-transparent
            outline-none
            text-sm
            ${inputClass}
          `}
        />
      </div>

      {showCalendar &&
        createPortal(
          <div
            ref={popupRef}
            style={popupStyle}
            className="
            min-w-[260px]
            rounded-lg
            bg-white
            shadow-lg
            p-3
            z-[9999]
          "
          >
            <div className="flex items-center justify-between mb-2">
              <button
                type="button"
                onClick={handlePrevCalendarMonth}
                disabled={isAtCurrentMonth}
                className={`text-sm font-bold ${
                  isAtCurrentMonth
                    ? 'text-gray-400 cursor-not-allowed'
                    : 'text-emerald-600 cursor-pointer'
                }`}
              >
                ←
              </button>

              <span className="text-sm font-semibold text-emerald-700">
                {calendarMonthName} {calendarYear}
              </span>

              <button
                type="button"
                onClick={handleNextCalendarMonth}
                disabled={isAtMaxMonth}
                className={`text-sm font-bold ${
                  isAtMaxMonth
                    ? 'text-gray-400 cursor-not-allowed'
                    : 'text-emerald-600 cursor-pointer'
                }`}
              >
                →
              </button>
            </div>

            <div className="grid grid-cols-7 text-[11px] text-center gap-1 mb-1">
              {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((day, i) => (
                <div key={`${day}-${i}`} className="font-semibold text-emerald-700">
                  {day}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-7 text-xs text-center gap-1">
              {calendarCells.map((day, idx) => {
                if (!day) return <div key={idx} />;

                const cellDate = new Date(calendarYear, calendarMonthIndex, day);
                cellDate.setHours(0, 0, 0, 0);

                const isPast = cellDate < minAllowed;
                const isAfterMax = maxAllowed && cellDate > maxAllowed;
                const isSelected = isSameDay(cellDate, selectedDateObj);

                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={isPast || isAfterMax}
                    onClick={() => handleCalendarDateSelect(day)}
                    className={`py-1 rounded transition ${
                      isPast || isAfterMax
                        ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                        : isSelected
                          ? 'bg-emerald-600 text-white'
                          : 'hover:bg-emerald-50 text-gray-700'
                    }`}
                  >
                    {day}
                  </button>
                );
              })}
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
};

export default CommonDatePicker;
