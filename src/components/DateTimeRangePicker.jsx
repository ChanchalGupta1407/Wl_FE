import React from 'react';
import { Input } from '../features/BookingOverview/ui/input';
import { Label } from '../features/BookingOverview/ui/label';
import Icon from './Icon/Icon';

const DateFromToPicker = ({
  dateLabel = 'Date',
  fromLabel = 'From',
  toLabel = 'To',

  dateValue,
  fromValue,
  toValue,

  onDateChange,
  onFromChange,
  onToChange,

  minDate,
  disabled = false,
  className = '',
}) => {
  return (
    <div className={`flex flex-wrap gap-3 items-end ${className}`}>
      {/* ✅ Date */}
      <div className="flex flex-col gap-1">
        <Label className="text-xs font-medium text-white">{dateLabel}</Label>

        <div className="flex items-center gap-2 bg-gray-200 rounded-lg px-3 h-10 shadow-md border border-white/70">
          <Icon name="Calendar" className="w-5 h-5 text-gray-700" />

          <Input
            type="date"
            value={dateValue}
            min={minDate}
            disabled={disabled}
            onChange={(e) => onDateChange?.(e.target.value)}
            className="border-none shadow-none p-0 h-auto focus-visible:ring-0 w-[140px] bg-gray-200"
          />
        </div>
      </div>

      {/* ✅ From */}
      <div className="flex flex-col gap-1">
        <Label className="text-xs font-medium text-white">{fromLabel}</Label>

        <div className="relative flex items-center gap-2 bg-gray-200 rounded-lg px-3 h-10 shadow-md border border-white/70">
          <Icon name="Clock" className="w-8 h-8 text-gray-700 shrink-0" />

          {!fromValue && (
            <span className="absolute left-11 top-1/2 -translate-y-1/2 text-gray-400 text-sm pointer-events-none">
              HH:MM
            </span>
          )}

          <Input
            type="time"
            step="60"
            value={fromValue}
            disabled={disabled}
            onChange={(e) => onFromChange?.(e.target.value)}
            className="border-none shadow-none p-0 h-auto focus-visible:ring-0 w-[110px] bg-gray-200 text-transparent focus:text-black"
          />
        </div>
      </div>

      {/* ✅ To */}
      <div className="flex flex-col gap-1">
        <Label className="text-xs font-medium text-white">{toLabel}</Label>

        <div className="relative flex items-center gap-2 bg-gray-200 rounded-lg px-3 h-10 shadow-md border border-white/70">
          <Icon name="Clock" className="w-8 h-8 text-gray-700 shrink-0" />

          {!toValue && (
            <span className="absolute left-11 top-1/2 -translate-y-1/2 text-gray-400 text-sm pointer-events-none">
              HH:MM
            </span>
          )}

          <Input
            type="time"
            step="60"
            value={toValue}
            disabled={disabled}
            onChange={(e) => onToChange?.(e.target.value)}
            className="border-none shadow-none p-0 h-auto focus-visible:ring-0 w-[110px] bg-gray-200 text-transparent focus:text-black"
          />
        </div>
      </div>
    </div>
  );
};

export default DateFromToPicker;
