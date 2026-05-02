import CommonDatePicker from '../../../components/CommonDatePicker';
import CommonTimePicker from '../../../components/CommonTimePicker';

const pickerWrapperClass =
  'w-full rounded-2xl border border-slate-200 bg-white px-3 py-3 outline-none transition focus-within:border-[#0d9488] focus-within:ring-4 focus-within:ring-[#0d9488]/15';

const EventScheduleFields = ({
  date,
  startTime,
  endTime,
  minDate,
  disabledHours,
  disabledMinutes,
  onDateChange,
  onStartTimeChange,
  onEndTimeChange,
}) => (
  <div className="md:col-span-2">
    <div className="grid gap-4 md:grid-cols-3">
      <div>
        <span className="mb-2 block text-sm font-semibold text-slate-700">
          Event Date <span className="text-red-500">*</span>
        </span>
        <div className="w-full rounded-2xl border border-slate-200 bg-white px-2 py-1 outline-none transition focus-within:border-[#0d9488] focus-within:ring-4 focus-within:ring-[#0d9488]/15">
          <CommonDatePicker value={date} minDate={minDate} theme="light" onChange={onDateChange} />
        </div>
      </div>

      <div>
        <span className="mb-2 block text-sm font-semibold text-slate-700">
          Start Time <span className="text-red-500">*</span>
        </span>
        <div className={pickerWrapperClass}>
          <CommonTimePicker
            value={startTime}
            theme="light"
            placeholder="hh:mm"
            disabledHours={disabledHours}
            disabledMinutes={disabledMinutes}
            onChange={onStartTimeChange}
          />
        </div>
      </div>

      <div>
        <span className="mb-2 block text-sm font-semibold text-slate-700">
          End Time <span className="text-red-500">*</span>
        </span>
        <div className={pickerWrapperClass}>
          <CommonTimePicker
            value={endTime}
            theme="light"
            placeholder="hh:mm"
            disabledHours={disabledHours}
            disabledMinutes={disabledMinutes}
            onChange={onEndTimeChange}
          />
        </div>
      </div>
    </div>
  </div>
);

export default EventScheduleFields;
