import React, { useCallback, useEffect, useState, useRef } from 'react';
import { clearAllFilters, setSelectedCity } from '../store/slices/workspaceFilterSlice';
import { useDispatch, useSelector } from 'react-redux';
import { useGetAllEntityDataMutation } from '../store/services/bookingApi';
import { useGetActiveServiceLocationsQuery } from '../store/services/masterDataApi';
import { Link, useNavigate } from 'react-router-dom';
import Icon from './Icon/Icon';
import WorkspaceHeroSlider from './WorkspaceHeroSlider';
import toastService from '../utils/toastService';
import { debounce } from '../utils/helperFunctions';
import NEARBY_CONFIG from '../config/nearbyConfig';

const S3_BASE = import.meta.env.VITE_S3_ASSETS_URL || '';

const SPACE_TYPES = ['All Spaces', 'Cafe', 'Meeting Room', 'Coworking', 'Hotel', 'Bar'];

const STATS = [
  { value: '500+', label: 'Premium Venues' },
  { value: '3', label: 'Cities' },
  { value: '10K+', label: 'Bookings' },
  { value: '4.8★', label: 'Avg Rating' },
];

const QUICK_ACTIONS = [
  {
    to: '/workspace',
    iconName: 'Coffee',
    label: 'Book a Cafe',
    desc: 'Quiet corners with premium coffee',
  },
  {
    to: '/events/create',
    iconName: 'LiveMusic',
    label: 'Host an Event',
    desc: 'Perfect venues for meetups',
  },
  {
    to: '/working-professional/subscription-plans',
    iconName: '247Access',
    label: 'Memberships',
    desc: 'Day passes & rolling plans',
  },
  {
    to: '/organisation',
    iconName: 'MeetingRoom',
    label: 'Corporate Plans',
    desc: 'WorkLeisure for your team',
  },
];

