import React, { useState, useMemo } from 'react';
import { useDispatch } from 'react-redux';
import { setSelectedCity } from '../store/slices/workspaceFilterSlice';
import { useGetActiveServiceLocationsQuery } from '../store/services/masterDataApi';
import { City } from 'country-state-city';
import { FiSearch, FiMapPin } from 'react-icons/fi';
import { BiTargetLock } from 'react-icons/bi';
import toastService from '../utils/toastService';

// Custom highly-detailed line-art icons for specific cities
const CityIcons = {
  Jaipur: () => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="w-14 h-14 mb-3 text-gray-700 mx-auto transition-transform group-hover:scale-110 group-hover:text-[#0d9488]">
      {/* Ground */}
      <path d="M10 90h80" />
      {/* Main building outline (stepped) */}
      <path d="M20 90V65h8V45h8V25h6V10h16v15h6v20h8v20h8v25" />
      {/* Base Tier Windows */}
      <rect x="25" y="70" width="8" height="15" rx="4" />
      <rect x="39" y="70" width="8" height="15" rx="4" />
      <rect x="53" y="70" width="8" height="15" rx="4" />
      <rect x="67" y="70" width="8" height="15" rx="4" />
      {/* Tier 2 Windows */}
      <rect x="32" y="50" width="6" height="10" rx="3" />
      <rect x="42" y="50" width="6" height="10" rx="3" />
      <rect x="52" y="50" width="6" height="10" rx="3" />
      <rect x="62" y="50" width="6" height="10" rx="3" />
      {/* Tier 3 Windows */}
      <rect x="39" y="30" width="4" height="10" rx="2" />
      <rect x="48" y="30" width="4" height="10" rx="2" />
      <rect x="57" y="30" width="4" height="10" rx="2" />
      {/* Top Tier Window & Main Dome */}
      <rect x="47" y="14" width="6" height="8" rx="3" />
      <path d="M42 10 c0-6 16-6 16 0" />
      <path d="M50 5v2" />
      {/* Side Domes and Finials */}
      <path d="M36 25 c0-4 6-4 6 0" />
      <path d="M39 21v2" />
      <path d="M58 25 c0-4 6-4 6 0" />
      <path d="M61 21v2" />
      <path d="M28 45 c0-4 6-4 6 0" />
      <path d="M31 41v2" />
      <path d="M66 45 c0-4 6-4 6 0" />
      <path d="M69 41v2" />
      {/* Horizontal decorative lines */}
      <path d="M20 65h60 M28 45h44 M36 25h28 M42 10h16" />
    </svg>
  ),
  Ahmedabad: () => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="w-14 h-14 mb-3 text-gray-700 mx-auto transition-transform group-hover:scale-110 group-hover:text-[#0d9488]">
      {/* Outer Arch frame */}
      <path d="M15 90V45 A35 35 0 0 1 85 45v45" />
      <path d="M25 90V45 A25 25 0 0 1 75 45v45" />
      <path d="M15 90h70" />
      <path d="M5 90h90" />
      
      {/* Tree trunk */}
      <path d="M47 90 c-2-15-5-25-10-35" />
      <path d="M53 90 c2-15 5-25 10-35" />
      
      {/* Inner Branches (Sidi Saiyyed Tree of Life) */}
      <path d="M42 65 c-8-5-15 0-15 10 c0 5 5 5 5 0" />
      <path d="M37 55 c-10-10-15 0-10 10" />
      <path d="M44 50 c-5-15-20-10-20-5 c0 5 5 5 10-5" />
      <path d="M47 40 c-10-15-25-5-20 5" />
      <path d="M50 35 c-5-10-15-15-20-5" />
      <path d="M58 65 c8-5 15 0 15 10 c0 5-5 5-5 0" />
      <path d="M63 55 c10-10 15 0 10 10" />
      <path d="M56 50 c5-15 20-10 20-5 c0 5-5 5-10-5" />
      <path d="M53 40 c10-15 25-5 20 5" />
      <path d="M50 35 c5-10 15-15 20-5" />
      
      {/* Decorative Leaves/Flowers */}
      <circle cx="35" cy="40" r="1.5" />
      <circle cx="28" cy="50" r="1.5" />
      <circle cx="35" cy="60" r="1.5" />
      <circle cx="45" cy="30" r="1.5" />
      <circle cx="55" cy="30" r="1.5" />
      <circle cx="65" cy="40" r="1.5" />
      <circle cx="72" cy="50" r="1.5" />
      <circle cx="65" cy="60" r="1.5" />
    </svg>
  ),
  Kota: () => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="w-14 h-14 mb-3 text-gray-700 mx-auto transition-transform group-hover:scale-110 group-hover:text-[#0d9488]">
      {/* Water Reflection */}
      <path d="M10 85h80 M20 92h60 M30 99h40" />
      {/* Main Platform */}
      <path d="M15 80h70v3H15z" />
      {/* Base Stairs */}
      <path d="M40 80v-5h20v5" />
      
      {/* Main Central Building (Jagmandir) */}
      <path d="M35 75v-35" />
      <path d="M65 75v-35" />
      <path d="M35 40 c0-20 30-20 30 0" />
      <path d="M50 24v-8" />
      <path d="M30 40h40" />
      <rect x="44" y="55" width="12" height="20" rx="6" />
      
      {/* Left Pavilion */}
      <path d="M15 75v-20" />
      <path d="M25 75v-20" />
      <path d="M15 55 c0-12 10-12 10 0" />
      <path d="M20 45v-5" />
      <path d="M12 55h16" />
      <rect x="17" y="62" width="6" height="13" rx="3" />
      
      {/* Right Pavilion */}
      <path d="M75 75v-20" />
      <path d="M85 75v-20" />
      <path d="M75 55 c0-12 10-12 10 0" />
      <path d="M80 45v-5" />
      <path d="M72 55h16" />
      <rect x="77" y="62" width="6" height="13" rx="3" />
      
      {/* Details inside main building */}
      <rect x="37" y="60" width="5" height="10" rx="2.5" />
      <rect x="58" y="60" width="5" height="10" rx="2.5" />
      <path d="M35 50h30" />
      {/* Flags */}
      <path d="M20 40 l6-4v6z" />
      <path d="M80 40 l6-4v6z" />
      <path d="M50 16 l10-5v10z" />
    </svg>
  ),
  Default: () => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="w-14 h-14 mb-3 text-gray-700 mx-auto transition-transform group-hover:scale-110 group-hover:text-[#0d9488]">
      <path d="M10 90h80" />
      <path d="M20 90V20a10 10 0 0 1 10-10h40a10 10 0 0 1 10 10v70" />
      <path d="M40 30h20 M40 50h20 M40 70h20" />
    </svg>
  )
};

