import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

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

const CommonTimePicker = ({
  value,
  onChange,
  disabled = false,
  placeholder = 'hh:mm',
  className = '',
  theme = 'dark', // 'dark' | 'light'
}) => {
  const wrapperRef = useRef(null);
  const popupRef = useRef(null); // Ref for the portal popup

  const [open, setOpen] = useState(false);
  const [popupStyle, setPopupStyle] = useState({}); // Store calculated position

  const hours = useMemo(() => Array.from({ length: 12 }, (_, i) => pad2(i + 1)), []);
  // const minutes = useMemo(() => ['00', '15', '30', '45'], []);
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

  const handleHourClick = (h) => {
    setSelectedHour(h);
    onChange?.(to24hValue(h, selectedMinute, selectedPeriod));
  };

  const handleMinuteClick = (m) => {
    setSelectedMinute(m);
    onChange?.(to24hValue(selectedHour, m, selectedPeriod));
  };

  const handlePeriodClick = (p) => {
    setSelectedPeriod(p);
    onChange?.(to24hValue(selectedHour, selectedMinute, p));
  };

  // Calculate position when opening
  useEffect(() => {
    if (open && wrapperRef.current) {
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
    const handleScroll = (e) => {
      // Ignore scrolls that happen inside the popup (e.g., scrolling hour/minute lists)
      if (popupRef.current && popupRef.current.contains(e.target)) {
        return;
      }
      setOpen(false);
    };
    const closePopup = () => setOpen(false);
    window.addEventListener('scroll', handleScroll, true); // Capture phase to catch all scrolls
    window.addEventListener('resize', closePopup);
    return () => {
      window.removeEventListener('scroll', handleScroll, true);
      window.removeEventListener('resize', closePopup);
    };
  }, []);

  // Theme-based classes
  const iconClass = theme === 'light' ? 'text-gray-500' : 'text-white/70';
  const textClass = theme === 'light' ? 'text-gray-900' : 'text-white';
  const placeholderClass = theme === 'light' ? 'text-gray-400' : 'text-white/60';

  return (
    <div ref={wrapperRef} className={`relative ${className}`}>
      <button
        type="button"
        disabled={disabled}
        onClick={() => setOpen((p) => !p)}
        className="
          flex items-center justify-between
          w-full
          bg-transparent
          text-sm
          outline-none
        "
      >
        <span className={`${displayValue ? textClass : placeholderClass}`}>
          {displayValue || placeholder}
        </span>

        {/*  clock icon */}
        <span className={`ml-2 ${iconClass}`}>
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
          <div className="grid grid-cols-3 gap-4 text-sm">
            <ul className="space-y-1 text-center max-h-40 overflow-y-auto">
              {hours.map((h) => (
                <li key={h}>
                  <button
                    type="button"
                    onClick={() => handleHourClick(h)}
                    className={`w-full py-1 rounded-md cursor-pointer ${
                      selectedHour === h ? 'font-semibold text-emerald-600' : 'text-[#4B5563]'
                    }`}
                  >
                    {selectedHour === h ? `${h} h` : h}
                  </button>
                </li>
              ))}
            </ul>

            <ul className="space-y-1 text-center max-h-40 overflow-y-auto">
              {minutes.map((m) => (
                <li key={m}>
                  <button
                    type="button"
                    onClick={() => handleMinuteClick(m)}
                    className={`w-full py-1 rounded-md cursor-pointer ${
                      selectedMinute === m ? 'font-semibold text-emerald-600' : 'text-[#4B5563]'
                    }`}
                  >
                    {selectedMinute === m ? `${m} min` : m}
                  </button>
                </li>
              ))}
            </ul>

            <ul className="space-y-1 text-center max-h-40 overflow-y-auto">
              {periods.map((p) => (
                <li key={p}>
                  <button
                    type="button"
                    onClick={() => handlePeriodClick(p)}
                    className={`w-full py-1 rounded-md cursor-pointer ${
                      selectedPeriod === p ? 'font-semibold text-emerald-600' : 'text-[#4B5563]'
                    }`}
                  >
                    {p}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-3 text-center text-xs text-gray-500">
            Selected: <span className="font-semibold">{format12hLabel(finalValue24)}</span>
          </div>
          </div>,
        document.body
      )}
    </div>
  );
};

export default CommonTimePicker;
