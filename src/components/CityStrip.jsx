import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { setSelectedCity } from '../store/slices/workspaceFilterSlice';
import { useNavigate } from 'react-router-dom';
import { useGetActiveServiceLocationsQuery } from '../store/services/masterDataApi';

const CITIES = [
  {
    name: 'Jaipur',
    tagline: 'The Pink City',
    venues: '80+',
    emoji: '🏰',
    image: 'https://images.unsplash.com/photo-1477587458883-47145ed94245?auto=format&fit=crop&q=80&w=1200',
    gradient: 'from-rose-900/70 via-rose-800/40 to-transparent',
    accent: 'bg-rose-400',
    badge: 'Most Popular',
  },
  {
    name: 'Ahmedabad',
    tagline: 'India\'s First World Heritage City',
    venues: '60+',
    emoji: '🏛️',
    image: 'https://images.unsplash.com/photo-1600100411709-64d8a1816b3e?auto=format&fit=crop&q=80&w=1200',
    gradient: 'from-amber-900/70 via-amber-800/40 to-transparent',
    accent: 'bg-amber-400',
    badge: null,
  },
  {
    name: 'Kota',
    tagline: 'The Education City',
    venues: '40+',
    emoji: '🏭',
    image: 'https://images.unsplash.com/photo-1590050752117-238cb0fb12b1?auto=format&fit=crop&q=80&w=1200',
    gradient: 'from-teal-900/70 via-teal-800/40 to-transparent',
    accent: 'bg-teal-400',
    badge: 'Newest',
  },
];

export default function CityStrip() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const selectedCity = useSelector((store) => store?.workspaceFilter?.selectedCity || 'Jaipur');

  const { data: locationsData } = useGetActiveServiceLocationsQuery();
  const dynamicCities = locationsData?.locations?.filter(loc => loc.isActive)?.map(loc => loc.city) || ['Jaipur', 'Ahmedabad', 'Kota'];

  const dynamicCitiesData = dynamicCities.map(city => {
    const existing = CITIES.find(c => c.name === city);
    return existing ? existing : {
      name: city,
      tagline: 'Discover Workspaces',
      venues: '10+',
      emoji: '📍',
      image: 'https://images.unsplash.com/photo-1506744626753-1fa28f673b0c?auto=format&fit=crop&q=80&w=1200', // Default generic city image
      gradient: 'from-blue-900/70 via-blue-800/40 to-transparent',
      accent: 'bg-blue-400',
      badge: null,
    };
  });

  const handleCitySelect = (cityName) => {
    dispatch(setSelectedCity(cityName));
    navigate('/workspace');
  };

  return (
    <section className="pt-16 pb-24 px-4 bg-white overflow-hidden relative z-20 -mt-8 md:-mt-12 rounded-t-[2.5rem] md:rounded-t-[4rem] shadow-[0_-8px_30px_rgba(0,0,0,0.12)]">
      {/* Subtle background teal glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[300px] bg-teal-500/5 rounded-full blur-[100px] pointer-events-none" />

      <div className="relative container mx-auto max-w-6xl">
        {/* Section Header */}
        <div className="text-center mb-16" data-aos="fade-up">
          <p className="text-xs font-bold tracking-[0.25em] uppercase text-teal-600 mb-4">
            Multi-City Coverage
          </p>
          <h2 className="text-4xl md:text-5xl font-extrabold text-slate-900 leading-tight mb-4">
            Now Live Across{' '}
            <span className="text-transparent bg-clip-text bg-[linear-gradient(to_right,#20b08e,#0d9488)]">
              {dynamicCities.length} Cities
            </span>
          </h2>
          <p className="text-slate-500 text-lg max-w-xl mx-auto mb-2">
            Select your city and instantly discover workspaces tailored for you.
          </p>
          <p className="text-slate-400 text-sm max-w-md mx-auto">
            Each city offers a curated network of cafes, lounges, and hotels ready for productive work.
          </p>
        </div>

        {/* City Cards */}
        <div className="flex flex-col md:flex-row flex-wrap justify-center gap-5 lg:gap-6" data-aos="fade-up" data-aos-delay="100">
          {dynamicCitiesData.map((city, i) => (
            <button
              key={city.name}
              id={`city-strip-${city.name.toLowerCase()}`}
              onClick={() => handleCitySelect(city.name)}
              data-aos="fade-up"
              data-aos-delay={100 + i * 80}
              className={`w-full md:w-[calc(50%-10px)] lg:w-[calc(33.333%-16px)] max-w-md mx-auto group relative h-72 md:h-80 rounded-3xl overflow-hidden shadow-2xl shadow-slate-200/50 text-left transition-all duration-500 hover:-translate-y-1.5 hover:shadow-[0_24px_60px_rgba(13,148,136,0.25)] focus:outline-none focus:ring-4 focus:ring-teal-500/40 ${
                selectedCity === city.name ? 'ring-2 ring-teal-500 ring-offset-2' : ''
              }`}
            >
              {/* Background photo */}
              <img
                src={city.image}
                alt={city.name}
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-108"
                style={{ transform: 'scale(1.02)' }}
                loading="lazy"
              />

              {/* Gradient overlay */}
              <div className={`absolute inset-0 bg-gradient-to-t ${city.gradient} group-hover:opacity-90 transition-opacity duration-300`} />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent" />

              {/* Badge */}
              {city.badge && (
                <div className="absolute top-4 right-4 px-3 py-1 rounded-full bg-white/20 backdrop-blur-md border border-white/30 text-white text-xs font-bold tracking-wide">
                  {city.badge}
                </div>
              )}

              {/* Currently selected indicator */}
              {selectedCity === city.name && (
                <div className="absolute top-4 left-4 px-3 py-1 rounded-full bg-teal-500 text-white text-xs font-bold flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-white inline-block" />
                  Your City
                </div>
              )}

              {/* Content */}
              <div className="absolute bottom-0 left-0 right-0 p-6">
                {/* Venue count glassmorphic badge */}
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 backdrop-blur-md border border-white/20 text-white text-xs font-semibold mb-3">
                  <div className={`w-1.5 h-1.5 rounded-full ${city.accent}`} />
                  {city.venues} Venues Available
                </div>

                <div className="flex items-end justify-between">
                  <div>
                    <p className="text-white/60 text-xs font-medium mb-1 tracking-wide uppercase">{city.tagline}</p>
                    <h3 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight">
                      {city.emoji} {city.name}
                    </h3>
                  </div>

                  {/* Arrow */}
                  <div className="w-10 h-10 rounded-2xl bg-white/15 backdrop-blur-md border border-white/20 flex items-center justify-center group-hover:bg-teal-500/80 group-hover:border-teal-400 transition-all duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                    <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" />
                    </svg>
                  </div>
                </div>
              </div>
            </button>
          ))}
        </div>

        {/* Bottom CTA */}
        <div className="flex justify-center mt-12" data-aos="fade-up" data-aos-delay="300">
          <div className="inline-flex items-center gap-3 px-6 py-3 rounded-full bg-slate-50 border border-slate-200 shadow-sm text-sm">
            <span className="text-slate-500">More cities coming soon</span>
            <span className="w-1 h-1 rounded-full bg-slate-300" />
            <a href="/contact-us" className="text-teal-600 font-bold hover:text-teal-500 transition-colors flex items-center gap-1 group">
              Request your city
              <svg className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" />
              </svg>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
