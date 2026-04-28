import React from 'react';

/**
 * TimelineBar — renders a horizontal bar (6 AM → 12 AM = 18 hours)
 * showing a teal gradient fill between open and close times.
 */
const TimelineBar = ({ open, close, status, compact = false }) => {
  const START_HOUR = 6; // 6 AM
  const END_HOUR = 24; // 12 AM (midnight)
  const TOTAL_HOURS = END_HOUR - START_HOUR; // 18 hours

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
  const leftPercent = timeToPercent(open);
  const rightPercent = timeToPercent(close);
  const widthPercent = Math.max(0, rightPercent - leftPercent);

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
        {isClosed ? (
          // Closed — diagonal hatching pattern
          <div
            className="absolute inset-0 rounded-full opacity-40"
            style={{
              backgroundImage:
                'repeating-linear-gradient(45deg, transparent, transparent 4px, #d1d5db 4px, #d1d5db 5px)',
            }}
          />
        ) : (
          // Open — teal gradient fill
          <div
            className="absolute top-0 bottom-0 rounded-full bg-gradient-to-r from-[#20b08e] to-[#0d9488] shadow-sm transition-all duration-500 ease-out"
            style={{
              left: `${leftPercent}%`,
              width: `${widthPercent}%`,
            }}
          />
        )}

        {/* Center label */}
        <div className="absolute inset-0 flex items-center justify-center">
          {isClosed ? (
            <span className="text-[10px] font-bold uppercase tracking-[0.15em] text-gray-400">
              Closed
            </span>
          ) : (
            <span className="text-[10px] font-bold uppercase tracking-[0.1em] text-white drop-shadow-sm">
              {formatTime(open)} — {formatTime(close)}
            </span>
          )}
        </div>
      </div>

      {/* Time markers (non-compact only) */}
      {!compact && (
        <div className="flex justify-between mt-1 px-0.5">
          {[6, 9, 12, 15, 18, 21, 24].map((hr) => (
            <span key={hr} className="text-[9px] font-medium text-gray-300">
              {hr === 24 ? '12A' : hr === 12 ? '12P' : hr > 12 ? `${hr - 12}P` : `${hr}A`}
            </span>
          ))}
        </div>
      )}
    </div>
  );
};

export default TimelineBar;
