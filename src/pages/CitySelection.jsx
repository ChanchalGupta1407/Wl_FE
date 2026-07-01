import React, { useState, useMemo } from 'react';
import { useDispatch } from 'react-redux';
import { setSelectedCity } from '../store/slices/workspaceFilterSlice';
import { useGetActiveServiceLocationsQuery } from '../store/services/masterDataApi';
import { City } from 'country-state-city';
import { FiSearch, FiMapPin } from 'react-icons/fi';

export default function CitySelection({ onClose }) {
  const dispatch = useDispatch();
  const [searchQuery, setSearchQuery] = useState('');

  const { data: activeLocationsData } = useGetActiveServiceLocationsQuery();
  const activeCities = useMemo(() => {
    if (!activeLocationsData?.data) return [];
    // Extract unique cities
    const cities = activeLocationsData.data.map(loc => loc.city);
    return [...new Set(cities)];
  }, [activeLocationsData]);

  const allIndianCities = useMemo(() => City.getCitiesOfCountry('IN'), []);

  const searchResults = useMemo(() => {
    if (!searchQuery.trim()) return [];
    return allIndianCities
      .filter((c) => c.name.toLowerCase().includes(searchQuery.toLowerCase()))
      .slice(0, 10);
  }, [searchQuery, allIndianCities]);

  const handleSelectCity = (cityName) => {
    dispatch(setSelectedCity(cityName));
    if (onClose) onClose();
  };

  return (
    <div className="fixed inset-0 z-[9999] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl p-8 max-w-4xl w-full space-y-8 shadow-2xl animate-in fade-in zoom-in duration-300 relative">
        {onClose && (
          <button onClick={onClose} className="absolute top-6 right-6 text-gray-500 hover:text-gray-800">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        )}
        
        <div className="text-center space-y-4">
          <h1 className="text-3xl md:text-4xl font-extrabold text-gray-900 tracking-tight">
            Where would you like to work?
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Select your city to discover flexible office spaces and premium coworking environments tailored for you.
          </p>
        </div>

        {/* Search Bar */}
        <div className="relative max-w-xl mx-auto">
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
            <FiSearch className="h-5 w-5 text-gray-400" />
          </div>
          <input
            type="text"
            className="block w-full pl-12 pr-4 py-4 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#0d9488] focus:border-[#0d9488] transition-all text-lg shadow-sm"
            placeholder="Search for any city in India..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          {searchResults.length > 0 && (
            <div className="absolute z-10 w-full mt-2 bg-white rounded-xl shadow-lg border border-gray-100 max-h-60 overflow-y-auto">
              {searchResults.map((city) => (
                <button
                  key={`${city.name}-${city.stateCode}`}
                  onClick={() => handleSelectCity(city.name)}
                  className="w-full text-left px-6 py-3 hover:bg-gray-50 flex items-center space-x-3 transition-colors border-b border-gray-50 last:border-0"
                >
                  <FiMapPin className="h-4 w-4 text-gray-400" />
                  <span className="text-gray-700 font-medium">{city.name}</span>
                  <span className="text-gray-400 text-sm">{city.stateCode}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Active Cities */}
        {!searchQuery && activeCities.length > 0 && (
          <div className="pt-4 max-w-2xl mx-auto">
            <p className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-4 text-center">
              Available WorkLeisure Cities
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              {activeCities.map((city) => (
                <button
                  key={city}
                  onClick={() => handleSelectCity(city)}
                  className="px-6 py-3 rounded-full bg-teal-50 text-teal-800 font-semibold hover:bg-[#0d9488] hover:text-white transition-all shadow-sm border border-teal-100"
                >
                  {city}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
