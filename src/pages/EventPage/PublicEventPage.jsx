import { useMemo, useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { Button } from '../../features/BookingOverview/ui/button';
import EventAuthModal from './EventAuthModal';
import Icon from '../../components/Icon/Icon';
import CommonDatePicker from '../../components/CommonDatePicker';
import CommonTimePicker from '../../components/CommonTimePicker';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../../features/BookingOverview/ui/select';
import { useGetEventsQuery } from '../../store/services/eventApi';
import { useGetCurrentUserDetailsQuery } from '../../store/services/userApi';
import { useGetActiveServiceLocationsQuery } from '../../store/services/masterDataApi';
import ComingSoon from '../ComingSoon';
import SEO from '../../components/common/SEO';
import {
  formatDate,
  formatPrice,
  formatStartingPrice,
  formatTimeTo12Hour,
  getEventDateStatus,
  getEventSchedule,
  getEventSortTime,
  getTimeBucket,
} from './eventPageUtils';
import { EVENT_TIME_OPTIONS, EVENT_CATEGORY_IMAGES, EVENT_DEFAULT_IMAGE } from './eventConstants';
import locationData from '../../data/locationData.json';

const ALL_INDIAN_STATES = (locationData?.states || [])
  .filter((s) => s.countryCode === 'IN')
  .map((s) => s.name)
  .sort((a, b) => a.localeCompare(b));

const PublicEventsPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const isAuthenticated = useSelector((state) => state?.auth?.isAuthenticated);
  const currentUser = useSelector((state) => state?.auth?.user);
  const currentUserRole = String(currentUser?.role || '').toLowerCase().trim();
  const workspaceSelectedCity = useSelector((state) => state?.workspaceFilter?.selectedCity);
  const globalSelectedCity = useMemo(() => {
    const raw = String(workspaceSelectedCity || '').trim();
    if (!raw || raw.toLowerCase() === 'all cities' || raw.toLowerCase() === 'all') {
      return '';
    }
    return raw;
  }, [workspaceSelectedCity]);

  const { data: userDetailsResponse } = useGetCurrentUserDetailsQuery(undefined, {
    skip: !isAuthenticated || currentUserRole !== 'professional',
  });

  const isProfessionalProfileComplete =
    currentUserRole !== 'professional' ||
    userDetailsResponse?.data?.user?.profileComplete === true ||
    currentUser?.profileComplete === true ||
    Boolean(currentUser?.name && currentUser?.email && currentUser?.contact_no);

  const [searchText, setSearchText] = useState('');
  const [selectedState, setSelectedState] = useState('All States');
  const [selectedCity, setSelectedCity] = useState('All Cities');
  const [selectedCategory, setSelectedCategory] = useState('All Categories');
  const [selectedVenue, setSelectedVenue] = useState('All Venues');
  const [selectedTimeBucket, setSelectedTimeBucket] = useState('Any Time');
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTime, setSelectedTime] = useState('');
  const [sortBy, setSortBy] = useState('date-asc');
  const [authModal, setAuthModal] = useState({
    open: false,
    action: '',
    selectedEventId: null,
    eventTitle: '',
  });

  const [highlightsModal, setHighlightsModal] = useState(false);
  const [lightboxImg, setLightboxImg] = useState(null);

  const upcomingEventsRef = useRef(null);

  useEffect(() => {
    window.scrollTo(0, 0);

    const timer = setTimeout(() => {
      if (upcomingEventsRef.current) {
        upcomingEventsRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 2000);
    return () => clearTimeout(timer);
  }, []);

  const {
    data: eventsResponse,
    isLoading: isEventsLoading,
    isError: isEventsError,
  } = useGetEventsQuery({ limit: 1000, city: 'all' });

  const { data: activeLocationsData } = useGetActiveServiceLocationsQuery();
  const isCityActive = useMemo(() => {
    return true;
  }, []);

  const publicEvents = useMemo(() => {
    const list = eventsResponse?.data || [];
    const seen = new Set();
    return list.filter((event) => {
      const id = String(event?._id || event?.id || '');
      if (!id || seen.has(id)) return false;
      seen.add(id);
      return true;
    });
  }, [eventsResponse]);
  const upcomingPublicEvents = useMemo(
    () => publicEvents.filter((event) => getEventDateStatus(event) !== 'past'),
    [publicEvents],
  );
  const allHighlights = useMemo(() => {
    const pastEvents = publicEvents.filter((event) => getEventDateStatus(event) === 'past');
    return pastEvents.flatMap((event) =>
      Array.isArray(event.highlights) && event.highlights.length > 0
        ? event.highlights.filter(Boolean).map((url) => ({ url, title: event.title }))
        : [],
    );
  }, [publicEvents]);
  const stateOptions = useMemo(() => {
    const eventStates = upcomingPublicEvents
      .map((event) => event.location?.state)
      .filter(Boolean)
      .map((state) => state.trim());

    const stateMap = new Map();

    ALL_INDIAN_STATES.forEach((state) => {
      stateMap.set(state.toLowerCase(), state);
    });

    eventStates.forEach((state) => {
      const lower = state.toLowerCase();
      if (!stateMap.has(lower)) {
        stateMap.set(lower, state);
      }
    });

    const sortedStates = Array.from(stateMap.values()).sort((a, b) => a.localeCompare(b));
    return ['All States', ...sortedStates];
  }, [upcomingPublicEvents]);

  const cityOptions = useMemo(() => {
    if (selectedState === 'All States') {
      const cityMap = new Map();
      upcomingPublicEvents.forEach((event) => {
        const raw = event.location?.city?.trim();
        if (raw) {
          const lower = raw.toLowerCase();
          if (!cityMap.has(lower)) {
            const formatted = raw
              .split(' ')
              .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
              .join(' ');
            cityMap.set(lower, formatted);
          }
        }
      });

      const sortedCities = Array.from(cityMap.values()).sort((a, b) =>
        a.localeCompare(b),
      );

      return ['All Cities', ...sortedCities];
    }

    const stateObj = (locationData?.states || []).find(
      (s) =>
        s.countryCode === 'IN' &&
        s.name.toLowerCase().trim() === selectedState.toLowerCase().trim(),
    );

    const citySet = new Set();

    if (stateObj?.isoCode) {
      (locationData?.cities || [])
        .filter((c) => c.countryCode === 'IN' && c.stateCode === stateObj.isoCode)
        .forEach((c) => {
          if (c.name) citySet.add(c.name.trim());
        });
    }

    upcomingPublicEvents
      .filter(
        (event) =>
          (event.location?.state || '').toLowerCase().trim() ===
          selectedState.toLowerCase().trim(),
      )
      .forEach((event) => {
        const cityName = event.location?.city?.trim();
        if (cityName) {
          const exists = Array.from(citySet).some(
            (c) => c.toLowerCase() === cityName.toLowerCase(),
          );
          if (!exists) {
            citySet.add(cityName);
          }
        }
      });

    const sortedCities = Array.from(citySet).sort((a, b) => a.localeCompare(b));
    return ['All Cities', ...sortedCities];
  }, [upcomingPublicEvents, selectedState]);

  const venueOptions = useMemo(() => {
    let pool = upcomingPublicEvents;

    if (selectedState !== 'All States') {
      pool = pool.filter(
        (event) => (event.location?.state || '').toLowerCase() === selectedState.toLowerCase(),
      );
    }

    if (selectedCity !== 'All Cities') {
      pool = pool.filter(
        (event) => (event.location?.city || '').toLowerCase() === selectedCity.toLowerCase(),
      );
    }

    const uniqueVenues = Array.from(
      new Set(pool.map((event) => event.venueName?.trim()).filter(Boolean)),
    ).sort((a, b) => a.localeCompare(b));

    return ['All Venues', ...uniqueVenues];
  }, [upcomingPublicEvents, selectedState, selectedCity]);

  const featuredCities = useMemo(() => {
    let pool = upcomingPublicEvents;
    if (selectedState !== 'All States') {
      pool = pool.filter(
        (event) =>
          (event.location?.state || '').toLowerCase().trim() ===
          selectedState.toLowerCase().trim(),
      );
    }

    const cityMap = new Map();
    for (const event of pool) {
      const rawCity = event.location?.city?.trim();
      if (!rawCity) continue;
      const key = rawCity.toLowerCase();
      if (!cityMap.has(key)) {
        const formattedName = rawCity
          .split(' ')
          .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
          .join(' ');
        cityMap.set(key, { name: formattedName, count: 0 });
      }
      cityMap.get(key).count += 1;
    }

    return Array.from(cityMap.values())
      .filter((item) => item.count > 0)
      .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
  }, [upcomingPublicEvents, selectedState]);

  const categoryOptions = useMemo(
    () => [
      'All Categories',
      ...Array.from(
        new Set(
          upcomingPublicEvents.flatMap((event) =>
            Array.isArray(event.category) ? event.category : [event.category],
          ),
        ),
      ).filter(Boolean),
    ],
    [upcomingPublicEvents],
  );

  const featuredCategories = categoryOptions
    .filter((item) => item !== 'All Categories')
    .slice(0, 4);
  const pastEventPreview = useMemo(
    () =>
      publicEvents
        .filter((event) => getEventDateStatus(event) === 'past')
        .sort((left, right) => {
          const leftTime = getEventSortTime(left);
          const rightTime = getEventSortTime(right);
          return rightTime - leftTime;
        })
        .slice(0, 4),
    [publicEvents],
  );

  const filteredEvents = useMemo(() => {
    const matches = publicEvents.filter((event) => {
      const categoryText = Array.isArray(event.category) ? event.category : [event.category];

      const haystack = [
        event.title,
        event.tagline,
        event.venueName,
        event.location?.city,
        event.location?.state,
        event.location?.search,
        ...categoryText,
      ]
        .join(' ')
        .toLowerCase();

      const eventStatus = getEventDateStatus(event);
      const schedule = getEventSchedule(event);

      const matchesSearch = !searchText.trim() || haystack.includes(searchText.toLowerCase());

      const matchesState =
        selectedState === 'All States' ||
        (event.location?.state || '').toLowerCase() === selectedState.toLowerCase();

      const matchesCity =
        selectedCity === 'All Cities' ||
        (event.location?.city || '').toLowerCase() === selectedCity.toLowerCase();

      const matchesCategory =
        selectedCategory === 'All Categories' || categoryText.includes(selectedCategory);

      const matchesVenue = selectedVenue === 'All Venues' || event.venueName === selectedVenue;

      const matchesTimeBucket =
        selectedTimeBucket === 'Any Time' ||
        getTimeBucket(schedule.startTime) === selectedTimeBucket;

      const matchesDate = !selectedDate || schedule.date === selectedDate;

      const matchesTime = !selectedTime || schedule.startTime >= selectedTime;

      const matchesPublishedUpcoming = eventStatus !== 'past';

      return (
        matchesSearch &&
        matchesState &&
        matchesCity &&
        matchesCategory &&
        matchesVenue &&
        matchesTimeBucket &&
        matchesDate &&
        matchesTime &&
        matchesPublishedUpcoming
      );
    });

    return matches.sort((a, b) => {
      if (sortBy === 'date-desc') {
        return getEventSortTime(b) - getEventSortTime(a);
      }
      if (sortBy === 'seats-desc') {
        return (Number(b.remainingSeats) || 0) - (Number(a.remainingSeats) || 0);
      }
      return getEventSortTime(a) - getEventSortTime(b);
    });
  }, [
    publicEvents,
    searchText,
    selectedState,
    selectedCity,
    selectedCategory,
    selectedVenue,
    selectedTimeBucket,
    selectedDate,
    selectedTime,
    sortBy,
  ]);

  const openCreateFlow = () => {
    if (isAuthenticated) {
      navigate('/booking/events/create');
      return;
    }

    setAuthModal({ open: true, action: 'create', selectedEventId: null, eventTitle: '' });
  };

  const openJoinFlow = (event) => {
    if (isAuthenticated) {
      navigate(`/events/${event._id}`, {
        state: {
          eventType: 'public',
          action: 'join',
          eventId: event._id,
        },
      });
      return;
    }

    setAuthModal({
      open: true,
      action: 'join',
      selectedEventId: event._id,
      eventTitle: event.title,
    });
  };

  const handleAuthVerified = (authResponse) => {
    if (authModal.action === 'create') {
      navigate('/booking/events/create');
      return;
    }

    if (authModal.action === 'join' && authModal.selectedEventId) {
      navigate(`/events/${authModal.selectedEventId}`, {
        state: {
          eventType: 'public',
          action: 'join',
          eventId: authModal.selectedEventId,
        },
      });
      return;
    }

    if (authModal.selectedEventId) {
      navigate(`/events/${authModal.selectedEventId}`);
    }
  };

  const handleStateChange = (newState) => {
    setSelectedState(newState);
    setSelectedCity('All Cities');
    setSelectedVenue('All Venues');
  };

  const handleCityChange = (newCity) => {
    setSelectedCity(newCity);
    setSelectedVenue('All Venues');

    if (newCity !== 'All Cities' && selectedState === 'All States') {
      const match = upcomingPublicEvents.find(
        (event) => (event.location?.city || '').toLowerCase() === newCity.toLowerCase(),
      );
      if (match?.location?.state) {
        const matchingState = stateOptions.find(
          (s) => s.toLowerCase() === match.location.state.trim().toLowerCase(),
        );
        if (matchingState) {
          setSelectedState(matchingState);
        }
      }
    }
  };

  const handleVenueChange = (newVenue) => {
    setSelectedVenue(newVenue);
  };

  const resetFilters = () => {
    setSearchText('');
    setSelectedState('All States');
    setSelectedCity('All Cities');
    setSelectedCategory('All Categories');
    setSelectedVenue('All Venues');
    setSelectedTimeBucket('Any Time');
    setSelectedDate('');
    setSelectedTime('');
    setSortBy('date-asc');
  };

  const hasActiveFilters = useMemo(() => {
    return (
      searchText.trim() !== '' ||
      selectedState !== 'All States' ||
      selectedCity !== 'All Cities' ||
      selectedCategory !== 'All Categories' ||
      selectedVenue !== 'All Venues' ||
      selectedTimeBucket !== 'Any Time' ||
      selectedDate !== '' ||
      selectedTime !== '' ||
      sortBy !== 'date-asc'
    );
  }, [
    searchText,
    selectedState,
    selectedCity,
    selectedCategory,
    selectedVenue,
    selectedTimeBucket,
    selectedDate,
    selectedTime,
    sortBy,
  ]);

  return (
    <div className="mx-auto mt-4 max-w-7xl px-2">
      <SEO
        title="Events at Work-Friendly Cafés & Lounges in jaipur | Workleisure"
        description="Join Workleisure events at work-friendly cafés and lounges across India. Network and collaborate with remote professionals and entrepreneurs."
        keywords="Workleisure events, work-friendly cafes events, networking events India, remote professionals meetups, coworking events, Jaipur workspaces, jaipur business networking events,
        upcoming events in jaipur"
        canonical="https://workleisure.in/events"
      />
      <div className="mb-4">
        <button
          type="button"
          onClick={() => {
            if (window.history.length > 2) {
              navigate(-1);
            } else {
              navigate('/');
            }
          }}
          className=" inline-flex bg-[#0d9488] sm:w-auto rounded-lg text-xs md:text-sm border border-[#0d9488]/20  px-5 md:py-2 py-2 text-white shadow-sm"
        >
          ← Back
        </button>
      </div>

      {!isCityActive ? (
        <div className="flex-1 w-full flex items-center justify-center -mt-10 mb-20">
          <ComingSoon />
        </div>
      ) : (
        <>
          <section className="relative overflow-hidden rounded-xl bg-[#0d9488]">
            <div className="absolute inset-0">
              <img
                src="https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?auto=format&fit=crop&w=1600&q=80"
                alt="Events"
                className="h-full w-full object-cover opacity-25"
              />
              <div className="absolute inset-0 bg-[#0d9488]/0" />
            </div>

            <div className="relative px-6 py-12 text-white">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                <div>
                  <h1 className="mt-3 max-w-4xl text-2xl md:mb-0 mb-4 font-bold leading-tight md:text-5xl">
                    Discover, host, and book community events across partner venues
                  </h1>
                </div>
                <div className="relative bottom-5 md:bottom-0">
                  <Button
                    type="button"
                    onClick={openCreateFlow}
                    className="w-full sm:w-auto text-xs md:text-sm rounded-2xl border border-slate-200 !bg-white px-5 md:py-2 py-1 !text-[#0d9488] !hover:bg-white text-nowrap"
                  >
                    + Host An Event
                  </Button>
                </div>
              </div>

              <div className="md:mt-8 mt-0 rounded-lg border border-white/10 bg-white/10 p-4 backdrop-blur-md">
                {hasActiveFilters && (
                  <div className="mb-3 flex justify-end">
                    <Button
                      type="white"
                      onClick={resetFilters}
                      className="rounded-2xl !bg-white !hover:bg-white border border-slate-200 px-5 md:py-2 py-1 !text-[#0d9488] hover:border-[#0d9488]/35"
                    >
                      Reset Filters
                    </Button>
                  </div>
                )}

                <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                  <div className="xl:col-span-1">
                    <label className="mb-2 block text-xs font-medium text-white/80">Search</label>
                    <div className="relative">
                      <div className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
                        <Icon name="Search" className="h-7 w-7 mt-2" />
                      </div>
                      <input
                        type="text"
                        value={searchText}
                        onChange={(e) => setSearchText(e.target.value)}
                        placeholder="Search by title, category, venue, or city"
                        className="md:h-12 h-9 w-full rounded-lg border border-white/10 bg-white pl-12 pr-4 text-sm text-slate-900 outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-2 block text-xs font-medium text-white/80">State</label>
                    <Select value={selectedState} onValueChange={handleStateChange} variant="modern">
                      <SelectTrigger className="md:h-12 h-9 rounded-lg border border-white/10 bg-white text-sm text-slate-900">
                        <SelectValue placeholder="Select state" />
                      </SelectTrigger>
                      <SelectContent>
                        {stateOptions.map((state) => (
                          <SelectItem key={state} value={state}>
                            {state}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <label className="mb-2 block text-xs font-medium text-white/80">City</label>
                    <Select value={selectedCity} onValueChange={handleCityChange} variant="modern">
                      <SelectTrigger className="md:h-12 h-9 rounded-lg border border-white/10 bg-white text-sm text-slate-900">
                        <SelectValue placeholder="Select city" />
                      </SelectTrigger>
                      <SelectContent>
                        {cityOptions.map((city) => (
                          <SelectItem key={city} value={city}>
                            {city}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <label className="mb-2 block text-xs font-medium text-white/80">Venue</label>
                    <Select value={selectedVenue} onValueChange={handleVenueChange} variant="modern">
                      <SelectTrigger className="md:h-12 h-9 rounded-lg border border-white/10 bg-white text-sm text-slate-900">
                        <SelectValue placeholder="Select venue" />
                      </SelectTrigger>
                      <SelectContent>
                        {venueOptions.map((venue) => (
                          <SelectItem key={venue} value={venue}>
                            {venue}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <label className="mb-2 block text-xs font-medium text-white/80">Date</label>
                    <div className="flex md:h-12 h-9 items-center rounded-lg border border-white/10 bg-white">
                      <CommonDatePicker value={selectedDate} onChange={setSelectedDate} theme="light" />
                    </div>
                  </div>

                  <div>
                    <label className="mb-2 block text-xs font-medium text-white/80">Category</label>
                    <Select
                      value={selectedCategory}
                      onValueChange={setSelectedCategory}
                      variant="modern"
                    >
                      <SelectTrigger className="md:h-12 h-9 rounded-lg border border-white/10 bg-white text-sm text-slate-900">
                        <SelectValue placeholder="Select category" />
                      </SelectTrigger>
                      <SelectContent>
                        {categoryOptions.map((category) => (
                          <SelectItem key={category} value={category}>
                            {category}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <label className="mb-2 block text-xs font-medium text-white/80">Time bucket</label>
                    <Select
                      value={selectedTimeBucket}
                      onValueChange={setSelectedTimeBucket}
                      variant="modern"
                    >
                      <SelectTrigger className="md:h-12 h-9 rounded-lg border border-white/10 bg-white text-sm text-slate-900">
                        <SelectValue placeholder="Select time" />
                      </SelectTrigger>
                      <SelectContent>
                        {EVENT_TIME_OPTIONS.map((item) => (
                          <SelectItem key={item} value={item}>
                            {item}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <label className="mb-2 block text-xs font-medium text-white/80">Sort by</label>
                    <Select value={sortBy} onValueChange={setSortBy} variant="modern">
                      <SelectTrigger className="md:h-12 h-9 rounded-lg border border-white/10 bg-white text-sm text-slate-900">
                        <SelectValue placeholder="Sort events" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="date-asc">Date: Earliest</SelectItem>
                        <SelectItem value="date-desc">Date: Latest</SelectItem>
                        <SelectItem value="seats-desc">Seats: Most Left</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>
            </div>
          </section>

          <div className="px-0 py-8">
            <section>
              <div className="flex justify-between items-center flex-wrap gap-2">
                <h2 className="text-xl font-bold text-slate-900">Browse By City</h2>
                <div className="flex gap-2 flex-wrap">
                  <Button
                    type="button"
                    onClick={() => navigate('/events/past')}
                    className="w-full sm:w-auto rounded-2xl border border-slate-200 bg-[#0d9488] px-5 md:py-2 py-1 text-white hover:border-[#0d9488]/35"
                  >
                    View Past Events
                  </Button>
                  {allHighlights.length > 0 && (
                    <Button
                      type="button"
                      onClick={() => setHighlightsModal(true)}
                      className="w-full sm:w-auto rounded-2xl border border-[#0d9488]/40 bg-[#0d9488] px-5 md:py-2 py-1 text-[#fff] flex items-center gap-2"
                    >
                      <span>✦</span> Event Highlights
                    </Button>
                  )}
                </div>
              </div>
              {featuredCities.length > 0 ? (
                <div className="mt-5 flex flex-wrap gap-3">
                  {featuredCities.map(({ name, count }) => {
                    const active = selectedCity.toLowerCase() === name.toLowerCase();

                    return (
                      <button
                        key={name}
                        type="button"
                        onClick={() => handleCityChange(active ? 'All Cities' : name)}
                        className={`rounded-lg border border-primary px-4 py-1.5 text-left transition ${
                          active
                            ? 'border-[#0d9488] bg-[#e6fffb] text-[#0d9488]'
                            : 'border-slate-200 bg-white text-slate-700 hover:border-[#0d9488]/40'
                        }`}
                      >
                        <p className="font-semibold">{name}</p>
                        <p className="mt-1 text-xs opacity-80">
                          {count} {count === 1 ? 'event' : 'events'}
                        </p>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="mt-5 rounded-[24px] border border-dashed border-slate-300 bg-white px-5 py-8 text-center">
                  <p className="text-base font-semibold text-slate-900">No cities available yet</p>
                  <p className="mt-2 text-sm text-slate-500">
                    Cities will appear here automatically once public events are published.
                  </p>
                </div>
              )}
            </section>

            <section className="md:mt-10 mt-6">
              <h2 className="text-xl font-bold text-slate-900">Popular Categories</h2>
              {featuredCategories.length > 0 ? (
                <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  {featuredCategories.map((category) => {
                    const event = upcomingPublicEvents.find((item) =>
                      Array.isArray(item.category)
                        ? item.category.includes(category)
                        : item.category === category,
                    );

                    return (
                      <button
                        key={category}
                        type="button"
                        onClick={() => setSelectedCategory(category)}
                        className="group relative flex h-40 flex-col items-center justify-center overflow-hidden rounded-2xl bg-[#0f291e] transition-colors hover:bg-[#133628]"
                      >
                        <img
                          src={EVENT_CATEGORY_IMAGES[category] || EVENT_DEFAULT_IMAGE}
                          alt={category}
                          className="mb-4 h-20 w-20 rounded-full object-cover shadow-lg transition duration-500 group-hover:scale-110"
                        />
                        <div className="absolute inset-x-0 bottom-0 p-3 text-center text-white">
                          <p className="text-lg font-bold">{category}</p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="mt-5 rounded-[24px] border border-dashed border-slate-300 bg-white px-5 py-8 text-center">
                  <p className="text-base font-semibold text-slate-900">No categories available yet</p>
                  <p className="mt-2 text-sm text-slate-500">
                    Categories will appear here once your approved public events are live.
                  </p>
                </div>
              )}
            </section>

            <section className="mt-10" ref={upcomingEventsRef}>
              <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-bold text-slate-900">Upcoming Events</h2>
                  <p className="mt-1 text-sm text-slate-500">
                    {isEventsLoading ? 'Loading...' : `${filteredEvents.length} events found`}
                  </p>
                </div>
              </div>

              {isEventsLoading ? (
                <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
                  {Array.from({ length: 6 }).map((_, idx) => (
                    <div
                      // eslint-disable-next-line react/no-array-index-key
                      key={idx}
                      className="overflow-hidden rounded-[28px] border border-slate-200 bg-white shadow-sm"
                    >
                      <div className="h-56 w-full bg-slate-100" />
                      <div className="p-5">
                        <div className="h-4 w-2/3 rounded bg-slate-100" />
                        <div className="mt-3 h-10 w-full rounded bg-slate-100" />
                        <div className="mt-4 h-9 w-full rounded bg-slate-100" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : isEventsError ? (
                <div className="rounded-[28px] border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
                  <h3 className="text-xl font-bold text-slate-900">Failed to load events</h3>
                  <p className="mt-2 text-sm text-slate-500">Please try again.</p>
                </div>
              ) : filteredEvents.length > 0 ? (
                <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
                  {filteredEvents.map((event) => {
                    const isFull = Number(event.remainingSeats || 0) <= 0;
                    const schedule = getEventSchedule(event);

                    return (
                      <article
                        key={event._id}
                        className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-xl"
                      >
                        <div className="relative">
                          <img
                            src={event.image || EVENT_CATEGORY_IMAGES[Array.isArray(event.category) ? event.category[0] : event.category] || EVENT_DEFAULT_IMAGE}
                            alt={event.title}
                            className="h-56 w-full object-cover"
                          />
                          <div className="absolute left-4 top-4 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-slate-900">
                            {Array.isArray(event.category) ? event.category.join(', ') : event.category}
                          </div>
                        </div>

                        <div className="px-3 py-3">
                          <div className="flex items-center gap-4 text-sm text-slate-500">
                            <span>{formatDate(schedule.date)}</span>
                            <span>{formatTimeTo12Hour(schedule.startTime)}</span>
                          </div>
                          <h3 className="mt-2 text-xl font-bold text-slate-900">{event.title}</h3>
                          <p className="mt-2 text-sm leading-6 text-slate-500">{event.tagline}</p>

                          {event.highlights && event.highlights.length > 0 && (
                            <div className="mt-3 flex flex-wrap gap-2">
                              {event.highlights.slice(0, 2).map((highlight, index) => (
                                <span key={index} className="inline-flex items-center gap-1.5 rounded-md bg-[#0d9488]/10 px-2 py-1 text-[11px] font-semibold text-[#0d9488]">
                                  <Icon name="Star" className="h-3 w-3" />
                                  {highlight}
                                </span>
                              ))}
                              {event.highlights.length > 2 && (
                                <span className="inline-flex items-center rounded-md bg-slate-100 px-2 py-1 text-[11px] font-medium text-slate-600">
                                  +{event.highlights.length - 2} more
                                </span>
                              )}
                            </div>
                          )}

                          <div className="md:mt-4 mt-2 space-y-2 text-sm text-slate-600">
                            {event.venueName && (
                              <div className="flex items-center gap-2">
                                <div className="flex h-6 w-6 shrink-0 items-center justify-center">
                                  <Icon name="User" className="h-6 w-6 text-[#0d9488]" />
                                </div>
                                <span className="font-medium text-slate-800 truncate">{event.venueName}</span>
                              </div>
                            )}
                            <div className="flex items-start gap-2">
                              <div className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center">
                                <Icon name="MapPin" className="h-6 w-6 text-[#0d9488]" />
                              </div>
                              <div className="flex-1 min-w-0">
                                <span className="text-sm text-slate-700 block break-words line-clamp-2 leading-snug">
                                  {[event.location?.city, event.location?.state].filter(Boolean).join(', ') || event.location?.fullAddress || event.venueAddress || 'Location'}
                                </span>
                                <a
                                  href={
                                    /^https?:\/\//i.test(event.location?.search)
                                      ? event.location.search
                                      : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent([event.venueName, event.location?.fullAddress || event.venueAddress || event.location?.search, event.location?.city].filter(Boolean).join(', '))}`
                                  }
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  onClick={(e) => e.stopPropagation()}
                                  className="text-xs font-semibold text-blue-600 hover:text-blue-800 hover:underline inline-flex items-center gap-1 mt-0.5 break-all"
                                >
                                  View on Google Maps &rarr;
                                </a>
                              </div>
                            </div>
                          </div>

                          <div className="mt-2 flex items-center justify-between mx-2">
                            <div>
                              <p className="text-xs uppercase tracking-[0.18em] text-slate-400">
                               Price
                              </p>
                              <p className="mt-1 text-sm font-base text-slate-900">
                                {formatStartingPrice(event)}
                              </p>
                            </div>
                            <div className="text-right">
                              <p className="text-xs uppercase tracking-[0.18em] text-slate-400">
                                limited Seats left
                              </p>
                              <p className="mt-1 text-lg font-bold text-[#0d9488]">
                                {/* {event.remainingSeats} */}
                              </p>
                            </div>
                          </div>

                          <div className="mt-5 flex flex-row gap-3 sm:flex-row">
                            <Button
                              type="button"
                              onClick={() =>
                                navigate(`/events/${event._id}`, {
                                  state: {
                                    eventType: 'public',
                                    eventId: event._id,
                                  },
                                })
                              }
                              className="w-full sm:flex-1 rounded-2xl border border-[#0d9488] bg-white px-5 md:py-2 py-1 !text-[#0d9488] hover:bg-[#f0fdfa]"
                            >
                              View Details
                            </Button>
                            <Button
                              type="button"
                              disabled={isFull}
                              onClick={() => openJoinFlow(event)}
                              className={`w-full sm:flex-1 rounded-2xl px-5 md:py-2 py-1 text-white ${
                                isFull
                                  ? 'cursor-not-allowed bg-slate-300'
                                  : 'bg-[#0d9488] hover:bg-[#0f766e]'
                              }`}
                            >
                              {isFull
                                ? 'Event Full'
                                : event?.visibility === 'invite_only'
                                  ? 'Show Interest'
                                  : isAuthenticated && isProfessionalProfileComplete
                                    ? 'Join Now'
                                    : 'Register'}
                            </Button>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              ) : (
                <div className="rounded-[28px] border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
                  <h3 className="text-xl font-bold text-slate-900">
                    {hasActiveFilters ? 'No events match your filters' : 'No upcoming events yet'}
                  </h3>
                  <p className="mt-2 text-sm text-slate-500">
                    {hasActiveFilters
                      ? 'Try a different city, category, venue, or search term.'
                      : 'Approved public events will appear here once they are published.'}
                  </p>
                </div>
              )}
            </section>

            <section className="mt-10 overflow-hidden rounded-lg border border-slate-200 bg-[linear-gradient(135deg,#ecfeff_0%,#ffffff_45%,#f8fafc_100%)] p-6 shadow-sm">
              <div className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr] lg:items-center">
                <div>
                  <p className="text-sm font-semibold uppercase tracking-[0.28em] text-[#0d9488]">
                    Archive
                  </p>
                  <h2 className="mt-2 text-2xl font-bold text-slate-900 md:text-3xl">
                    Past events stay in a dedicated archive page
                  </h2>
                  <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-600">
                    The archive keeps completed events separate from active discovery so attendees can
                    browse event history without mixing it into upcoming registrations.
                  </p>
                  <Button
                    type="button"
                    onClick={() => navigate('/events/past')}
                    className="mt-5 rounded-2xl bg-[#0d9488] px-6 py-3 text-white hover:bg-[#0f766e]"
                  >
                    Open Past Events
                  </Button>
                </div>

                {pastEventPreview.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {pastEventPreview.map((event) => (
                      <div
                        key={event._id}
                        className="overflow-hidden rounded-[24px] border border-white/60 bg-white shadow-sm"
                      >
                        <img
                          src={event.highlights?.[0] || event.images?.[0] || event.image}
                          alt={event.title}
                          className="h-32 w-full object-cover"
                        />
                        <div className="p-3">
                          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#0d9488]">
                            {Array.isArray(event.category) ? event.category.join(', ') : event.category}
                          </p>
                          <h3 className="mt-2 line-clamp-2 text-sm font-bold text-slate-900">
                            {event.title}
                          </h3>
                          <p className="mt-1 text-xs text-slate-500">{event.hostName}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="rounded-[24px] border border-dashed border-slate-300 bg-white px-5 py-8 text-center shadow-sm">
                    <p className="text-base font-semibold text-slate-900">No past events yet</p>
                    <p className="mt-2 text-sm text-slate-500">
                      Completed public events will show up here as soon as the archive has data.
                    </p>
                  </div>
                )}
              </div>
            </section>
          </div>
        </>
      )}

      {/* Auth Modal */}
      <EventAuthModal
        open={authModal.open}
        action={authModal.action}
        eventTitle={authModal.eventTitle}
        eventId={authModal.selectedEventId}
        onClose={() =>
          setAuthModal({ open: false, action: '', selectedEventId: null, eventTitle: '' })
        }
        onVerified={handleAuthVerified}
      />

      {/* Highlights Gallery Modal */}
      {highlightsModal && (
        <div
          className="fixed inset-0 z-[9998] flex flex-col bg-white backdrop-blur-md cursor-pointer"
          onClick={() => setHighlightsModal(false)}
        >
          <div className="flex items-center justify-between px-6 py-4 border-b border-white/10 cursor-pointer" onClick={(e) => e.stopPropagation()}>
            <div>
              <h3 className="text-lg font-bold text-[#0d9488]">Event Highlights Gallery</h3>
              <p className="text-xs text-black">{allHighlights.length} photos from past events</p>
            </div>
            <button
              className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-[#0d9488] hover:bg-white/20 transition text-lg"
              onClick={() => setHighlightsModal(false)}
            >
              ✕
            </button>
          </div>
          <div className="flex-1 overflow-y-auto p-4 cursor-pointer" onClick={(e) => e.stopPropagation()}>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
              {allHighlights.map((item, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setLightboxImg(item)}
                  className="group relative overflow-hidden rounded-xl border border-white/10 aspect-square hover:border-[#0d9488] transition-all duration-200"
                >
                  <img
                    src={item.url}
                    alt={item.title}
                    className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-all duration-200 flex items-end p-2">
                    <p className="text-[10px] font-semibold text-white opacity-0 group-hover:opacity-100 transition-opacity line-clamp-1">{item.title}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Lightbox */}
      {lightboxImg && (
        <div
          className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-black/95 backdrop-blur-md p-4 cursor-pointer"
          onClick={() => setLightboxImg(null)}
        >
          <div className="relative w-full max-w-4xl cursor-pointer" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-3">
              <p className="text-sm font-semibold text-white">{lightboxImg.title}</p>
              <button
                className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-[#0d9488]  transition"
                onClick={() => setLightboxImg(null)}
              >
                ✕
              </button>
            </div>
            <img
              src={lightboxImg.url}
              alt={lightboxImg.title}
              className="w-full max-h-[80vh] object-contain rounded-xl shadow-2xl"
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default PublicEventsPage;