const POPULAR_CITIES = [
  'Jaipur',
  'Ahmedabad',
  'Kota'
];

export default function CitySelection({ onClose }) {
  const dispatch = useDispatch();
  const [searchQuery, setSearchQuery] = useState('');
  const [isLocating, setIsLocating] = useState(false);

  const { data: activeLocationsData } = useGetActiveServiceLocationsQuery();
  const activeCities = useMemo(() => {
    if (!activeLocationsData?.data) return [];
    const cities = activeLocationsData.data.map((loc) => loc.city);
    return [...new Set(cities)];
  }, [activeLocationsData]);

  const allIndianCities = useMemo(() => City.getCitiesOfCountry('IN'), []);

  const searchResults = useMemo(() => {
    if (!searchQuery.trim()) return [];
    return allIndianCities
      .filter((c) => c.name.toLowerCase().includes(searchQuery.toLowerCase()))
      .slice(0, 15);
  }, [searchQuery, allIndianCities]);

  const handleSelectCity = (cityName) => {
    dispatch(setSelectedCity(cityName));
    if (onClose) onClose();
  };

  const handleUseCurrentLocation = () => {
    if (!navigator.geolocation) {
      toastService.error('Geolocation is not supported by your browser');
      return;
    }

    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const { latitude, longitude } = position.coords;
          const response = await fetch(
            `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${latitude}&longitude=${longitude}&localityLanguage=en`,
          );
          const data = await response.json();
          const city = data.city || data.locality;

          if (city) {
            handleSelectCity(city);
          } else {
            toastService.error('Could not determine your city from location.');
          }
        } catch {
          toastService.error('Failed to get location details.');
        } finally {
          setIsLocating(false);
        }
      },
      (_error) => {
        setIsLocating(false);
        toastService.error(
          'Unable to retrieve your location. Please check your browser permissions.',
        );
      },
    );
  };

  return (
    <div className="fixed inset-0 z-[9999] bg-black/60 backdrop-blur-sm flex flex-col items-center pt-24 px-4 overflow-y-auto">
      <div className="bg-white rounded-t-lg md:rounded-lg p-0 w-full max-w-5xl shadow-2xl animate-in fade-in zoom-in-95 duration-200 relative mb-24">
        {onClose && (
          <button
            onClick={onClose}
            className="absolute top-4 right-4 text-gray-400 hover:text-gray-700 z-10"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-6 w-6"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        )}

        {/* Search Header Area */}
        <div className="px-8 pt-8 pb-4 border-b border-gray-100">
          <div className="relative mb-4">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <FiSearch className="h-5 w-5 text-gray-400" />
            </div>
            <input
              type="text"
              className="block w-full pl-12 pr-4 py-3 rounded-md border border-gray-200 focus:ring-1 focus:ring-[#0d9488] focus:border-[#0d9488] transition-all text-base shadow-sm"
              placeholder="Search for your city"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <button
            onClick={handleUseCurrentLocation}
            disabled={isLocating}
            className="flex items-center space-x-2 text-[#e3425f] hover:text-[#c43650] font-medium transition-colors text-sm w-full text-left"
          >
            {/* Using a react-icon target/crosshair for 'Detect my location' */}
            <span className="flex items-center justify-center">
              {isLocating ? (
                <div className="animate-spin h-4 w-4 border-2 border-[#e3425f] border-t-transparent rounded-full mr-2" />
              ) : (
                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
              )}
            </span>
            <span>{isLocating ? 'Detecting location...' : 'Detect my location'}</span>
          </button>
        </div>

        {/* Dynamic Search Results */}
        {searchQuery.trim().length > 0 ? (
          <div className="p-8 max-h-[60vh] overflow-y-auto">
            <h3 className="text-center text-gray-500 font-medium mb-6">Search Results</h3>
            {searchResults.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                {searchResults.map((city) => (
                  <button
                    key={`${city.name}-${city.stateCode}`}
                    onClick={() => handleSelectCity(city.name)}
                    className="text-left px-4 py-2 hover:bg-gray-50 rounded-md transition-colors border border-transparent hover:border-gray-200"
                  >
                    <div className="text-gray-800 font-medium text-sm truncate">{city.name}</div>
                    <div className="text-gray-400 text-xs truncate">{city.stateCode}</div>
                  </button>
                ))}
              </div>
            ) : (
              <div className="text-center text-gray-500 py-8">
                No cities found matching "{searchQuery}"
              </div>
            )}
          </div>
        ) : (
          /* Popular Cities Section */
          <div className="p-8">
            <h3 className="text-center text-gray-800 font-medium mb-8">Popular Cities</h3>
            
            <div className="flex justify-center gap-x-12 sm:gap-x-16 mb-10">
              {POPULAR_CITIES.map((city) => {
                const Icon = CityIcons[city] || CityIcons.Default;
                return (
                  <button
                    key={city}
                    onClick={() => handleSelectCity(city)}
                    className="flex flex-col items-center justify-center group"
                  >
                    <Icon />
                    <span className="text-sm text-gray-700 group-hover:text-[#0d9488] font-semibold text-center mt-1">
                      {city}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Other Cities / Active Locations (optional bottom strip like BMS) */}
            {activeCities.length > 0 && (
              <div className="mt-8 pt-6 border-t border-gray-100">
                <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-3 text-sm">
                  {activeCities.slice(0, 20).map((city) => (
                    <button
                      key={city}
                      onClick={() => handleSelectCity(city)}
                      className="text-gray-600 hover:text-[#0d9488] transition-colors"
                    >
                      {city}
                    </button>
                  ))}
                  {activeCities.length > 20 && (
                    <span className="text-gray-400">and more...</span>
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
