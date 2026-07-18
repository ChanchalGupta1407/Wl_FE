import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useSelector } from 'react-redux';
import { useBlocker } from 'react-router-dom';
import {
  useGetEntityProfileQuery,
  useUpdateEntityDetailsMutation,
} from '@/store/services/entityManagerApi';
import Loading from '../../../components/Loading';
import DashboardHeader from '../../../components/DashboardHeader';
import ConfirmationModal from '../../../components/ConfirmationModal';
import toastService from '../../../utils/toastService';
import TimelineBar from './TimelineBar';
import DayScheduleEditor from './DayScheduleEditor';
import SpecialHoursEditor from './SpecialHoursEditor';

const DAYS_ORDER = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

const defaultWeeklyAvailability = {
  Monday: { status: 'Open', shifts: [{ open: '09:00', close: '18:00' }] },
  Tuesday: { status: 'Open', shifts: [{ open: '09:00', close: '18:00' }] },
  Wednesday: { status: 'Open', shifts: [{ open: '09:00', close: '18:00' }] },
  Thursday: { status: 'Open', shifts: [{ open: '09:00', close: '18:00' }] },
  Friday: { status: 'Open', shifts: [{ open: '09:00', close: '18:00' }] },
  Saturday: { status: 'Closed', shifts: [{ open: '09:00', close: '18:00' }] },
  Sunday: { status: 'Closed', shifts: [{ open: '09:00', close: '18:00' }] },
};

const formatTime12 = (timeStr) => {
  if (!timeStr) return '';
  const [h, m] = timeStr.split(':').map(Number);
  const period = h >= 12 ? 'PM' : 'AM';
  const displayH = h === 0 ? 12 : h > 12 ? h - 12 : h;
  return `${displayH}:${String(m).padStart(2, '0')} ${period}`;
};

