import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

/* ─── helpers ─── */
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
    if (h !== 12) h += 12;
  }
  return `${pad2(h)}:${pad2(m)}`;
};

const to12h = (h24) => {
  const p = h24 >= 12 ? 'PM' : 'AM';
  const h = h24 % 12 === 0 ? 12 : h24 % 12;
  return { h: pad2(h), p };
};

const to24hHour = (hour12Str, period) => {
  let h = Number(hour12Str);
  if (period === 'AM') {
    if (h === 12) h = 0;
  } else {
    if (h !== 12) h += 12;
  }
  return h;
};

/* ─── constants ─── */
const CLOCK_RADIUS = 96;
const NUM_RADIUS = 72;
const HAND_LEN = 60;
const DOT_R = 6;
const CX = CLOCK_RADIUS;
const CY = CLOCK_RADIUS;
const BRAND = '#0D9488'; // teal-600
const BRAND_LIGHT = '#CCFBF1'; // teal-100

/* ─── sub-components ─── */

/** Analog clock face – renders hour (1-12) or minute (0-55 by 5) numerals */
const ClockFace = ({
  mode, // 'hr' | 'min'
  selectedValue, // number: 1-12 for hr, 0-59 for min
  onSelect,
  onInteractionEnd,
  isDisabled, // (val) => bool
}) => {
  const items = useMemo(() => {
    if (mode === 'hr') {
      return Array.from({ length: 12 }, (_, i) => i + 1); // 1-12
    }
    // minutes: show every 5-min label, but allow clicking anywhere
    return Array.from({ length: 12 }, (_, i) => i * 5); // 0,5,10,...55
  }, [mode]);

  // angle of the currently selected value's hand
  const handAngle = useMemo(() => {
    if (mode === 'hr') {
      return ((selectedValue % 12) / 12) * 360 - 90;
    }
    return ((selectedValue % 60) / 60) * 360 - 90;
  }, [mode, selectedValue]);

  const handRad = (handAngle * Math.PI) / 180;
  const handX = CX + HAND_LEN * Math.cos(handRad);
  const handY = CY + HAND_LEN * Math.sin(handRad);

  // Handle interaction with the clock face
  const [isDragging, setIsDragging] = useState(false);
  const svgRef = useRef(null);

  const calculateValueFromCoords = useCallback(
    (clientX, clientY) => {
      const svg = svgRef.current;
      if (!svg) return null;
      const rect = svg.getBoundingClientRect();
      const x = clientX - rect.left - CX;
      const y = clientY - rect.top - CY;
      let angle = Math.atan2(y, x) * (180 / Math.PI) + 90;
      if (angle < 0) angle += 360;

      if (mode === 'hr') {
        let hour = Math.round(angle / 30) % 12;
        return hour === 0 ? 12 : hour;
      } else {
        return Math.round(angle / 6) % 60;
      }
    },
    [mode],
  );

  const handlePointerDown = useCallback(
    (e) => {
      setIsDragging(true);
      const val = calculateValueFromCoords(e.clientX, e.clientY);
      if (val !== null && !isDisabled(val)) {
        onSelect(val);
      }
    },
    [calculateValueFromCoords, isDisabled, onSelect],
  );

  const handlePointerMove = useCallback(
    (e) => {
      if (!isDragging) return;
      const val = calculateValueFromCoords(e.clientX, e.clientY);
      if (val !== null && !isDisabled(val)) {
        onSelect(val);
      }
    },
    [isDragging, calculateValueFromCoords, isDisabled, onSelect],
  );

  const handlePointerUp = useCallback(() => {
    if (isDragging) {
      setIsDragging(false);
      onInteractionEnd?.();
    }
  }, [isDragging, onInteractionEnd]);

  return (
    <svg
      ref={svgRef}
      width={CLOCK_RADIUS * 2}
      height={CLOCK_RADIUS * 2}
      viewBox={`0 0 ${CLOCK_RADIUS * 2} ${CLOCK_RADIUS * 2}`}
      className="select-none shrink-0 w-[180px] h-[180px] sm:w-[216px] sm:h-[216px]"
      style={{ touchAction: 'none' }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerLeave={handlePointerUp}
    >
      {/* Background circle */}
      <circle
        cx={CX}
        cy={CY}
        r={CLOCK_RADIUS - 2}
        fill={BRAND_LIGHT}
        stroke="#e2e8f0"
        strokeWidth="1.5"
      />

      {/* Inner tick marks for minutes mode */}
      {mode === 'min' &&
        Array.from({ length: 60 }, (_, i) => {
          const a = ((i / 60) * 360 - 90) * (Math.PI / 180);
          const r1 = CLOCK_RADIUS - 10;
          const r2 = CLOCK_RADIUS - (i % 5 === 0 ? 18 : 14);
          return (
            <line
              key={`tick-${i}`}
              x1={CX + r1 * Math.cos(a)}
              y1={CY + r1 * Math.sin(a)}
              x2={CX + r2 * Math.cos(a)}
              y2={CY + r2 * Math.sin(a)}
              stroke="#94a3b8"
              strokeWidth={i % 5 === 0 ? 1.5 : 0.5}
            />
          );
        })}

      {/* Hand line */}
      <line
        x1={CX}
        y1={CY}
        x2={handX}
        y2={handY}
        stroke={BRAND}
        strokeWidth="2"
        strokeLinecap="round"
      />

      {/* Centre dot */}
      <circle cx={CX} cy={CY} r={3} fill={BRAND} />

      {/* End dot */}
      <circle cx={handX} cy={handY} r={DOT_R} fill={BRAND} />

      {/* Numerals or minute markers */}
      {items.map((val) => {
        const angleDeg = (mode === 'hr' ? (val / 12) * 360 : (val / 60) * 360) - 90;
        const rad = (angleDeg * Math.PI) / 180;
        const x = CX + NUM_RADIUS * Math.cos(rad);
        const y = CY + NUM_RADIUS * Math.sin(rad);
        const disabled = isDisabled(val);
        const isSelected = selectedValue === val;

        return (
          <g
            key={val}
            onClick={(e) => {
              e.stopPropagation();
              if (!disabled) onSelect(val);
            }}
            style={{ cursor: disabled ? 'not-allowed' : 'pointer' }}
          >
            {isSelected && <circle cx={x} cy={y} r={16} fill={BRAND} />}
            <text
              x={x}
              y={y}
              textAnchor="middle"
              dominantBaseline="central"
              fontSize="13"
              fontWeight={isSelected ? '700' : '500'}
              fill={disabled ? '#cbd5e1' : isSelected ? '#fff' : '#334155'}
              style={{ pointerEvents: 'none' }}
            >
              {mode === 'hr' ? val : pad2(val)}
            </text>
          </g>
        );
      })}
    </svg>
  );
};

/* ─── main component ─── */

const CommonTimePickerV2 = ({
  value,
  onChange,
  disabled = false,
  placeholder = 'hh:mm',
  className = '',
  theme = 'dark',
  disabledHours,
  disabledMinutes,
  closedDay = false,
  availabilityHint = '',
  defaultTime,
}) => {
  const [open, setOpen] = useState(false);
  const [clockMode, setClockMode] = useState('hr'); // 'hr' | 'min'

  const wrapperRef = useRef(null);
  const popupRef = useRef(null);
  const [popupStyle, setPopupStyle] = useState({});

  // Draft state (committed only on "Set")
  const initial = useMemo(() => {
    if (!value) {
      if (defaultTime) {
        const [H, M] = defaultTime.split(':').map(Number);
        const { h, p } = to12h(H);
        return { h, m: pad2(M), p };
      }
      return { h: '12', m: '00', p: 'AM' };
    }
    const [H, M] = value.split(':').map(Number);
    const { h, p } = to12h(H);
    return { h, m: pad2(M), p };
  }, [value, defaultTime]);

  const [draftHour, setDraftHour] = useState(initial.h);
  const [draftMinute, setDraftMinute] = useState(initial.m);
  const [draftPeriod, setDraftPeriod] = useState(initial.p);

  // Sync draft when value prop changes externally
  useEffect(() => {
    setDraftHour(initial.h);
    setDraftMinute(initial.m);
    setDraftPeriod(initial.p);
  }, [initial]);

  // Calculate position when opening
  useEffect(() => {
    if (open && wrapperRef.current) {
      const rect = wrapperRef.current.getBoundingClientRect();
      const scrollTop = window.scrollY || document.documentElement.scrollTop;
      const isRightHalf = rect.left > window.innerWidth / 2;

      const spaceBelow = window.innerHeight - rect.bottom;
      const renderAbove = spaceBelow < 420 && rect.top > spaceBelow;

      let style = { position: 'absolute' };

      if (renderAbove) {
        style.top = rect.top + scrollTop - 8;
        style.transform = 'translateY(-100%)';
      } else {
        style.top = rect.bottom + scrollTop + 8;
      }

      if (isRightHalf) {
        style.right = window.innerWidth - rect.right;
      } else {
        style.left = rect.left;
      }

      setPopupStyle(style);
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

  // Close on resize to prevent detachment
  useEffect(() => {
    if (!open) return;
    const closePopup = () => setOpen(false);
    window.addEventListener('resize', closePopup);
    return () => window.removeEventListener('resize', closePopup);
  }, [open]);

  // Reset clock mode when opening
  useEffect(() => {
    if (open) setClockMode('hr');
  }, [open]);

  /* ─── constraint helpers (same logic as V1) ─── */
  const isHourDisabled = useCallback(
    (hour12Num, period) => {
      if (!disabledHours || disabledHours.size === 0) return false;
      const h24 = to24hHour(pad2(hour12Num), period || draftPeriod);
      return disabledHours.has(h24);
    },
    [disabledHours, draftPeriod],
  );

  const isMinuteDisabledFn = useCallback(
    (minuteNum) => {
      if (!disabledMinutes) return false;
      const h24 = to24hHour(draftHour, draftPeriod);
      const disabled = disabledMinutes(h24);
      return disabled && disabled.has(minuteNum);
    },
    [disabledMinutes, draftHour, draftPeriod],
  );

  const isPeriodDisabled = useCallback(
    (period) => {
      if (!disabledHours || disabledHours.size === 0) return false;
      for (let h12 = 1; h12 <= 12; h12++) {
        const h24 = to24hHour(pad2(h12), period);
        if (!disabledHours.has(h24)) return false;
      }
      return true;
    },
    [disabledHours],
  );

  /* ─── handlers ─── */
  const handleHourSelect = useCallback((hourNum) => {
    setDraftHour(pad2(hourNum));
  }, []);

  const handleInteractionEnd = useCallback(() => {
    if (clockMode === 'hr') {
      setClockMode('min');
    }
  }, [clockMode]);

  const handleMinuteSelect = useCallback((minuteNum) => {
    setDraftMinute(pad2(minuteNum));
  }, []);

  const handlePeriodToggle = useCallback(
    (p) => {
      if (isPeriodDisabled(p)) return;
      setDraftPeriod(p);

      // If current hour invalid in new period, find first valid
      if (isHourDisabled(Number(draftHour), p)) {
        for (let h12 = 1; h12 <= 12; h12++) {
          if (!isHourDisabled(h12, p)) {
            setDraftHour(pad2(h12));
            break;
          }
        }
      }
    },
    [isPeriodDisabled, isHourDisabled, draftHour],
  );

  const handleSet = useCallback(() => {
    const val24 = to24hValue(draftHour, draftMinute, draftPeriod);
    onChange?.(val24);
    setOpen(false);
  }, [draftHour, draftMinute, draftPeriod, onChange]);

  const handleCancel = useCallback(() => {
    // Revert draft
    setDraftHour(initial.h);
    setDraftMinute(initial.m);
    setDraftPeriod(initial.p);
    setOpen(false);
  }, [initial]);

  /* ─── display ─── */
  const displayLabel = value ? format12hLabel(value) : '';
  const draftLabel = format12hLabel(to24hValue(draftHour, draftMinute, draftPeriod));
  const isFullyDisabled = disabled || closedDay;

  return (
    <div ref={wrapperRef} className={`relative ${className}`}>
      {/* ─── Trigger row ─── */}
      <button
        type="button"
        disabled={isFullyDisabled}
        onClick={() => setOpen((p) => !p)}
        className="flex items-center gap-2 w-full group"
      >
        {/* Teal badge */}
        <span
          className={`
            inline-flex items-center rounded-md px-2.5 py-1 text-sm font-semibold whitespace-nowrap
            ${
              closedDay
                ? 'bg-red-100 text-red-500'
                : displayLabel
                  ? 'bg-teal-600 text-white'
                  : 'bg-gray-100 text-gray-400'
            }
          `}
        >
          {closedDay ? 'Closed' : displayLabel || placeholder}
        </span>

        {/* Plain text echo */}
        <span className="flex-1 text-sm text-gray-600 text-left truncate">
          {closedDay ? '' : displayLabel}
        </span>

        {/* Chevron */}
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className={`w-5 h-5 transition-transform text-gray-400 group-hover:text-teal-600 ${open ? 'rotate-90' : ''}`}
          viewBox="0 0 20 20"
          fill="currentColor"
        >
          <path
            fillRule="evenodd"
            d="M7.21 14.77a.75.75 0 01.02-1.06L11.168 10 7.23 6.29a.75.75 0 111.04-1.08l4.5 4.25a.75.75 0 010 1.08l-4.5 4.25a.75.75 0 01-1.06-.02z"
            clipRule="evenodd"
          />
        </svg>
      </button>

      {/* ─── Absolute clock picker ─── */}
      {open && createPortal(
        <div style={popupStyle} className="z-[9999]">
          <div ref={popupRef} className="w-max max-w-[95vw] md:max-w-[420px] rounded-xl border border-gray-200 bg-white shadow-2xl p-4 animate-in fade-in slide-in-from-top-2 duration-200">
          {/* Availability hint */}
          {availabilityHint && (
            <div className="mb-3 text-center text-xs font-medium text-emerald-600 bg-emerald-50 rounded-lg py-1.5 px-2">
              {availabilityHint}
            </div>
          )}

          <div className="flex flex-col md:flex-row items-center md:items-start gap-4 justify-center w-full">
            {/* Clock face */}
            <ClockFace
              mode={clockMode}
              selectedValue={clockMode === 'hr' ? Number(draftHour) : Number(draftMinute)}
              onSelect={clockMode === 'hr' ? handleHourSelect : handleMinuteSelect}
              onInteractionEnd={handleInteractionEnd}
              isDisabled={
                clockMode === 'hr' ? (val) => isHourDisabled(val, draftPeriod) : isMinuteDisabledFn
              }
            />

            {/* Right panel: digital readout + toggles */}
            <div className="flex flex-col items-center md:items-start gap-3 pt-2 w-full md:w-auto">
              {/* Digital hour : minute */}
              <div className="flex items-baseline gap-1">
                <button
                  type="button"
                  onClick={() => setClockMode('hr')}
                  className={`text-3xl font-bold tabular-nums transition-colors ${clockMode === 'hr' ? 'text-gray-900' : 'text-gray-300 hover:text-gray-500'}`}
                >
                  {draftHour}
                </button>
                <span className="text-3xl font-light text-gray-300">:</span>
                <button
                  type="button"
                  onClick={() => setClockMode('min')}
                  className={`text-3xl font-bold tabular-nums transition-colors ${clockMode === 'min' ? 'text-gray-900' : 'text-gray-300 hover:text-gray-500'}`}
                >
                  {draftMinute}
                </button>
              </div>

              {/* Hr / Min toggle */}
              <div className="flex rounded-md border border-gray-200 overflow-hidden text-xs font-medium">
                <button
                  type="button"
                  onClick={() => setClockMode('hr')}
                  className={`px-3 py-1 transition-colors ${clockMode === 'hr' ? 'bg-teal-600 text-white' : 'bg-white text-gray-500 hover:bg-gray-50'}`}
                >
                  Hr
                </button>
                <button
                  type="button"
                  onClick={() => setClockMode('min')}
                  className={`px-3 py-1 transition-colors ${clockMode === 'min' ? 'bg-teal-600 text-white' : 'bg-white text-gray-500 hover:bg-gray-50'}`}
                >
                  Min
                </button>
              </div>

              {/* AM / PM toggle */}
              <div className="flex rounded-md border border-gray-200 overflow-hidden text-xs font-medium">
                {['AM', 'PM'].map((p) => {
                  const pDisabled = isPeriodDisabled(p);
                  return (
                    <button
                      key={p}
                      type="button"
                      disabled={pDisabled}
                      onClick={() => handlePeriodToggle(p)}
                      className={`px-3 py-1 transition-colors ${
                        pDisabled
                          ? 'opacity-30 cursor-not-allowed bg-gray-100 text-gray-400'
                          : draftPeriod === p
                            ? 'bg-teal-600 text-white'
                            : 'bg-white text-gray-500 hover:bg-gray-50'
                      }`}
                    >
                      {p}
                    </button>
                  );
                })}
              </div>

              {/* Cancel / Set */}
              <div className="flex gap-3 mt-1 text-sm font-medium">
                <button
                  type="button"
                  onClick={handleCancel}
                  className="text-gray-400 hover:text-gray-600 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSet}
                  className="text-teal-600 hover:text-teal-700 font-semibold transition-colors"
                >
                  Set
                </button>
              </div>
            </div>
          </div>

          {/* Draft preview */}
          <div className="mt-3 text-center text-xs text-gray-500">
            Selected: <span className="font-semibold text-gray-700">{draftLabel}</span>
          </div>
        </div>
        </div>,
        document.body
      )}
    </div>
  );
};

export default CommonTimePickerV2;
