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
          enableSearch={true}
          disableSearchIcon={true}
        />
      </div>
      {error && <p className="text-xs text-red-500 mt-1 animate-in fade-in slide-in-from-top-1">{error}</p>}
      
      <style>{`
        .country-phone-container .selected-flag {
          width: 42px !important;
          padding: 0 0 0 8px !important;
          border-radius: 6px 0 0 6px !important;
          background-color: transparent !important;
          transition: background-color 0.2s !important;
        }
        .country-phone-container .selected-flag:hover, 
        .country-phone-container .selected-flag:focus {
          background-color: #f3f4f6 !important;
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
          border-radius: 8px !important;
          border: 1px solid #e5e7eb !important;
          box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1) !important;
          margin-top: 4px !important;
        }
        /* Custom Scrollbar for country list */
        .country-phone-container .country-list::-webkit-scrollbar {
          width: 6px;
        }
        .country-phone-container .country-list::-webkit-scrollbar-track {
          background: transparent;
        }
        .country-phone-container .country-list::-webkit-scrollbar-thumb {
          background: #d1d5db;
          border-radius: 10px;
        }
        .country-phone-container .country-list::-webkit-scrollbar-thumb:hover {
          background: #9ca3af;
        }
        /* Search Box Enhancements */
        .country-phone-container .country-list .search {
          padding: 10px 10px 6px 10px !important;
          background-color: white !important;
          z-index: 2 !important;
        }
        .country-phone-container .search-box {
          width: 100% !important;
          margin: 0 !important;
          padding: 8px 12px !important;
          border: 1px solid #d1d5db !important;
          border-radius: 6px !important;
          font-size: 14px !important;
          background-color: #f9fafb !important;
          transition: all 0.2s !important;
          box-sizing: border-box !important;
        }
        .country-phone-container .search-box:focus {
          border-color: #0d9488 !important;
          outline: none !important;
          box-shadow: 0 0 0 2px rgba(13, 148, 136, 0.2) !important;
        }
        .country-phone-container .search-emoji {
          display: none !important;
        }
        /* Country List Items */
        .country-phone-container .country-list .country {
          padding: 10px 12px !important;
          font-size: 14px !important;
          transition: background-color 0.2s !important;
          display: flex !important;
          align-items: center !important;
        }
        .country-phone-container .country-list .country:hover {
          background-color: #f3f4f6 !important;
        }
        .country-phone-container .country-list .country.highlight {
          background-color: #f0fdfa !important;
        }
        /* Text Enhancements - Enforce transparent background to fix red background artifacts */
        .country-phone-container .country-list .country-name {
          color: #374151 !important;
          background: transparent !important;
          margin-left: 8px !important;
          margin-right: auto !important;
        }
        .country-phone-container .country-list .dial-code {
          color: #6b7280 !important;
          background: transparent !important;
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
