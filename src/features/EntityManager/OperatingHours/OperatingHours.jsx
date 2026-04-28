import React, { useState, useEffect, useMemo } from 'react';
import { useSelector } from 'react-redux';
import {
  useGetEntityProfileQuery,
  useUpdateEntityDetailsMutation,
} from '@/store/services/entityManagerApi';
import Loading from '../../../components/Loading';
import DashboardHeader from '../../../components/DashboardHeader';
import toastService from '../../../utils/toastService';
import TimelineBar from './TimelineBar';
import DayScheduleEditor from './DayScheduleEditor';

const DAYS_ORDER = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

const defaultWeeklyAvailability = {
  Monday: { open: '09:00', close: '18:00', status: 'Open' },
  Tuesday: { open: '09:00', close: '18:00', status: 'Open' },
  Wednesday: { open: '09:00', close: '18:00', status: 'Open' },
  Thursday: { open: '09:00', close: '18:00', status: 'Open' },
  Friday: { open: '09:00', close: '18:00', status: 'Open' },
  Saturday: { open: '09:00', close: '18:00', status: 'Closed' },
  Sunday: { open: '09:00', close: '18:00', status: 'Closed' },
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
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);

  // Track original for change detection
  const [originalAvailability, setOriginalAvailability] = useState(null);

  useEffect(() => {
    if (!fetchedData) return;
    const responseData = fetchedData.data || fetchedData;
    const merged = { ...defaultWeeklyAvailability, ...(responseData.weeklyAvailability || {}) };
    setWeeklyAvailability(merged);
    setOriginalAvailability(JSON.stringify(merged));
  }, [fetchedData]);

  useEffect(() => {
    if (originalAvailability) {
      setHasChanges(JSON.stringify(weeklyAvailability) !== originalAvailability);
    }
  }, [weeklyAvailability, originalAvailability]);

  // Current status
  const currentStatus = useMemo(() => {
    const now = new Date();
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const today = days[now.getDay()];
    const todaySchedule = weeklyAvailability[today];

    if (!todaySchedule || todaySchedule.status === 'Closed') {
      return { isOpen: false, message: 'Closed today', today };
    }

    const currentMinutes = now.getHours() * 60 + now.getMinutes();
    const [openH, openM] = todaySchedule.open.split(':').map(Number);
    const [closeH, closeM] = todaySchedule.close.split(':').map(Number);
    const openMinutes = openH * 60 + openM;
    const closeMinutes = closeH * 60 + closeM;

    if (currentMinutes >= openMinutes && currentMinutes < closeMinutes) {
      return {
        isOpen: true,
        message: `Closes at ${formatTime12(todaySchedule.close)}`,
        today,
      };
    } else if (currentMinutes < openMinutes) {
      return {
        isOpen: false,
        message: `Opens at ${formatTime12(todaySchedule.open)}`,
        today,
      };
    } else {
      return { isOpen: false, message: 'Closed for the day', today };
    }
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
    // Validate
    for (const [day, schedule] of Object.entries(weeklyAvailability)) {
      if (schedule.status === 'Open') {
        if (schedule.open === schedule.close) {
          toastService.error(`Invalid hours for ${day}: Open and close times cannot be the same.`);
          return;
        }
      }
    }

    setIsSaving(true);
    try {
      await updateEntityDetails({
        entityID: entityId,
        body: { weeklyAvailability },
      }).unwrap();
      toastService.success('Operating hours saved successfully!');
      setOriginalAvailability(JSON.stringify(weeklyAvailability));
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
    setIsEditing(false);
  };

  // Customer preview — group consecutive days with same schedule
  const customerPreview = useMemo(() => {
    const groups = [];
    let current = null;

    DAYS_ORDER.forEach((day) => {
      const sched = weeklyAvailability[day];
      const key = `${sched.status}-${sched.open}-${sched.close}`;

      if (current && current.key === key) {
        current.endDay = day;
      } else {
        if (current) groups.push(current);
        current = { startDay: day, endDay: day, key, schedule: sched };
      }
    });
    if (current) groups.push(current);

    return groups.map((g) => {
      const shortDay = (d) => d.slice(0, 3);
      const dayRange = g.startDay === g.endDay
        ? shortDay(g.startDay)
        : `${shortDay(g.startDay)}–${shortDay(g.endDay)}`;
      const hours = g.schedule.status === 'Closed'
        ? 'Closed'
        : `${formatTime12(g.schedule.open)} – ${formatTime12(g.schedule.close)}`;
      return { dayRange, hours, isClosed: g.schedule.status === 'Closed' };
    });
  }, [weeklyAvailability]);

  if (isLoading) return <Loading />;

  return (
    <>
      <DashboardHeader title="Operating Hours" backPath="/entity-manager/profile" />

      <div className="w-full min-h-screen bg-gray-50 p-3 lg:p-5">
        <div className="max-w-[900px] mx-auto">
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
                        <TimelineBar open={sched.open} close={sched.close} status={sched.status} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Weekly Schedule — Edit Mode */}
          {isEditing && (
            <div className="mb-6">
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
                    <span className="text-sm font-semibold text-slate-700">{item.dayRange}</span>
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
    </>
  );
};

export default OperatingHours;
