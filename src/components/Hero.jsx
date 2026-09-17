import React, { useCallback, useEffect, useState, useRef } from 'react';
import { clearAllFilters, setSelectedCity, setSpaceType as setReduxSpaceType } from '../store/slices/workspaceFilterSlice';
import { useDispatch, useSelector } from 'react-redux';
import { useGetAllEntityDataMutation, useGetWorkspaceCategoriesQuery } from '../store/services/bookingApi';
import { useGetActiveServiceLocationsQuery, useGetSpaceTypesQuery } from '../store/services/masterDataApi';
import { Link, useNavigate } from 'react-router-dom';
import { HashLink } from 'react-router-hash-link';
import WorkspaceHeroSlider from './WorkspaceHeroSlider';
import CoffeeIcon from '@deotech-solutions/icon-library/src/icons/Coffee.js';
import LiveMusicIcon from '@deotech-solutions/icon-library/src/icons/LiveMusic.js';
import Access247Icon from '@deotech-solutions/icon-library/src/icons/247Access.js';
import MeetingRoomIcon from '@deotech-solutions/icon-library/src/icons/MeetingRoom.js';
import toastService from '../utils/toastService';
import { debounce } from '../utils/helperFunctions';
import NEARBY_CONFIG from '../config/nearbyConfig';

const S3_BASE = import.meta.env.VITE_S3_ASSETS_URL || '';

const SPACE_TYPES = ['All Spaces', 'Cafe', 'Meeting Room', 'Coworking', 'Hotel', 'Bar'];

const STATS = [
  { value: '200+', label: 'Early Customers' },
  { value: '15–20', label: 'Partner Venues' },
  { value: '50+', label: 'Bookings Completed' },
  { value: '150+', label: 'Founder Community Members' },
];

const QUICK_ACTIONS = [
  {
    to: '/workspace',
    iconSrc: CoffeeIcon,
    label: 'Book a Cafe',
    desc: 'Find quiet corners with premium coffee & fast Wi-Fi',
    color: 'from-[#0d9488] to-[#0b7e74]',
    glow: 'rgba(13,148,136,0.5)',
  },
  {
    to: '/events',
    iconSrc: LiveMusicIcon,
    label: 'Host an Event',
    desc: 'Curated venues for meetups, workshops & networking',
    color: 'from-[#107a70] to-[#0a6b62]',
    glow: 'rgba(16,122,112,0.5)',
  },
  {
    to: '/working-professional/subscription-plans',
    iconSrc: Access247Icon,
    label: 'Memberships',
    desc: 'Flexible day passes & rolling subscription plans',
    color: 'from-[#14a898] to-[#0d9488]',
    glow: 'rgba(20,168,152,0.5)',
  },
  {
    to: '#organisation-teaser',
    iconSrc: MeetingRoomIcon,
    label: 'Corporate Plans',
    desc: 'Workspace solutions designed for your entire team',
    color: 'from-[#0e8880] to-[#0a6b62]',
    glow: 'rgba(14,136,128,0.5)',
    comingSoon: true,
  },
];

/**
 * Calculates the scale multiplier for a dock item based on its distance
 * from the currently hovered item index. Mimics macOS Dock magnification.
 */
function getDockScale(hoveredIndex, itemIndex) {
  if (hoveredIndex === null) return 1;
  const dist = Math.abs(hoveredIndex - itemIndex);
  if (dist === 0) return 1.6;
  if (dist === 1) return 1.25;
  if (dist === 2) return 1.1;
  return 1;
}