const OperatingHours = () => {
  const authUser = useSelector((store) => store.auth.user);
  const entityId = authUser?.entity_id;

  const {
    data: fetchedData,
    isLoading,
    refetch,
  } = useGetEntityProfileQuery(entityId, { skip: !entityId });

  const [updateEntityDetails] = useUpdateEntityDetailsMutation();
  const [weeklyAvailability, setWeeklyAvailability] = useState(defaultWeeklyAvailability);
  const [specialHours, setSpecialHours] = useState([]);
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);

  // Track original for change detection
  const [originalAvailability, setOriginalAvailability] = useState(null);
  const [originalSpecialHours, setOriginalSpecialHours] = useState(null);

  useEffect(() => {
    if (!fetchedData) return;
    const responseData = fetchedData.data || fetchedData;
    const merged = { ...defaultWeeklyAvailability, ...(responseData.weeklyAvailability || {}) };
    setWeeklyAvailability(merged);
    setOriginalAvailability(JSON.stringify(merged));
    
    const special = responseData.specialHours || [];
    setSpecialHours(special);
    setOriginalSpecialHours(JSON.stringify(special));
  }, [fetchedData]);

  useEffect(() => {
    if (originalAvailability && originalSpecialHours) {
      const isAvailabilityChanged = JSON.stringify(weeklyAvailability) !== originalAvailability;
      const isSpecialHoursChanged = JSON.stringify(specialHours) !== originalSpecialHours;
      setHasChanges(isAvailabilityChanged || isSpecialHoursChanged);
    }
  }, [weeklyAvailability, specialHours, originalAvailability, originalSpecialHours]);

  // --- Unsaved changes guard ---
  // Browser beforeunload (handles refresh / tab close)
  useEffect(() => {
    if (!hasChanges || !isEditing) return;
    const handleBeforeUnload = (e) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [hasChanges, isEditing]);

  // React Router navigation blocker
  const blocker = useBlocker(
    useCallback(() => isEditing && hasChanges, [isEditing, hasChanges]),
  );

  // Current status (with overnight support for multiple shifts)
  const currentStatus = useMemo(() => {
    const now = new Date();
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const today = days[now.getDay()];
    const todaySchedule = weeklyAvailability[today];

    if (!todaySchedule || todaySchedule.status === 'Closed') {
      return { isOpen: false, message: 'Closed today', today };
    }

    const currentMinutes = now.getHours() * 60 + now.getMinutes();
    const shifts = todaySchedule.shifts || (todaySchedule.open ? [{ open: todaySchedule.open, close: todaySchedule.close }] : []);

    if (shifts.length === 0) {
      return { isOpen: false, message: 'Closed today', today };
    }

    for (let i = 0; i < shifts.length; i++) {
      const shift = shifts[i];
      const [openH, openM] = (shift.open || '00:00').split(':').map(Number);
      const [closeH, closeM] = (shift.close || '23:59').split(':').map(Number);
      const openMinutes = openH * 60 + openM;
      const closeMinutes = closeH * 60 + closeM;

      const is24Hours = openMinutes === 0 && closeMinutes === 1439;

      // Overnight shift
      if (closeMinutes < openMinutes) {
        if (currentMinutes >= openMinutes || currentMinutes < closeMinutes) {
          return {
            isOpen: true,
            message: `Closes at ${formatTime12(shift.close)} (next day)`,
            today,
          };
        }
      } else {
        // Normal shift
        if (currentMinutes >= openMinutes && currentMinutes < closeMinutes || is24Hours) {
          return {
            isOpen: true,
            message: is24Hours ? 'Open 24 Hours' : `Closes at ${formatTime12(shift.close)}`,
            today,
          };
        }
      }
    }

    // If we didn't return from inside the loop, it means we are outside of all active shifts.
    // Let's find the next upcoming shift.
    let nextShift = null;
    let nextShiftMins = Infinity;

    for (const shift of shifts) {
      const [openH, openM] = (shift.open || '00:00').split(':').map(Number);
      const openMinutes = openH * 60 + openM;
      if (openMinutes > currentMinutes && openMinutes < nextShiftMins) {
        nextShiftMins = openMinutes;
        nextShift = shift;
      }
    }

    if (nextShift) {
      return {
        isOpen: false,
        message: `Opens at ${formatTime12(nextShift.open)}`,
        today,
      };
    }

    return { isOpen: false, message: 'Closed for the day', today };
  }, [weeklyAvailability]);

  const handleChange = (day, field, value) => {
    setWeeklyAvailability((prev) => ({
      ...prev,
      [day]: { ...prev[day], [field]: value },
    }));
  };

  const handleCopyTo = (sourceDay, targetDays) => {
    const source = weeklyAvailability[sourceDay];
    setWeeklyAvailability((prev) => {
      const updated = { ...prev };
      targetDays.forEach((d) => {
        updated[d] = { ...source };
      });
      return updated;
    });
    toastService.success(`Copied ${sourceDay}'s schedule to ${targetDays.length} day${targetDays.length > 1 ? 's' : ''}`);
  };

  const handleSave = async () => {
    const validateAndSortShifts = (shifts, dayOrDateLabel) => {
      if (!shifts || shifts.length === 0) return shifts;
      
      for (const shift of shifts) {
        if (shift.open === shift.close) {
          throw new Error(`Invalid hours for ${dayOrDateLabel}: Open and close times cannot be the same.`);
        }
      }

      const sortedShifts = [...shifts].sort((a, b) => {
        const aMins = parseInt(a.open.split(':')[0]) * 60 + parseInt(a.open.split(':')[1]);
        const bMins = parseInt(b.open.split(':')[0]) * 60 + parseInt(b.open.split(':')[1]);
        return aMins - bMins;
      });

      for (let i = 0; i < sortedShifts.length - 1; i++) {
        const current = sortedShifts[i];
        const next = sortedShifts[i + 1];
        const currentOpenMins = parseInt(current.open.split(':')[0]) * 60 + parseInt(current.open.split(':')[1]);
        const currentCloseMins = parseInt(current.close.split(':')[0]) * 60 + parseInt(current.close.split(':')[1]);
        const nextOpenMins = parseInt(next.open.split(':')[0]) * 60 + parseInt(next.open.split(':')[1]);
        
        if (currentCloseMins < currentOpenMins) {
          throw new Error(`Invalid hours for ${dayOrDateLabel}: Overnight shifts must be the last shift of the day.`);
        }
        if (currentCloseMins > nextOpenMins) {
          throw new Error(`Invalid hours for ${dayOrDateLabel}: Shifts cannot overlap.`);
        }
      }
      return sortedShifts;
    };

    const finalWeeklyAvailability = JSON.parse(JSON.stringify(weeklyAvailability));
    const finalSpecialHours = JSON.parse(JSON.stringify(specialHours));

    try {
      for (const day of Object.keys(finalWeeklyAvailability)) {
        if (finalWeeklyAvailability[day].status === 'Open') {
          let shifts = finalWeeklyAvailability[day].shifts || 
            (finalWeeklyAvailability[day].open ? [{ open: finalWeeklyAvailability[day].open, close: finalWeeklyAvailability[day].close }] : []);
          finalWeeklyAvailability[day].shifts = validateAndSortShifts(shifts, day);
        }
      }

      for (let i = 0; i < finalSpecialHours.length; i++) {
        if (finalSpecialHours[i].status === 'Open') {
          finalSpecialHours[i].shifts = validateAndSortShifts(finalSpecialHours[i].shifts || [], finalSpecialHours[i].date);
        }
      }
    } catch (error) {
      toastService.error(error.message);
      return;
    }

    setIsSaving(true);
    try {
      await updateEntityDetails({
        entityID: entityId,
        body: { weeklyAvailability: finalWeeklyAvailability, specialHours: finalSpecialHours },
      }).unwrap();
      
      setWeeklyAvailability(finalWeeklyAvailability);
      setSpecialHours(finalSpecialHours);
      toastService.success('Operating hours saved successfully!');
      setOriginalAvailability(JSON.stringify(finalWeeklyAvailability));
      setOriginalSpecialHours(JSON.stringify(finalSpecialHours));
      setIsEditing(false);
      refetch();
    } catch (err) {
      toastService.error('Failed to save operating hours.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = () => {
    if (originalAvailability) {
      setWeeklyAvailability(JSON.parse(originalAvailability));
    }
    if (originalSpecialHours) {
      setSpecialHours(JSON.parse(originalSpecialHours));
    }
    setIsEditing(false);
  };

  // Customer preview — group consecutive days with same schedule
  const customerPreview = useMemo(() => {
    const groups = [];
    let current = null;

    DAYS_ORDER.forEach((day) => {
      const sched = weeklyAvailability[day];
      const shifts = sched.shifts || (sched.open ? [{ open: sched.open, close: sched.close }] : []);
      const key = `${sched.status}-${JSON.stringify(shifts)}`;

      if (current && current.key === key) {
        current.endDay = day;
      } else {
        if (current) groups.push(current);
        current = { startDay: day, endDay: day, key, schedule: sched, shifts };
      }
    });
    if (current) groups.push(current);

    const regularSchedule = groups.map((g) => {
      const shortDay = (d) => d.slice(0, 3);
      const dayRange = g.startDay === g.endDay
        ? shortDay(g.startDay)
        : `${shortDay(g.startDay)}–${shortDay(g.endDay)}`;

      let hours;
      if (g.schedule.status === 'Closed' || g.shifts.length === 0) {
        hours = 'Closed';
      } else {
        hours = g.shifts.map(shift => {
          const [openH, openM] = (shift.open || '00:00').split(':').map(Number);
          const [closeH, closeM] = (shift.close || '23:59').split(':').map(Number);
          const is24Hours = (openH * 60 + openM === 0) && (closeH * 60 + closeM === 1439);
          if (is24Hours) return 'Open 24 Hours';
          
          const isOvernight = (closeH * 60 + closeM) < (openH * 60 + openM);
          return `${formatTime12(shift.open)} – ${formatTime12(shift.close)}${isOvernight ? ' +1' : ''}`;
        }).join(', ');
      }

      return { dayRange, hours, isClosed: g.schedule.status === 'Closed' };
    });

    const specialSchedule = (specialHours || []).map((sh) => {
      const dateObj = new Date(sh.date);
      const dateStr = dateObj.toLocaleDateString(undefined, { timeZone: 'UTC', month: 'short', day: 'numeric' });
      let hours;
      if (sh.status === 'Closed' || !sh.shifts || sh.shifts.length === 0) {
        hours = 'Closed';
      } else {
        hours = sh.shifts.map(shift => {
          const [openH, openM] = (shift.open || '00:00').split(':').map(Number);
          const [closeH, closeM] = (shift.close || '23:59').split(':').map(Number);
          const is24Hours = (openH * 60 + openM === 0) && (closeH * 60 + closeM === 1439);
          if (is24Hours) return 'Open 24 Hours';
          
          const isOvernight = (closeH * 60 + closeM) < (openH * 60 + openM);
          return `${formatTime12(shift.open)} – ${formatTime12(shift.close)}${isOvernight ? ' +1' : ''}`;
        }).join(', ');
      }
      return { dayRange: dateStr, hours, isClosed: sh.status === 'Closed', isSpecial: true };
    });

    return [...regularSchedule, ...specialSchedule];
  }, [weeklyAvailability, specialHours]);

  if (isLoading) return <Loading />;

  return (
    <>
      <DashboardHeader title="Operating Hours" backPath="/entity-manager/profile" />

      <div className="w-full min-h-screen bg-gray-50 p-3 lg:p-5">
        <div className="max-w-6xl mx-auto">
          {/* Current Status Banner */}
          <div
            className={`relative overflow-hidden bg-white/60 backdrop-blur-2xl border border-white/40 rounded-3xl p-6 mb-6 shadow-lg shadow-slate-200/50 ${
              currentStatus.isOpen ? 'border-t-4 border-t-green-400' : 'border-t-4 border-t-red-400'
            }`}
          >
            <div className="flex items-center justify-center gap-3">
              <span className="relative flex h-4 w-4">
                {currentStatus.isOpen && (
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75" />
                )}
                <span
                  className={`relative inline-flex rounded-full h-4 w-4 ${
                    currentStatus.isOpen ? 'bg-green-500' : 'bg-red-500'
                  }`}
                />
              </span>
              <span className="text-xl font-extrabold text-slate-900 tracking-tight">
                {currentStatus.isOpen ? 'Currently Open' : 'Currently Closed'}
              </span>
            </div>
            <p className="text-center text-sm text-slate-500 mt-1">{currentStatus.message}</p>
          </div>

          {/* Weekly Schedule — View Mode */}
          {!isEditing && (
            <div className="bg-white/60 backdrop-blur-2xl border border-white/40 rounded-3xl p-6 mb-6 shadow-lg shadow-slate-200/50">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-base font-bold text-slate-900 tracking-tight">Weekly Schedule</h2>
                <button
                  onClick={() => setIsEditing(true)}
                  className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#0d9488] bg-[#0d9488]/5 rounded-xl hover:bg-[#0d9488]/10 transition-colors"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                  </svg>
                  Edit Schedule
                </button>
              </div>

              <div className="space-y-4">
                {DAYS_ORDER.map((day) => {
                  const sched = weeklyAvailability[day];
                  return (
                    <div key={day} className="flex items-center gap-4">
                      <span className="w-24 text-sm font-semibold text-slate-700 flex-shrink-0">
                        {day}
                      </span>
                      <div className="flex-1">
                        <TimelineBar shifts={sched.shifts} open={sched.open} close={sched.close} status={sched.status} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Weekly Schedule — Edit Mode */}
          {isEditing && (
            <div className="mb-6 relative">
              {/* Saving Overlay */}
              {isSaving && (
                <div className="absolute inset-0 z-10 bg-white/50 backdrop-blur-sm rounded-3xl flex items-center justify-center">
                  <div className="flex items-center gap-3 bg-white/90 px-6 py-3 rounded-2xl shadow-lg">
                    <div className="w-5 h-5 border-2 border-[#0d9488]/30 border-t-[#0d9488] rounded-full animate-spin" />
                    <span className="text-sm font-semibold text-slate-700">Saving changes...</span>
                  </div>
                </div>
              )}

              <div className="flex items-center justify-between mb-4">
                <h2 className="text-base font-bold text-slate-900 tracking-tight">Edit Weekly Schedule</h2>
                <div className="flex items-center gap-2">
                  <button
                    onClick={handleCancel}
                    className="px-4 py-2 text-xs font-semibold text-slate-600 bg-gray-100 rounded-xl hover:bg-gray-200 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSave}
                    disabled={isSaving || !hasChanges}
                    className="px-5 py-2 text-xs font-semibold text-white bg-gradient-to-r from-[#20b08e] to-[#0d9488] rounded-xl shadow-lg shadow-[#0d9488]/20 hover:shadow-xl transition-all disabled:opacity-50"
                  >
                    {isSaving ? 'Saving...' : 'Save Changes'}
                  </button>
                </div>
              </div>

              {/* Unsaved changes hint */}
              {hasChanges && (
                <div className="flex items-center gap-2 mb-4 px-4 py-2.5 bg-amber-50 border border-amber-200/60 rounded-xl">
                  <svg className="w-4 h-4 text-amber-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
                  </svg>
                  <span className="text-[11px] font-medium text-amber-700">
                    You have unsaved changes
                  </span>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {DAYS_ORDER.map((day) => (
                  <DayScheduleEditor
                    key={day}
                    day={day}
                    schedule={weeklyAvailability[day]}
                    onChange={handleChange}
                    onCopyTo={handleCopyTo}
                    allDays={DAYS_ORDER}
                  />
                ))}
              </div>

              <SpecialHoursEditor 
                 specialHours={specialHours} 
                 onChange={setSpecialHours} 
              />
            </div>
          )}

          {/* Customer Preview */}
          <div className="bg-white/60 backdrop-blur-2xl border border-white/40 rounded-3xl p-6 shadow-lg shadow-slate-200/50">
            <div className="flex items-center gap-2 mb-4">
              <svg className="w-5 h-5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
              </svg>
              <h3 className="text-sm font-bold text-slate-700">Customer Preview</h3>
              <span className="text-[10px] text-slate-400 ml-1">How your hours appear to customers</span>
            </div>

            <div className="bg-white rounded-2xl border border-gray-100 p-5">
              <div className="space-y-2.5">
                {customerPreview.map((item, i) => (
                  <div key={i} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-slate-700">{item.dayRange}</span>
                      {item.isSpecial && (
                        <span className="px-2 py-0.5 text-[10px] font-medium bg-amber-100 text-amber-700 rounded-full">
                          Holiday
                        </span>
                      )}
                    </div>
                    <span
                      className={`text-sm font-medium ${
                        item.isClosed ? 'text-red-400' : 'text-slate-600'
                      }`}
                    >
                      {item.hours}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation blocker modal */}
      <ConfirmationModal
        isOpen={blocker.state === 'blocked'}
        onClose={() => blocker.reset?.()}
        onConfirm={() => blocker.proceed?.()}
        text="You have unsaved changes to your operating hours. Are you sure you want to leave? Your changes will be lost."
        confirmText="Leave"
      />
    </>
  );
};

export default OperatingHours;
