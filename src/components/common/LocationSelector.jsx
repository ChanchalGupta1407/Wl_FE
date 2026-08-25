import React, { useEffect, useState } from 'react';
import locationData from '../../data/locationData.json';

const LocationSelector = ({
  selectedCountry,
  selectedState,
  selectedCity,
  onCountryChange,
  onStateChange,
  onCityChange,
  className = '',
  disabled = false,
  showLabels = true,
  layout = 'vertical', // 'vertical' or 'horizontal'
  // Namespaces the generated input ids so the label/select association stays unique when more than
  // one LocationSelector is mounted on a page.
  idPrefix = 'location',
}) => {
  const [countries, setCountries] = useState([]);
  const [states, setStates] = useState([]);
  const [cities, setCities] = useState([]);

  useEffect(() => {
    setCountries(locationData.countries);
  }, []);

  useEffect(() => {
    if (selectedCountry) {
      const countryCode = countries.find((c) => c.name === selectedCountry)?.isoCode;
      if (countryCode) {
        setStates(locationData.states.filter((s) => s.countryCode === countryCode));
      } else {
        setStates([]);
      }
    } else {
      setStates([]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedCountry, countries]);

  useEffect(() => {
    if (selectedCountry && selectedState) {
      const countryCode = countries.find((c) => c.name === selectedCountry)?.isoCode;
      const stateCode = states.find((s) => s.name === selectedState)?.isoCode;
      if (countryCode && stateCode) {
        setCities(
          locationData.cities.filter(
            (c) => c.countryCode === countryCode && c.stateCode === stateCode,
          ),
        );
      } else {
        setCities([]);
      }
    } else {
      setCities([]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedCountry, selectedState, states]);

  // `grid grid-cols-1` rather than `flex flex-col` so a caller can pass e.g. `sm:grid-cols-3` and
  // have it win. `layout="horizontal"` is an unconditional flex-row and will crush three selects
  // side by side at phone widths — prefer a responsive grid class via `className`.
  const containerClass = layout === 'horizontal' ? 'flex flex-row gap-4' : 'grid grid-cols-1 gap-4';
  // Matches the Design DNA (teal focus ring, not the stock blue) and holds the 44px touch target.
  // `text-base` on phones also stops iOS WKWebView from zooming the page on focus.
  const selectBaseClass =
    'w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 min-h-[44px] text-base sm:text-sm text-slate-900 outline-none transition focus:border-[#0d9488] focus:ring-4 focus:ring-[#0d9488]/15 disabled:bg-slate-100 disabled:cursor-not-allowed';
  const labelClass = 'mb-2 block text-sm sm:text-base font-semibold text-slate-700';

  return (
    <div className={`${containerClass} ${className}`}>
      <div className="flex-1">
        {showLabels && (
          <label htmlFor={`${idPrefix}-country`} className={labelClass}>
            Country <span className="text-red-500">*</span>
          </label>
        )}
        <select
          id={`${idPrefix}-country`}
          aria-label={showLabels ? undefined : 'Country'}
          required
          aria-required="true"
          value={selectedCountry || ''}
          onChange={(e) => onCountryChange(e.target.value)}
          disabled={disabled}
          className={selectBaseClass}
        >
          <option value="">Select Country</option>
          {countries.map((c) => (
            <option key={c.isoCode} value={c.name}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      <div className="flex-1">
        {showLabels && (
          <label htmlFor={`${idPrefix}-state`} className={labelClass}>
            State <span className="text-red-500">*</span>
          </label>
        )}
        <select
          id={`${idPrefix}-state`}
          aria-label={showLabels ? undefined : 'State'}
          required
          aria-required="true"
          value={selectedState || ''}
          onChange={(e) => onStateChange(e.target.value)}
          disabled={!selectedCountry || disabled}
          className={selectBaseClass}
        >
          <option value="">Select State</option>
          {states.map((s) => (
            <option key={s.isoCode} value={s.name}>
              {s.name}
            </option>
          ))}
        </select>
      </div>

      <div className="flex-1">
        {showLabels && (
          <label htmlFor={`${idPrefix}-city`} className={labelClass}>
            City <span className="text-red-500">*</span>
          </label>
        )}
        <select
          id={`${idPrefix}-city`}
          aria-label={showLabels ? undefined : 'City'}
          required
          aria-required="true"
          value={selectedCity || ''}
          onChange={(e) => onCityChange(e.target.value)}
          disabled={!selectedState || disabled}
          className={selectBaseClass}
        >
          <option value="">Select City</option>
          {cities.map((c) => (
            <option key={c.name} value={c.name}>
              {c.name}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
};

export default LocationSelector;
