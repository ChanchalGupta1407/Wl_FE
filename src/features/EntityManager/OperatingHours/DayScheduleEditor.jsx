import React, { useState, useEffect, useRef } from 'react';
import { useGetShiftTemplatesQuery } from '@/store/services/entityManagerApi';
import CommonTimePicker from '../../../components/CommonTimePicker';

const DAYS_OF_WEEK = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

const DayScheduleEditor = ({ day, schedule, onChange, onCopyTo, allDays }) => {
  const [isOpen, setIsOpen] = useState(schedule.status === 'Open');
  const [showCopyMenu, setShowCopyMenu] = useState(false);
  const [selectedDays, setSelectedDays] = useState([]);
  const copyMenuRef = useRef(null);
  const copyBtnRef = useRef(null);

  useEffect(() => {
    setIsOpen(schedule.status === 'Open');
  }, [schedule.status]);

  // Outside-click handler for copy menu
  useEffect(() => {
    if (!showCopyMenu) return;
    const handleClickOutside = (e) => {
      if (
        copyMenuRef.current && !copyMenuRef.current.contains(e.target) &&
        copyBtnRef.current && !copyBtnRef.current.contains(e.target)
      ) {
        setShowCopyMenu(false);
        setSelectedDays([]);
      }
    };
    const handleScroll = () => {
      setShowCopyMenu(false);
      setSelectedDays([]);
    };
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('scroll', handleScroll, true);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('scroll', handleScroll, true);
    };
  }, [showCopyMenu]);

  const { data: shiftTemplatesResponse } = useGetShiftTemplatesQuery({});
  const shiftTemplates = shiftTemplatesResponse?.data || [];

  const handleStatusToggle = () => {
    const newStatus = isOpen ? 'Closed' : 'Open';
    setIsOpen(!isOpen);
    onChange(day, 'status', newStatus);
  };

  const activeShifts = schedule.shifts || (schedule.open && schedule.close ? [{ open: schedule.open, close: schedule.close }] : []);

  const handleShiftChange = (index, field, value) => {
    const newShifts = [...activeShifts];
    newShifts[index] = { ...newShifts[index], [field]: value };
    onChange(day, 'shifts', newShifts);
  };

  const handleAddShift = (template) => {
    const newShifts = [...activeShifts];
    if (template) {
       // if we have a template, add its shifts
       if (template.shifts && template.shifts.length > 0) {
           newShifts.push(...template.shifts);
       }
    } else {
       newShifts.push({ open: '09:00', close: '18:00' });
    }
    onChange(day, 'shifts', newShifts);
  };

  const handleRemoveShift = (index) => {
    const newShifts = [...activeShifts];
    newShifts.splice(index, 1);
    onChange(day, 'shifts', newShifts);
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

  // Detect overnight hours for any shift
  const isOvernight = (() => {
    if (!isOpen || activeShifts.length === 0) return false;
    return activeShifts.some(shift => {
      const [openH, openM] = shift.open.split(':').map(Number);
      const [closeH, closeM] = shift.close.split(':').map(Number);
      return (closeH * 60 + closeM) < (openH * 60 + openM);
    });
  })();

  const is24Hours = isOpen && activeShifts.length === 1 && activeShifts[0].open === '00:00' && activeShifts[0].close === '23:59';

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

      {/* Shifts Pickers */}
      {isOpen && (
        <>
          <div className="space-y-4">
          {is24Hours ? (
            <div className="flex flex-col items-center justify-center py-6 bg-teal-50/50 border border-teal-100 rounded-2xl relative overflow-hidden shadow-sm">
              <div className="absolute -right-4 -top-4 w-24 h-24 bg-teal-500/5 rounded-full blur-xl"></div>
              <div className="absolute -left-4 -bottom-4 w-24 h-24 bg-teal-500/5 rounded-full blur-xl"></div>
              <div className="w-10 h-10 rounded-full bg-teal-100 flex items-center justify-center text-teal-600 mb-2 relative z-10">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <span className="text-sm font-bold text-teal-800 relative z-10">Open 24 Hours</span>
              <span className="text-[10px] text-teal-600/70 uppercase tracking-widest font-bold mt-0.5 relative z-10">Around the clock</span>
            </div>
          ) : (
            activeShifts.map((shift, idx) => (
              <div key={idx} className="flex flex-col sm:flex-row items-start sm:items-center gap-3 sm:gap-2 relative bg-gray-50/50 sm:bg-transparent p-3 sm:p-0 rounded-xl sm:rounded-none">
              <div className="w-full sm:flex-1 sm:min-w-0">
                <label className="block text-[9px] font-bold uppercase tracking-[0.15em] text-slate-400 mb-1.5 truncate">
                  {activeShifts.length > 1 ? `Shift ${idx + 1} Opens at` : 'Opens at'}
                </label>
                <div className="w-full px-2 py-1.5 text-xs font-medium text-slate-700 bg-white border border-gray-200 rounded-xl focus-within:ring-2 focus-within:ring-[#0d9488]/20 focus-within:border-[#0d9488] transition-all cursor-pointer shadow-sm">
                  <CommonTimePicker
                    variant="v2"
                    value={shift.open}
                    onChange={(val) => handleShiftChange(idx, 'open', val)}
                    placeholder="Select Time"
                    theme="light"
                  />
                </div>
              </div>

              <div className="hidden sm:block pt-5 shrink-0">
                <svg className="w-4 h-4 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                </svg>
              </div>

              <div className="w-full sm:flex-1 sm:min-w-0">
                <label className="block text-[9px] font-bold uppercase tracking-[0.15em] text-slate-400 mb-1.5 truncate">
                  {activeShifts.length > 1 ? `Shift ${idx + 1} Closes at` : 'Closes at'}
                </label>
                <div className="w-full px-2 py-1.5 text-xs font-medium text-slate-700 bg-white border border-gray-200 rounded-xl focus-within:ring-2 focus-within:ring-[#0d9488]/20 focus-within:border-[#0d9488] transition-all cursor-pointer shadow-sm">
                  <CommonTimePicker
                    variant="v2"
                    value={shift.close}
                    onChange={(val) => handleShiftChange(idx, 'close', val)}
                    placeholder="Select Time"
                    theme="light"
                  />
                </div>
              </div>
              
              {activeShifts.length > 1 && (
                <div className="absolute top-2 right-2 sm:static sm:pt-5 shrink-0">
                   <button
                     onClick={() => handleRemoveShift(idx)}
                     className="text-red-400 hover:text-red-500 hover:bg-red-50 p-1.5 rounded-lg transition-colors"
                     title="Remove shift"
                   >
                     <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                     </svg>
                   </button>
                </div>
              )}
            </div>
          )))}

          </div>

          {/* Overnight indicator */}
          {isOvernight && (
            <div className="flex items-center gap-2 mt-4 px-4 py-2.5 bg-amber-50 border border-amber-200/60 rounded-xl shadow-sm">
              <svg className="w-4 h-4 text-amber-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
              </svg>
              <span className="text-[11px] font-medium text-amber-700">
                Overnight hours — closes the next day
              </span>
            </div>
          )}
        </>
      )}

      {/* Footer Actions */}
      <div className={`flex flex-wrap items-center justify-between gap-3 ${isOpen ? 'mt-5 pt-4 border-t border-gray-100/60' : 'mt-4'}`}>
        <div className="flex flex-wrap items-center gap-2">
          {isOpen && !is24Hours && (
            <>
              <button
                onClick={() => handleAddShift()}
                className="text-[11px] font-bold uppercase tracking-wider text-[#0d9488] flex items-center gap-1.5 hover:bg-[#0d9488]/10 px-3 py-2 rounded-xl transition-colors"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                Add Shift
              </button>

              <div className="relative group">
                <button className="text-[11px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5 hover:bg-slate-100 px-3 py-2 rounded-xl transition-colors">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h7" />
                  </svg>
                  Template
                  <svg className="w-3.5 h-3.5 ml-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </button>
                <div className="absolute left-0 bottom-full mb-2 hidden group-hover:block bg-white border border-gray-100 shadow-xl rounded-2xl min-w-[200px] z-20">
                  <div className="py-2 max-h-[200px] overflow-y-auto">
                    {shiftTemplates.length > 0 ? (
                      shiftTemplates.map(template => (
                        <button
                          key={template._id}
                          onClick={() => handleAddShift(template)}
                          className="block w-full text-left px-4 py-2.5 text-xs font-medium text-slate-700 hover:bg-gray-50 hover:text-[#0d9488] transition-colors"
                        >
                          {template.name} <span className="text-slate-400 text-[10px]">({template.shifts.length} shifts)</span>
                        </button>
                      ))
                    ) : (
                      <div className="px-4 py-3 text-xs text-slate-500 text-center italic">
                        No templates found
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {isOpen && (
            <button
              onClick={() => {
                if (is24Hours) {
                  onChange(day, 'shifts', [{ open: '09:00', close: '18:00' }]);
                } else {
                  onChange(day, 'shifts', [{ open: '00:00', close: '23:59' }]);
                }
              }}
              className={`text-[11px] font-bold uppercase tracking-wider flex items-center gap-1.5 px-3 py-2 rounded-xl transition-colors ${
                is24Hours
                  ? 'bg-[#0d9488] text-white shadow-md shadow-[#0d9488]/20'
                  : 'bg-white border border-gray-200 text-slate-600 hover:text-[#0d9488] hover:border-[#0d9488]/30 hover:bg-[#0d9488]/5 shadow-sm'
              }`}
              title={is24Hours ? "Set to default hours" : "Set to open 24 hours"}
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              24H
            </button>
          )}

          {/* Copy Button */}
          <div className="relative">
            <button
              ref={copyBtnRef}
              onClick={() => setShowCopyMenu(!showCopyMenu)}
              className={`text-[11px] font-bold uppercase tracking-wider flex items-center gap-1.5 px-3 py-2 rounded-xl transition-colors shadow-sm border ${
                showCopyMenu 
                  ? 'bg-[#0d9488] text-white border-[#0d9488] shadow-md shadow-[#0d9488]/20' 
                  : 'bg-white border-gray-200 text-slate-600 hover:text-[#0d9488] hover:border-[#0d9488]/30 hover:bg-[#0d9488]/5'
              }`}
              title="Copy schedule to other days"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7v8a2 2 0 002 2h6M8 7V5a2 2 0 012-2h4.586a1 1 0 01.707.293l4.414 4.414a1 1 0 01.293.707V15a2 2 0 01-2 2h-2M8 7H6a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2v-2" />
              </svg>
              Copy To...
            </button>

            {showCopyMenu && (
              <div
                ref={copyMenuRef}
                className="absolute right-0 bottom-full mb-2 bg-white rounded-2xl shadow-xl border border-gray-100 p-4 min-w-[200px] z-30"
              >
                <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-3 px-1">
                  Apply to:
                </p>
                <div className="space-y-1.5 max-h-[200px] overflow-y-auto">
                  {DAYS_OF_WEEK.filter((d) => d !== day).map((d) => (
                    <label key={d} className="flex items-center gap-3 p-2 hover:bg-gray-50 rounded-lg cursor-pointer transition-colors">
                      <input
                        type="checkbox"
                        checked={selectedDays.includes(d)}
                        onChange={() => handleDayToggle(d)}
                        className="w-4 h-4 text-[#0d9488] rounded border-gray-300 focus:ring-[#0d9488] cursor-pointer"
                      />
                      <span className="text-sm font-medium text-slate-600">{d}</span>
                    </label>
                  ))}
                </div>
                <div className="flex gap-2 mt-3 pt-3 border-t border-gray-100">
                  <button
                    onClick={() => { setShowCopyMenu(false); setSelectedDays([]); }}
                    className="flex-1 text-[11px] font-bold uppercase tracking-wider text-slate-500 py-2 rounded-xl hover:bg-gray-100 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleCopySubmit}
                    disabled={selectedDays.length === 0}
                    className="flex-1 text-[11px] font-bold uppercase tracking-wider text-white bg-[#0d9488] py-2 rounded-xl disabled:opacity-40 hover:bg-[#0f766e] transition-colors shadow-md shadow-[#0d9488]/20"
                  >
                    Apply
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DayScheduleEditor;
