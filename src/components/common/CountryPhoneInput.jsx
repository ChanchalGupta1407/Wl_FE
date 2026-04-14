import React from 'react';
import PhoneInput from 'react-phone-input-2';
import 'react-phone-input-2/lib/style.css';
import PropTypes from 'prop-types';

/**
 * A premium, consistent phone input component with country selection.
 * Wraps react-phone-input-2 with project-specific styling.
 */
const CountryPhoneInput = ({
  value,
  onChange,
  label,
  error,
  required = false,
  disabled = false,
  className = '',
  name = 'phone',
  placeholder = 'Enter phone number',
}) => {
  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      {label && (
        <label className="text-sm font-bold text-gray-700 flex items-center gap-1">
          {label}
          {required && <span className="text-red-500">*</span>}
        </label>
      )}
      <div className="relative">
        <PhoneInput
          country={'in'}
          value={value}
          onChange={(val, country, e, formattedValue) => {
            // If onChange expects an event-like object or specific value
            onChange(val);
          }}
          disabled={disabled}
          placeholder={placeholder}
          inputProps={{
            name,
            required,
            id: name,
          }}
          containerClass="!w-full country-phone-container"
          inputClass={`!w-full !h-11 !pl-12 !pr-4 !py-2 !text-sm !border !rounded-md !transition-all !duration-200 focus:!ring-2 focus:!ring-primary/20 focus:!border-primary ${
            error ? '!border-red-500 !bg-red-50' : '!border-gray-200 !bg-white'
          }`}
          buttonClass={`!border !rounded-l-md !bg-white !transition-colors hover:!bg-gray-50 ${
            error ? '!border-red-500' : '!border-gray-200'
          }`}
          dropdownClass="!rounded-md !shadow-xl !border-gray-200 !mt-2 !max-h-60 !overflow-y-auto"
          searchClass="!mx-2 !my-1 !w-[calc(100%-1rem)] !rounded-md !border-gray-200"
          enableSearch={true}
          disableSearchIcon={false}
        />
      </div>
      {error && <p className="text-xs text-red-500 mt-1 animate-in fade-in slide-in-from-top-1">{error}</p>}
      
      <style>{`
        .country-phone-container .selected-flag {
          width: 42px !important;
          padding: 0 0 0 8px !important;
          border-radius: 6px 0 0 6px !important;
        }
        .country-phone-container .flag-dropdown {
          background-color: transparent !important;
          border: none !important;
        }
        .country-phone-container .flag-dropdown.open {
          z-index: 50 !important;
        }
        .country-phone-container .country-list {
          width: 300px !important;
          background-color: white !important;
        }
        .country-phone-container .country-list .country {
          padding: 10px 12px !important;
          font-size: 14px !important;
          transition: background-color 0.2s !important;
        }
        .country-phone-container .country-list .country:hover {
          background-color: #f3f4f6 !important;
        }
        .country-phone-container .country-list .country.highlight {
          background-color: #f0fdfa !important;
        }
        .country-phone-container .country-list .country-name {
          color: #374151 !important;
        }
        .country-phone-container .country-list .dial-code {
          color: #9ca3af !important;
        }
      `}</style>
    </div>
  );
};

CountryPhoneInput.propTypes = {
  value: PropTypes.string,
  onChange: PropTypes.func.isRequired,
  label: PropTypes.string,
  error: PropTypes.string,
  required: PropTypes.bool,
  disabled: PropTypes.bool,
  className: PropTypes.string,
  name: PropTypes.string,
  placeholder: PropTypes.string,
};

export default CountryPhoneInput;
