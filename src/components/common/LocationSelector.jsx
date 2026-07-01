import React, { useEffect, useState } from 'react';
import { Country, State, City } from 'country-state-city';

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
}) => {
  const [countries, setCountries] = useState([]);
  const [states, setStates] = useState([]);
  const [cities, setCities] = useState([]);

  useEffect(() => {
    // We can default to India if nothing is selected, but usually it's handled by parent.
    // We fetch all countries.
    setCountries(Country.getAllCountries());
  }, []);

  useEffect(() => {
    if (selectedCountry) {
      const countryCode = countries.find((c) => c.name === selectedCountry)?.isoCode;
      if (countryCode) {
        setStates(State.getStatesOfCountry(countryCode));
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
        setCities(City.getCitiesOfState(countryCode, stateCode));
      } else {
        setCities([]);
      }
    } else {
      setCities([]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedCountry, selectedState, states]);

  const containerClass = layout === 'horizontal' ? 'flex flex-row gap-4' : 'flex flex-col gap-4';
  const selectBaseClass =
    'w-full mt-1 p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 text-sm sm:text-base bg-white disabled:bg-gray-100 disabled:cursor-not-allowed';
  const labelClass = 'block text-gray-600 text-sm sm:text-base font-medium';

  return (
    <div className={`${containerClass} ${className}`}>
      <div className="flex-1">
        {showLabels && (
          <label className={labelClass}>
            Country <span className="text-red-500">*</span>
          </label>
        )}
        <select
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
          <label className={labelClass}>
            State <span className="text-red-500">*</span>
          </label>
        )}
        <select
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
          <label className={labelClass}>
            City <span className="text-red-500">*</span>
          </label>
        )}
        <select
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
