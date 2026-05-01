import React from 'react';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import Icon from './Icon/Icon';

const BasicDatePicker = ({ date, setDate, placeholderText, minDate, maxDate, placeholder, value, onChange }) => {
  return (
    <div className="relative">
      <Icon
        name="CalenderIcon"
        className="absolute left-3 top-1/2 transform -translate-y-1/2 w-6 h-6 z-10 pointer-events-none"
      />
      <DatePicker
        selected={date || value || null}
        onChange={(val) => {
          if (setDate) setDate(val);
          if (onChange) onChange(val);
        }}
        className="h-9 pl-9 pr-3 w-full rounded-md bg-white border border-gray-100 shadow-sm text-sm focus:outline-none"
        placeholderText={placeholderText || placeholder || 'Select date'}
        minDate={minDate}
        maxDate={maxDate}
        onChangeRaw={(e) => e.preventDefault()}
      />
    </div>
  );
};

export default BasicDatePicker;