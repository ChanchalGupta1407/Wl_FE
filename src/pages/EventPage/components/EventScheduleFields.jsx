import CommonDatePicker from '../../../components/CommonDatePicker';
import CommonTimePicker from '../../../components/CommonTimePicker';
import { labelClass } from './formTokens';

// Mirrors `inputClass` but as a focus-within wrapper, because the pickers render their own input.
const pickerWrapperClass =
  'w-full rounded-xl border border-slate-200 bg-white px-3 py-2 min-h-[44px] flex items-center outline-none transition focus-within:border-[#0d9488] focus-within:ring-4 focus-within:ring-[#0d9488]/15';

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
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <div>
        <span className={labelClass}>
          Event Date <span className="text-red-500">*</span>
        </span>
        <div className={pickerWrapperClass}>
          <CommonDatePicker value={date} minDate={minDate} theme="light" onChange={onDateChange} />
        </div>
      </div>

      <div>
        <span className={labelClass}>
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
        <span className={labelClass}>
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
