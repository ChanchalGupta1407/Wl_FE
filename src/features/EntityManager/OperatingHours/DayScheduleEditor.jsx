import React, { useState, useEffect } from 'react';

const HOURS = Array.from({ length: 24 }, (_, i) => {
  const period = i >= 12 ? 'PM' : 'AM';
  const h = i === 0 ? 12 : i > 12 ? i - 12 : i;
  return { value: `${String(i).padStart(2, '0')}:00`, label: `${h}:00 ${period}` };
});

// Also add half-hours
const TIME_OPTIONS = [];
for (let i = 0; i < 24; i++) {
  for (const m of [0, 30]) {
    const period = i >= 12 ? 'PM' : 'AM';
    const h = i === 0 ? 12 : i > 12 ? i - 12 : i;
    TIME_OPTIONS.push({
      value: `${String(i).padStart(2, '0')}:${String(m).padStart(2, '0')}`,
      label: `${h}:${String(m).padStart(2, '0')} ${period}`,
    });
  }
}

const DAYS_OF_WEEK = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

const DayScheduleEditor = ({ day, schedule, onChange, onCopyTo, allDays }) => {
  const [isOpen, setIsOpen] = useState(schedule.status === 'Open');
  const [showCopyMenu, setShowCopyMenu] = useState(false);
  const [selectedDays, setSelectedDays] = useState([]);

  useEffect(() => {
    setIsOpen(schedule.status === 'Open');
  }, [schedule.status]);

  const handleStatusToggle = () => {
    const newStatus = isOpen ? 'Closed' : 'Open';
    setIsOpen(!isOpen);
    onChange(day, 'status', newStatus);
  };

  const handleCopySubmit = () => {
    if (selectedDays.length > 0) {
      onCopyTo(day, selectedDays);
      setShowCopyMenu(false);
      setSelectedDays([]);
    }
  };

  const handleDayToggle = (targetDay) => {
    setSelectedDays((prev) =>
      prev.includes(targetDay) ? prev.filter((d) => d !== targetDay) : [...prev, targetDay],
    );
  };

  return (
    <div
      className={`bg-white/60 backdrop-blur-2xl border rounded-2xl p-5 transition-all duration-300 ${
        isOpen ? 'border-white/40 shadow-lg shadow-slate-200/50' : 'border-gray-200/50 bg-gray-50/60'
      }`}
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <h4 className="text-sm font-bold text-slate-800">{day}</h4>
          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.15em] rounded-full ${
              isOpen ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-500'
            }`}
          >
            <span className={`w-1.5 h-1.5 rounded-full ${isOpen ? 'bg-green-500' : 'bg-red-400'}`} />
            {isOpen ? 'Open' : 'Closed'}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {/* Copy Button */}
          <div className="relative">
            <button
              onClick={() => setShowCopyMenu(!showCopyMenu)}
              className="text-[10px] font-semibold text-slate-400 hover:text-[#0d9488] px-2 py-1 rounded-lg hover:bg-[#0d9488]/5 transition-colors"
              title="Copy schedule to other days"
            >
              Copy to...
            </button>

            {showCopyMenu && (
              <div className="absolute right-0 top-full mt-1 bg-white rounded-xl shadow-xl border border-gray-100 p-3 min-w-[180px] z-20">
                <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-2">
                  Apply to:
                </p>
                {DAYS_OF_WEEK.filter((d) => d !== day).map((d) => (
                  <label key={d} className="flex items-center gap-2 py-1 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={selectedDays.includes(d)}
                      onChange={() => handleDayToggle(d)}
                      className="w-3.5 h-3.5 text-[#0d9488] rounded border-gray-300 focus:ring-[#0d9488] cursor-pointer"
                    />
                    <span className="text-xs text-slate-600">{d}</span>
                  </label>
                ))}
                <div className="flex gap-2 mt-2 pt-2 border-t border-gray-100">
                  <button
                    onClick={() => { setShowCopyMenu(false); setSelectedDays([]); }}
                    className="flex-1 text-[10px] font-semibold text-slate-500 py-1.5 rounded-lg hover:bg-gray-100 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleCopySubmit}
                    disabled={selectedDays.length === 0}
                    className="flex-1 text-[10px] font-semibold text-white bg-[#0d9488] py-1.5 rounded-lg disabled:opacity-40 transition-colors"
                  >
                    Apply
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Status Toggle */}
          <button
            onClick={handleStatusToggle}
            className={`relative inline-flex h-6 w-11 flex-shrink-0 items-center rounded-full transition-all duration-300 ${
              isOpen ? 'bg-[#0d9488]' : 'bg-gray-300'
            }`}
          >
            <span
              className={`inline-block h-4.5 w-4.5 transform rounded-full bg-white shadow transition-all duration-300 ${
                isOpen ? 'translate-x-5.5' : 'translate-x-1'
              }`}
              style={{
                width: '18px',
                height: '18px',
                transform: isOpen ? 'translateX(22px)' : 'translateX(3px)',
              }}
            />
          </button>
        </div>
      </div>

      {/* Time Pickers */}
      {isOpen && (
        <div className="flex items-center gap-3">
          <div className="flex-1">
            <label className="block text-[10px] font-bold uppercase tracking-[0.15em] text-slate-400 mb-1.5">
              Opens at
            </label>
            <select
              value={schedule.open}
              onChange={(e) => onChange(day, 'open', e.target.value)}
              className="w-full px-3 py-2.5 text-sm font-medium text-slate-700 bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0d9488]/20 focus:border-[#0d9488] transition-all cursor-pointer appearance-none"
            >
              {TIME_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div className="pt-6">
            <svg className="w-5 h-5 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
            </svg>
          </div>

          <div className="flex-1">
            <label className="block text-[10px] font-bold uppercase tracking-[0.15em] text-slate-400 mb-1.5">
              Closes at
            </label>
            <select
              value={schedule.close}
              onChange={(e) => onChange(day, 'close', e.target.value)}
              className="w-full px-3 py-2.5 text-sm font-medium text-slate-700 bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0d9488]/20 focus:border-[#0d9488] transition-all cursor-pointer appearance-none"
            >
              {TIME_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      )}
    </div>
  );
};

export default DayScheduleEditor;
