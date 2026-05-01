import React from 'react';
import { useGetShiftTemplatesQuery } from '@/store/services/entityManagerApi';
import TimelineBar from './TimelineBar';
import CommonTimePicker from '../../../components/CommonTimePicker';

const SpecialHoursEditor = ({ specialHours, onChange }) => {
  const { data: shiftTemplatesResponse } = useGetShiftTemplatesQuery({});
  const shiftTemplates = shiftTemplatesResponse?.data || [];

  const handleAddDate = () => {
    const today = new Date().toISOString().split('T')[0];
    const newSpecial = [...specialHours, { date: today, status: 'Closed', shifts: [] }];
    onChange(newSpecial);
  };

  const handleRemoveDate = (index) => {
    const newSpecial = [...specialHours];
    newSpecial.splice(index, 1);
    onChange(newSpecial);
  };

  const handleDateChange = (index, field, value) => {
    const newSpecial = [...specialHours];
    newSpecial[index] = { ...newSpecial[index], [field]: value };
    onChange(newSpecial);
  };

  const handleShiftChange = (dateIndex, shiftIndex, field, value) => {
    const newSpecial = [...specialHours];
    const newShifts = [...(newSpecial[dateIndex].shifts || [])];
    newShifts[shiftIndex] = { ...newShifts[shiftIndex], [field]: value };
    newSpecial[dateIndex] = { ...newSpecial[dateIndex], shifts: newShifts };
    onChange(newSpecial);
  };

  const handleAddShift = (dateIndex, template) => {
    const newSpecial = [...specialHours];
    const newShifts = [...(newSpecial[dateIndex].shifts || [])];
    if (template && template.shifts) {
      newShifts.push(...template.shifts);
    } else {
      newShifts.push({ open: '09:00', close: '18:00' });
    }
    newSpecial[dateIndex] = { ...newSpecial[dateIndex], shifts: newShifts, status: 'Open' };
    onChange(newSpecial);
  };

  const handleRemoveShift = (dateIndex, shiftIndex) => {
    const newSpecial = [...specialHours];
    const newShifts = [...(newSpecial[dateIndex].shifts || [])];
    newShifts.splice(shiftIndex, 1);
    newSpecial[dateIndex] = { 
      ...newSpecial[dateIndex], 
      shifts: newShifts,
      status: newShifts.length === 0 ? 'Closed' : newSpecial[dateIndex].status
    };
    onChange(newSpecial);
  };

  const handleStatusToggle = (index) => {
    const currentStatus = specialHours[index].status;
    handleDateChange(index, 'status', currentStatus === 'Open' ? 'Closed' : 'Open');
  };

  return (
    <div className="mt-8">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-sm font-bold text-slate-800">Special Hours & Holidays</h3>
          <p className="text-[11px] text-slate-500 mt-1">Override your normal schedule for specific dates.</p>
        </div>
        <button
          onClick={handleAddDate}
          className="text-xs font-semibold text-white bg-[#0d9488] px-3 py-1.5 rounded-lg hover:bg-teal-700 transition-colors"
        >
          Add Date
        </button>
      </div>

      {specialHours.length === 0 ? (
        <div className="text-center py-6 bg-white/50 border border-dashed border-gray-200 rounded-2xl">
          <p className="text-xs text-slate-400">No special hours defined.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {specialHours.map((item, dIdx) => (
            <div key={dIdx} className={`bg-white border rounded-2xl p-5 ${item.status === 'Open' ? 'border-green-100 shadow-sm' : 'border-gray-100'}`}>
              <div className="flex items-center justify-between mb-4 pb-4 border-b border-gray-50">
                <div className="flex items-center gap-3">
                  <input
                    type="date"
                    value={item.date}
                    onChange={(e) => handleDateChange(dIdx, 'date', e.target.value)}
                    className="px-3 py-1.5 text-sm font-semibold text-slate-700 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0d9488]/20 focus:border-[#0d9488]"
                  />
                  <span
                    className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.15em] rounded-full ${
                      item.status === 'Open' ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-500'
                    }`}
                  >
                    <span className={`w-1.5 h-1.5 rounded-full ${item.status === 'Open' ? 'bg-green-500' : 'bg-red-400'}`} />
                    {item.status}
                  </span>
                </div>
                <div className="flex items-center gap-3">
                   <button
                     onClick={() => handleStatusToggle(dIdx)}
                     className={`relative inline-flex h-6 w-11 flex-shrink-0 items-center rounded-full transition-all duration-300 ${
                       item.status === 'Open' ? 'bg-[#0d9488]' : 'bg-gray-300'
                     }`}
                   >
                     <span
                       className={`inline-block h-4.5 w-4.5 transform rounded-full bg-white shadow transition-all duration-300`}
                       style={{
                         width: '18px',
                         height: '18px',
                         transform: item.status === 'Open' ? 'translateX(22px)' : 'translateX(3px)',
                       }}
                     />
                   </button>
                   <button
                     onClick={() => handleRemoveDate(dIdx)}
                     className="text-red-400 hover:text-red-500 hover:bg-red-50 p-1.5 rounded-lg transition-colors"
                     title="Remove Date"
                   >
                     <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                     </svg>
                   </button>
                </div>
              </div>

              {item.status === 'Open' && (
                <div className="space-y-4">
                  {(item.shifts || []).map((shift, sIdx) => (
                    <div key={sIdx} className="flex flex-col sm:flex-row items-start sm:items-center gap-3 sm:gap-2 relative bg-gray-50/50 sm:bg-transparent p-3 sm:p-0 rounded-xl sm:rounded-none">
                      <div className="w-full sm:flex-1 sm:min-w-0">
                        <label className="block text-[9px] font-bold uppercase tracking-[0.15em] text-slate-400 mb-1.5 truncate">
                          Opens at
                        </label>
                        <div className="w-full px-2 py-1.5 text-xs font-medium text-slate-700 bg-white border border-gray-200 rounded-xl focus-within:border-[#0d9488] transition-all cursor-pointer">
                          <CommonTimePicker
                            variant="v2"
                            value={shift.open}
                            onChange={(val) => handleShiftChange(dIdx, sIdx, 'open', val)}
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
                          Closes at
                        </label>
                        <div className="w-full px-2 py-1.5 text-xs font-medium text-slate-700 bg-white border border-gray-200 rounded-xl focus-within:border-[#0d9488] transition-all cursor-pointer">
                          <CommonTimePicker
                            variant="v2"
                            value={shift.close}
                            onChange={(val) => handleShiftChange(dIdx, sIdx, 'close', val)}
                            placeholder="Select Time"
                            theme="light"
                          />
                        </div>
                      </div>

                      <div className="absolute top-2 right-2 sm:static sm:pt-5 shrink-0">
                        <button
                          onClick={() => handleRemoveShift(dIdx, sIdx)}
                          className="text-red-400 hover:text-red-500 hover:bg-red-50 p-1.5 rounded-lg transition-colors"
                        >
                          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                             <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                          </svg>
                        </button>
                      </div>
                    </div>
                  ))}

                  <div className="flex items-center gap-2 pt-2">
                     <button
                        onClick={() => handleAddShift(dIdx)}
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
                                       onClick={() => handleAddShift(dIdx, template)}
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
                  </div>
                </div>
              )}
              
              <div className="mt-4">
                <TimelineBar shifts={item.shifts} status={item.status} compact={true} />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default SpecialHoursEditor;
