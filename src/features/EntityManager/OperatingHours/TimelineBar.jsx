import React from 'react';

/**
 * TimelineBar — renders a horizontal bar (6 AM → 12 AM = 18 hours)
 * showing a teal gradient fill between open and close times.
 * Supports overnight hours (e.g. 18:00 → 02:00) by rendering two segments.
 */
const TimelineBar = ({ shifts = [], open, close, status, compact = false }) => {
  const START_HOUR = 0; // 12 AM
  const END_HOUR = 24; // 12 AM (midnight)
  const TOTAL_HOURS = END_HOUR - START_HOUR; // 24 hours

  const timeToPercent = (timeStr) => {
    if (!timeStr) return 0;
    const [h, m] = timeStr.split(':').map(Number);
    const totalMinutes = h * 60 + m;
    const startMinutes = START_HOUR * 60;
    const endMinutes = END_HOUR * 60;
    const clamped = Math.max(startMinutes, Math.min(endMinutes, totalMinutes));
    return ((clamped - startMinutes) / (endMinutes - startMinutes)) * 100;
  };

  const isClosed = status === 'Closed';
  
  // Backward compatibility: use open/close if shifts array is empty
  const activeShifts = shifts && shifts.length > 0 ? shifts : (open && close ? [{ open, close }] : []);

  const formatTime = (timeStr) => {
    if (!timeStr) return '';
    const [h, m] = timeStr.split(':').map(Number);
    const period = h >= 12 ? 'PM' : 'AM';
    const displayH = h === 0 ? 12 : h > 12 ? h - 12 : h;
    return `${displayH}:${String(m).padStart(2, '0')} ${period}`;
  };

  const height = compact ? 'h-6' : 'h-8';

  return (
    <div className="w-full">
      {/* Timeline Bar */}
      <div className={`relative ${height} bg-gray-100 rounded-full overflow-hidden`}>
        {isClosed || activeShifts.length === 0 ? (
          // Closed — diagonal hatching pattern
          <div
            className="absolute inset-0 rounded-full opacity-40"
            style={{
              backgroundImage:
                'repeating-linear-gradient(45deg, transparent, transparent 4px, #d1d5db 4px, #d1d5db 5px)',
            }}
          />
        ) : (
          activeShifts.map((shift, idx) => {
            const leftPercent = timeToPercent(shift.open);
            const rightPercent = timeToPercent(shift.close);

            const [openH, openM] = (shift.open || '00:00').split(':').map(Number);
            const [closeH, closeM] = (shift.close || '23:59').split(':').map(Number);
            const isOvernight = (closeH * 60 + closeM) < (openH * 60 + openM);

            if (isOvernight) {
              return (
                <React.Fragment key={idx}>
                  {/* First segment: open time → end of bar (midnight) */}
                  <div
                    className="absolute top-0 bottom-0 rounded-r-full bg-gradient-to-r from-[#20b08e] to-[#0d9488] shadow-sm transition-all duration-500 ease-out"
                    style={{
                      left: `${leftPercent}%`,
                      width: `${100 - leftPercent}%`,
                    }}
                  />
                  {/* Second segment: start of bar (6AM) → close time (clamped to visible range) */}
                  {rightPercent > 0 && (
                    <div
                      className="absolute top-0 bottom-0 left-0 rounded-l-full bg-gradient-to-r from-[#0d9488] to-[#20b08e] shadow-sm transition-all duration-500 ease-out"
                      style={{
                        width: `${rightPercent}%`,
                      }}
                    />
                  )}
                </React.Fragment>
              );
            }

            // Normal daytime — single teal gradient fill
            return (
              <div
                key={idx}
                className="absolute top-0 bottom-0 rounded-full bg-gradient-to-r from-[#20b08e] to-[#0d9488] shadow-sm transition-all duration-500 ease-out"
                style={{
                  left: `${leftPercent}%`,
                  width: `${Math.max(0, rightPercent - leftPercent)}%`,
                }}
              />
            );
          })
        )}

        {/* Center label */}
        <div className="absolute inset-0 flex items-center justify-center">
          {isClosed || activeShifts.length === 0 ? (
            <span className="text-[10px] font-bold uppercase tracking-[0.15em] text-gray-400">
              Closed
            </span>
          ) : (
            <span className="text-[10px] font-bold uppercase tracking-[0.1em] text-white drop-shadow-sm">
              {activeShifts.length === 1 ? (
                <>
                  {formatTime(activeShifts[0].open)} — {formatTime(activeShifts[0].close)}
                  {(() => {
                    const [oH, oM] = activeShifts[0].open.split(':').map(Number);
                    const [cH, cM] = activeShifts[0].close.split(':').map(Number);
                    return cH * 60 + cM < oH * 60 + oM ? ' +1' : '';
                  })()}
                </>
              ) : (
                `${activeShifts.length} Shifts`
              )}
            </span>
          )}
        </div>
      </div>

      {/* Time markers (non-compact only) */}
      {!compact && (
        <div className="relative mt-1 h-3 w-full px-1">
          {[0, 4, 8, 12, 16, 20, 24].map((hr, idx, arr) => {
            const percent = (hr / 24) * 100;
            const isFirst = idx === 0;
            const isLast = idx === arr.length - 1;
            
            return (
              <span
                key={hr}
                className="absolute text-[9px] font-medium text-gray-300"
                style={{ 
                  left: isFirst ? '0%' : isLast ? '100%' : `${percent}%`,
                  transform: isFirst ? 'none' : isLast ? 'translateX(-100%)' : 'translateX(-50%)',
                }}
              >
                {hr === 24 || hr === 0 ? '12A' : hr === 12 ? '12P' : hr > 12 ? `${hr - 12}P` : `${hr}A`}
              </span>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default TimelineBar;