export default function Hero({ title, description }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [spaceType, setSpaceType] = useState('All Spaces');
  const [userLocation, setUserLocation] = useState(null);
  const [cityDropdownOpen, setCityDropdownOpen] = useState(false);
  const [typeDropdownOpen, setTypeDropdownOpen] = useState(false);
  const [hoveredDockIndex, setHoveredDockIndex] = useState(null);

  const cityDropdownRef = useRef(null);
  const typeDropdownRef = useRef(null);
  const navigate = useNavigate();

  const dispatch = useDispatch();
  const filters = useSelector((state) => state.workspaceFilter);
  const selectedCity = useSelector((store) => store?.workspaceFilter?.selectedCity || 'Jaipur');

  const [getAllEntities, { data: heroEntitiesData }] = useGetAllEntityDataMutation();
  const { data: workspaceCategories = [] } = useGetWorkspaceCategoriesQuery();
  const premiumCategoryId =
    workspaceCategories.find((c) => c.id === 'premium')?.id || 'premium';

  const [heroWorkspacesBuffer, setHeroWorkspacesBuffer] = useState(undefined);

  const { data: locationsData } = useGetActiveServiceLocationsQuery();
  const dynamicCities = locationsData?.locations?.filter(loc => loc.isActive)?.map(loc => loc.city) || ['Jaipur', 'Ahmedabad', 'Kota'];

  const { data: spaceTypesData } = useGetSpaceTypesQuery();
  const dynamicSpaceTypes = ['All Spaces', ...(spaceTypesData?.masterData?.map(st => st.value) || ['Cafe', 'Meeting Room', 'Coworking', 'Hotel', 'Bar'])];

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
          workspaceCategory: premiumCategoryId,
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
    [getAllEntities, premiumCategoryId]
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
    if (spaceType && spaceType !== 'All Spaces') {
      dispatch(setReduxSpaceType(spaceType));
    } else {
      dispatch(setReduxSpaceType(''));
    }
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
      <div className="relative z-10 mx-auto max-w-7xl px-4 md:px-8 lg:px-12 w-full py-12 md:py-8">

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
        <h1 className="text-white font-extrabold leading-[1.05] text-3xl md:text-4xl md:text-5xl xl:text-6xl tracking-tight mb-5">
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
                    {dynamicSpaceTypes.map((type) => (
                      <button
                        key={type}
                        onClick={() => {
                          setSpaceType(type);
                          setTypeDropdownOpen(false);
                          dispatch(setReduxSpaceType(type === 'All Spaces' ? '' : type));
                        }}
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
              Find a Workspace Near You
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </div>
        </div>

        {/* ─── How It Works Strip ─── */}
        <div className="flex justify-center mb-10 animate-in fade-in duration-700 delay-250">
          <div className="inline-flex items-center gap-3 sm:gap-5 text-teal-200/70 text-xs sm:text-sm font-medium">
            <span className="flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-teal-500/20 border border-teal-400/30 text-teal-300 text-xs font-bold flex items-center justify-center">1</span>
              Choose a city
            </span>
            <svg className="w-4 h-4 text-teal-400/40 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
            <span className="flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-teal-500/20 border border-teal-400/30 text-teal-300 text-xs font-bold flex items-center justify-center">2</span>
              Pick a workspace
            </span>
            <svg className="w-4 h-4 text-teal-400/40 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
            <span className="flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-teal-500/20 border border-teal-400/30 text-teal-300 text-xs font-bold flex items-center justify-center">3</span>
              Book & work
            </span>
          </div>
        </div>

        {/* ─── Stats Row ─── */}
<div className="relative flex flex-col items-center mb-14 animate-in fade-in duration-700 delay-300">
  {/* Ambient glow */}
  <div
    className="absolute -top-16 left-1/2 -translate-x-1/2 w-[500px] h-[180px] bg-teal-400/10 blur-[90px] rounded-full pointer-events-none"
    aria-hidden="true"
  />

  {/* Section heading */}
  <div className="relative text-center mb-10">
    <div className="inline-flex items-center gap-2 px-3.5 py-1.5 mb-4 rounded-full border border-teal-300/20 bg-teal-400/5 backdrop-blur-sm">
      <span className="w-1.5 h-1.5 rounded-full bg-teal-300 shadow-[0_0_10px_rgba(45,212,191,0.8)]" />
      <span className="text-xs md:text-[15px] font-bold tracking-[0.22em] uppercase text-teal-200/90">
        Traction &amp; Social Proof
      </span>
    </div>

    <h2 className="text-xl md:text-3xl lg:text-4xl font-extrabold tracking-tight text-white">
      Growing Across{' '}
      <span className="text-transparent bg-clip-text bg-[linear-gradient(to_right,#5eead4,#a7f3d0,#6ee7b7)]">
        India&apos;s Workforce
      </span>
    </h2>

    <p className="mt-4 max-w-2xl mx-auto text-sm md:text-base text-slate-300/70 leading-relaxed">
      Trusted by professionals, teams, and venues building the future of
      flexible work.
    </p>
  </div>

  {/* Stats */}
  <div className="relative w-full max-w-5xl">
    {/* Connecting line */}
    <div
      className="hidden md:block absolute top-1/2 left-[8%] right-[8%] h-px bg-gradient-to-r from-transparent via-teal-300/20 to-transparent"
      aria-hidden="true"
    />

    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-5">
      {STATS.map((stat, i) => (
        <div
          key={i}
          className="group relative"
        >
          {/* Card glow */}
          <div
            className="absolute inset-0 rounded-2xl bg-teal-400/10 blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500"
            aria-hidden="true"
          />

          {/* Card */}
          <div className="relative h-full min-h-[130px] flex flex-col items-center justify-center text-center px-4 py-6 rounded-2xl border border-white/10 bg-white/[0.045] backdrop-blur-xl shadow-[0_12px_40px_rgba(0,0,0,0.12)] group-hover:border-teal-300/25 group-hover:bg-white/[0.07] group-hover:-translate-y-1 transition-all duration-300">
            
            {/* Number */}
            <span className="text-2xl md:text-3xl lg:text-4xl font-black tracking-tight text-white leading-none">
              {stat.value}
            </span>

            {/* Accent */}
            <div className="w-8 h-px my-3 bg-gradient-to-r from-transparent via-teal-300/60 to-transparent" />

            {/* Label */}
            <span className="text-xs md:text-sm font-medium leading-relaxed text-teal-100/65 max-w-[150px]">
              {stat.label}
            </span>

            {/* Corner accent */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-10 h-px bg-gradient-to-r from-transparent via-teal-300/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          </div>
        </div>
      ))}
    </div>
  </div>
</div>


        {/* ─── Popular Near You Slider ─── */}
        <div className="animate-in fade-in duration-1000 delay-400 mb-16">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-base md:text-xl font-bold text-white mx-5 lg:mx-0">
             Premium Workspace in{' '}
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

        {/* ─── macOS Dock — Quick Action Dock ─── */}
        {/* ─── Explore More Label ─── */}
        {/* <div className="text-center mb-4 animate-in fade-in duration-700 delay-450">
          <p className="text-teal-300/50 text-xs font-medium uppercase tracking-[0.2em]">Quick Actions</p>
        </div> */}
        {/* <div className="w-full overflow-x-auto hide-scrollbar pb-10 -mb-10 pt-24 md:pt-32 -mt-12 md:-mt-16 z-20 relative px-4 flex sm:justify-center animate-in fade-in slide-in-from-bottom-10 duration-700 delay-500">
          <div
            className="inline-flex items-end gap-3 sm:gap-6 lg:gap-8 px-4 sm:px-10 py-4 sm:py-5 rounded-[2rem] mx-auto min-w-max sm:min-w-0"
            style={{
              background: 'rgba(255,255,255,0.10)',
              backdropFilter: 'blur(20px)',
              WebkitBackdropFilter: 'blur(20px)',
              border: '1px solid rgba(255,255,255,0.18)',
              boxShadow: '0 24px 64px rgba(0,0,0,0.45), inset 0 1px 0 rgba(255,255,255,0.15)',
            }}
            onMouseLeave={() => setHoveredDockIndex(null)}
          >
            {QUICK_ACTIONS.map((action, i) => {
              const scale = getDockScale(hoveredDockIndex, i);
              const isHovered = hoveredDockIndex === i;
              const dist = hoveredDockIndex !== null ? Math.abs(hoveredDockIndex - i) : 0;
              
              let tx = 0;
              if (hoveredDockIndex !== null && !isHovered) {
                const direction = i < hoveredDockIndex ? -1 : 1;
                tx = direction * (dist === 1 ? 24 : 36);
              }

              return (
                <HashLink
                  smooth
                  key={action.label}
                  to={action.to}
                  title={action.desc}
                  onMouseEnter={() => setHoveredDockIndex(i)}
                  className="flex flex-col items-center gap-1.5 select-none"
                  style={{
                    transform: `translateX(${tx}px) scale(${scale}) translateY(${isHovered ? '-8px' : dist === 1 ? '-3px' : '0px'})`,
                    transition: 'transform 0.2s cubic-bezier(0.34,1.56,0.64,1)',
                    transformOrigin: 'bottom center',
                    zIndex: isHovered ? 50 : 10 - dist,
                    position: 'relative'
                  }}
                >
                  <div
                    className={`relative w-24 h-24 sm:w-32 sm:h-32 lg:w-40 lg:h-40 rounded-3xl flex items-center justify-center bg-gradient-to-br ${action.color} shadow-lg`}
                    style={{
                      boxShadow: isHovered
                        ? `0 0 0 2px rgba(255,255,255,0.3), 0 8px 24px ${action.glow}`
                        : '0 4px 12px rgba(0,0,0,0.3)',
                      transition: 'box-shadow 0.2s ease',
                    }}
                  >
                    <img src={action.iconSrc} alt={action.label} className="w-12 h-12 sm:w-16 sm:h-16 lg:w-20 lg:h-20 drop-shadow brightness-0 invert" />
                    {action.comingSoon && (
                      <div className="absolute top-2 right-2 sm:top-3 sm:right-3 px-2 py-0.5 rounded-full bg-white/20 backdrop-blur-md border border-white/30 text-white text-[9px] sm:text-[10px] font-bold uppercase tracking-wider shadow-sm z-10 whitespace-nowrap">
                        Coming Soon
                      </div>
                    )}
                    <div className="absolute inset-x-1 top-1 h-1/3 rounded-t-xl bg-white/20 blur-sm pointer-events-none" />
                  </div>
                  <span
                    className="text-white/80 font-medium leading-tight text-center whitespace-pre-wrap mt-2"
                    style={{ fontSize: '14px', maxWidth: '120px' }}
                  >
                    {action.label}
                  </span>
                </HashLink>
              );
            })}
          </div>
        </div> */}
      </div>
    </section>
  );
}