export default function Hero({ title, description }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [spaceType, setSpaceType] = useState('All Spaces');
  const [userLocation, setUserLocation] = useState(null);
  const [cityDropdownOpen, setCityDropdownOpen] = useState(false);
  const [typeDropdownOpen, setTypeDropdownOpen] = useState(false);

  const cityDropdownRef = useRef(null);
  const typeDropdownRef = useRef(null);
  const navigate = useNavigate();

  const dispatch = useDispatch();
  const filters = useSelector((state) => state.workspaceFilter);
  const selectedCity = useSelector((store) => store?.workspaceFilter?.selectedCity || 'Jaipur');

  const [getAllEntities, { data: heroEntitiesData }] = useGetAllEntityDataMutation();
  const [heroWorkspacesBuffer, setHeroWorkspacesBuffer] = useState(undefined);

  const { data: locationsData } = useGetActiveServiceLocationsQuery();
  const dynamicCities = locationsData?.locations?.filter(loc => loc.isActive)?.map(loc => loc.city) || ['Jaipur', 'Ahmedabad', 'Kota'];

  useEffect(() => {
    if (heroEntitiesData) {
      setHeroWorkspacesBuffer(heroEntitiesData);
    }
  }, [heroEntitiesData]);

  // Close dropdowns on outside click
  useEffect(() => {
    const handler = (e) => {
      if (cityDropdownRef.current && !cityDropdownRef.current.contains(e.target)) {
        setCityDropdownOpen(false);
      }
      if (typeDropdownRef.current && !typeDropdownRef.current.contains(e.target)) {
        setTypeDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  useEffect(() => {
    if (!filters.nearby) {
      setUserLocation(null);
      return;
    }
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation({ lat: position.coords.latitude, lng: position.coords.longitude });
        },
        () => {
          toastService.error('Unable to get your location. Please enable location services.');
        }
      );
    } else {
      toastService.error('Geolocation is not supported by this browser.');
    }
  }, [filters.nearby]);

  const sliderWorkspaces = Array.isArray(heroWorkspacesBuffer?.data) ? heroWorkspacesBuffer.data : [];

  const isPartialTime =
    (filters.selectedFrom && !filters.selectedTo) || (!filters.selectedFrom && filters.selectedTo);

  const isInitialLoad = useRef(true);

  const fetchHeroWorkspaces = useCallback(
    async (query, currentFilters, currentUserLocation) => {
      try {
        const requestBody = {
          page: 1,
          limit: 10,
          search: query,
          spaceType: currentFilters.spaceType,
          openNow: currentFilters.openNow,
          amenities: currentFilters.amenities?.join(',') || '',
          priceRange: currentFilters.priceRange,
          nearby: currentFilters.nearby,
          city: currentFilters.selectedCity,
        };
        if (currentFilters.nearby && currentUserLocation) {
          requestBody.lat = currentUserLocation.lat;
          requestBody.lng = currentUserLocation.lng;
        }
        if (currentFilters.nearby) {
          requestBody.maxDistance = NEARBY_CONFIG.DEFAULT_RADIUS_KM;
        }
        if (currentFilters.selectedDate && currentFilters.selectedFrom && currentFilters.selectedTo) {
          requestBody.selectedDate = currentFilters.selectedDate;
          requestBody.selectedFrom = currentFilters.selectedFrom;
          requestBody.selectedTo = currentFilters.selectedTo;
        }
        await getAllEntities(requestBody).unwrap();
      } catch (err) {
        toastService.error('Error fetching hero workspaces:', err);
      }
    },
    [getAllEntities]
  );

  const debouncedFetch = React.useMemo(
    () =>
      debounce((query, currentFilters, currentUserLocation) => {
        fetchHeroWorkspaces(query, currentFilters, currentUserLocation);
      }, 800),
    [fetchHeroWorkspaces]
  );

  useEffect(() => {
    if (isPartialTime) return;
    if (filters.nearby && !userLocation) return;
    if (isInitialLoad.current) {
      isInitialLoad.current = false;
      fetchHeroWorkspaces(searchTerm, filters, userLocation);
    } else {
      debouncedFetch(searchTerm, filters, userLocation);
    }
  }, [searchTerm, filters, userLocation, fetchHeroWorkspaces, debouncedFetch, isPartialTime]);

  useEffect(() => {
    dispatch(clearAllFilters());
  }, [dispatch]);

  const handleCitySelect = (cityName) => {
    dispatch(setSelectedCity(cityName));
    setCityDropdownOpen(false);
  };

  const handleFindWorkspaces = () => {
    navigate('/workspace');
  };

  return (
    <section className="relative min-h-screen flex flex-col justify-center pt-[86px] md:pt-20">
      {/* === BACKGROUND === */}
      {/* Background layers — wrapped in overflow-hidden so glow orbs don't cause scrollbar */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute inset-0 bg-[linear-gradient(135deg,#0f2a24_0%,#134e4a_40%,#1f3f2d_100%)]" />
        {/* Mesh overlay pattern */}
        <div
          className="absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage: `radial-gradient(circle at 1px 1px, white 1px, transparent 0)`,
            backgroundSize: '40px 40px',
          }}
        />
        {/* Workspace photo overlay — higher opacity so texture is visible */}
        <img
          src={`${S3_BASE}/Slider1.webp`}
          alt="WorkLeisure Premium Workspace"
          className="absolute inset-0 w-full h-full object-cover opacity-25"
          loading="eager"
          fetchpriority="high"
          decoding="sync"
        />
        {/* Glow orbs */}
        <div className="absolute top-1/3 -left-32 w-[600px] h-[600px] rounded-full bg-teal-500/20 blur-[120px] pointer-events-none" />
        <div className="absolute bottom-0 right-0 w-[500px] h-[500px] rounded-full bg-teal-400/10 blur-[100px] pointer-events-none" />
      </div>

      {/* === CONTENT === */}
      <div className="relative z-10 mx-auto max-w-7xl px-4 md:px-8 lg:px-12 w-full py-12 md:py-20">

        {/* ─── Badge ─── */}
        <div className="flex justify-center mb-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="inline-flex items-center gap-2.5 px-4 py-2 rounded-full border border-teal-400/30 bg-teal-400/10 backdrop-blur-sm text-teal-300 text-sm font-semibold tracking-wide">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-teal-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-teal-400" />
            </span>
            NOW LIVE IN {dynamicCities.length} CITIES&nbsp;·&nbsp;{dynamicCities.join('\u00A0·\u00A0')}
          </div>
        </div>

        {/* ─── Headline ─── */}
        <div className="text-center mb-10 animate-in fade-in slide-in-from-bottom-6 duration-700 delay-100">
          <h1 className="text-white font-extrabold leading-[1.05] text-4xl md:text-6xl lg:text-7xl tracking-tight mb-5">
            {title ? (
              title
            ) : (
              <>
                Flexible Workspaces,
                <br />
                <span className="text-transparent bg-clip-text bg-[linear-gradient(to_right,#4ade80,#2dd4bf,#38bdf8)]">
                  Wherever You Are.
                </span>
              </>
            )}
          </h1>
          <p className="text-teal-100/80 text-lg md:text-xl max-w-2xl mx-auto leading-relaxed">
            {description
              ? description
              : 'Discover premium cafes, lounges & hotels turned into productive workspaces — book by the hour, day, week, or month.'}
          </p>
        </div>

        {/* ─── City Search Pill ─── */}
        <div className="flex justify-center mb-12 animate-in fade-in slide-in-from-bottom-8 duration-700 delay-200 relative z-50">
          <div className="w-full max-w-3xl bg-white/10 backdrop-blur-2xl border border-white/20 rounded-2xl p-2 shadow-[0_24px_80px_rgba(0,0,0,0.4)] flex flex-col sm:flex-row gap-2">

            {/* City Selector */}
            <div className="relative flex-1 min-w-0" ref={cityDropdownRef}>
              <button
                id="hero-city-selector"
                onClick={() => { setCityDropdownOpen(!cityDropdownOpen); setTypeDropdownOpen(false); }}
                className="w-full h-14 px-4 flex items-center gap-3 rounded-xl bg-white/10 hover:bg-white/15 border border-white/10 transition-all duration-200 text-left group"
              >
                <svg className="w-4 h-4 text-teal-300 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                <div className="flex-1 min-w-0">
                  <div className="text-[10px] font-semibold uppercase tracking-[0.15em] text-teal-300/70">City</div>
                  <div className="text-white font-semibold text-sm truncate">{selectedCity}</div>
                </div>
                <svg className={`w-4 h-4 text-teal-300/60 shrink-0 transition-transform duration-200 ${cityDropdownOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>
              {cityDropdownOpen && (
                <div className="absolute top-full left-0 mt-2 w-full bg-[#0f2a24]/95 backdrop-blur-xl border border-white/15 rounded-2xl shadow-[0_24px_80px_rgba(0,0,0,0.6)] z-50 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200">
                  <div className="py-2">
                    {dynamicCities.map((city) => (
                      <button
                        key={city}
                        onClick={() => handleCitySelect(city)}
                        className={`w-full px-4 py-3 flex items-center gap-3 hover:bg-white/10 transition-colors text-left group ${selectedCity === city ? 'bg-white/5 text-teal-300' : 'text-white'}`}
                      >
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors ${selectedCity === city ? 'bg-teal-500/20 text-teal-300' : 'bg-white/5 text-white/50 group-hover:bg-white/10 group-hover:text-white/80'}`}>
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                          </svg>
                        </div>
                        <span className="font-medium">{city}</span>
                        {selectedCity === city && (
                          <svg className="w-4 h-4 text-teal-400 ml-auto" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                          </svg>
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Divider */}
            <div className="hidden sm:block w-px bg-white/15 self-stretch my-2" />

            {/* Space Type Selector */}
            <div className="relative flex-1 min-w-0" ref={typeDropdownRef}>
              <button
                id="hero-space-type-selector"
                onClick={() => { setTypeDropdownOpen(!typeDropdownOpen); setCityDropdownOpen(false); }}
                className="w-full h-14 px-4 flex items-center gap-3 rounded-xl bg-white/10 hover:bg-white/15 border border-white/10 transition-all duration-200 text-left"
              >
                <svg className="w-4 h-4 text-teal-300 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-2 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                </svg>
                <div className="flex-1 min-w-0">
                  <div className="text-[10px] font-semibold uppercase tracking-[0.15em] text-teal-300/70">Space Type</div>
                  <div className="text-white font-semibold text-sm truncate">{spaceType}</div>
                </div>
                <svg className={`w-4 h-4 text-teal-300/60 shrink-0 transition-transform duration-200 ${typeDropdownOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>
              {typeDropdownOpen && (
                <div className="absolute top-full left-0 mt-2 w-full bg-[#0f2a24]/95 backdrop-blur-xl border border-white/15 rounded-2xl shadow-[0_24px_80px_rgba(0,0,0,0.6)] z-50 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200">
                  <div className="py-2">
                    {SPACE_TYPES.map((type) => (
                      <button
                        key={type}
                        onClick={() => { setSpaceType(type); setTypeDropdownOpen(false); }}
                        className={`w-full px-4 py-3 flex items-center gap-3 hover:bg-white/10 transition-colors text-left ${spaceType === type ? 'bg-white/5 text-teal-300' : 'text-white'}`}
                      >
                        <span className="font-medium">{type}</span>
                        {spaceType === type && (
                          <svg className="w-4 h-4 text-teal-400 ml-auto" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                          </svg>
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Divider */}
            <div className="hidden sm:block w-px bg-white/15 self-stretch my-2" />

            {/* Search Input */}
            <div className="relative flex-1 min-w-0">
              <div className="h-14 px-4 flex items-center gap-3 rounded-xl bg-white/10 border border-white/10">
                <svg className="w-4 h-4 text-teal-300 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                <div className="flex-1 min-w-0">
                  <div className="text-[10px] font-semibold uppercase tracking-[0.15em] text-teal-300/70">Search</div>
                  <input
                    id="hero-search-input"
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Cafe, coworking..."
                    className="w-full bg-transparent text-white font-semibold text-sm placeholder:text-white/30 focus:outline-none"
                  />
                </div>
              </div>
            </div>

            {/* CTA Button */}
            <button
              id="hero-find-workspaces-btn"
              onClick={handleFindWorkspaces}
              className="h-14 px-7 rounded-xl bg-[linear-gradient(135deg,#20b08e,#0d9488)] hover:bg-[linear-gradient(135deg,#24c9a0,#13c2b3)] text-white font-bold text-sm whitespace-nowrap shadow-[0_4px_24px_rgba(13,148,136,0.5)] hover:shadow-[0_6px_32px_rgba(13,148,136,0.7)] transition-all duration-300 hover:-translate-y-0.5 flex items-center gap-2"
            >
              Find Workspaces
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </div>
        </div>

        {/* ─── Stats Row ─── */}
        <div className="flex justify-center mb-14 animate-in fade-in duration-700 delay-300">
          <div className="flex flex-wrap justify-center gap-x-8 gap-y-4">
            {STATS.map((stat, i) => (
              <div key={i} className="flex items-center gap-2.5 text-center">
                <span className="text-2xl font-extrabold text-white">{stat.value}</span>
                <span className="text-teal-300/70 text-sm font-medium">{stat.label}</span>
                {i < STATS.length - 1 && <div className="hidden sm:block w-px h-5 bg-white/15 ml-3" />}
              </div>
            ))}
          </div>
        </div>

        {/* ─── Popular Near You Slider ─── */}
        <div className="animate-in fade-in duration-1000 delay-400 mb-16">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-xl font-bold text-white">
              Popular in{' '}
              <span className="text-transparent bg-clip-text bg-[linear-gradient(to_right,#4ade80,#2dd4bf)]">
                {selectedCity}
              </span>
            </h2>
            <Link
              to="/workspace"
              className="text-teal-300 hover:text-teal-200 font-medium text-sm flex items-center gap-1 group transition-colors"
            >
              View all{' '}
              <span className="group-hover:translate-x-1 transition-transform inline-block">→</span>
            </Link>
          </div>
          <WorkspaceHeroSlider
            workspaces={sliderWorkspaces}
            selectedDate={filters.selectedDate}
            selectedFrom={filters.selectedFrom}
            selectedTo={filters.selectedTo}
            filters={filters}
            loading={heroWorkspacesBuffer === undefined}
          />
        </div>

        {/* ─── Quick Action Dock ─── */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-5 animate-in fade-in slide-in-from-bottom-10 duration-700 delay-500 relative z-20">
          {QUICK_ACTIONS.map((action) => (
            <Link
              key={action.label}
              to={action.to}
              className="group relative flex flex-col items-start bg-white hover:bg-gray-50 rounded-2xl p-6 border border-gray-100 shadow-[0_8px_30px_rgba(0,0,0,0.12)] hover:shadow-[0_20px_40px_rgba(0,0,0,0.2)] hover:border-teal-500/30 transition-all duration-500 hover:-translate-y-2 overflow-hidden"
            >
              
              <div className="flex items-start justify-between w-full mb-6">
                <div className="w-14 h-14 rounded-2xl flex items-center justify-center bg-teal-50 border border-teal-100 group-hover:bg-teal-600 transition-colors duration-500 shadow-sm">
                  <Icon name={action.iconName} className="w-7 h-7 text-teal-600 group-hover:text-white transition-colors" />
                </div>
                {/* Arrow icon that fades in */}
                <div className="w-8 h-8 rounded-full flex items-center justify-end text-teal-600/0 group-hover:text-teal-600 transition-all duration-300 transform -translate-x-2 group-hover:translate-x-0">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                  </svg>
                </div>
              </div>

              <h3 className="text-gray-900 font-bold text-lg mb-1.5 transition-colors group-hover:text-teal-700">
                {action.label}
              </h3>
              <p className="text-gray-500 text-sm font-medium leading-relaxed">
                {action.desc}
              </p>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
