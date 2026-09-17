import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { setSelectedCity } from '../store/slices/workspaceFilterSlice';
import { HashLink } from 'react-router-hash-link';
import Button from './common/Button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../features/BookingOverview/ui/select';
import { useGetActiveServiceLocationsQuery } from '../store/services/masterDataApi';
import Logo from '../../public/latestLogo.webp';
import SmallLogo from '../../public/WL_Logo.webp';
import RightArrowWhiteIcon from '@deotech-solutions/icon-library/src/icons/RightArrowWhite.js';
export default function Navbar() {
  const [open, setOpen] = useState(false);
  const location = useLocation();

  const isAuthenticated = useSelector((store) => store?.auth?.isAuthenticated);
  const role = useSelector((store) => store?.auth?.user?.role);
  const selectedCity = useSelector((store) => store?.workspaceFilter?.selectedCity || 'Jaipur');
  const dispatch = useDispatch();
  
  const { data: locationsData } = useGetActiveServiceLocationsQuery();
  const dynamicCities = locationsData?.locations?.filter(loc => loc.isActive)?.map(loc => loc.city) || ['Jaipur', 'Ahmedabad', 'Kota'];

  const getDashboardPath = () => {
    const lowerCaseRole = role?.toLowerCase()?.trim();
    if (lowerCaseRole === 'entity_manager') return '/entity-manager';
    if (lowerCaseRole === 'referral_partner') return '/referral-partner';
    if (lowerCaseRole === 'admin') return '/admin';
    if (lowerCaseRole === 'professional') return '/booking/profile';
    if (lowerCaseRole === 'organisation') return '/org/dashboard';
    if (lowerCaseRole === 'employee') return '/employee/dashboard';
    return '/booking/profile';
  };

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);
  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);
  const pathname = location.pathname;
  const isReferralPartnerHome = pathname === '/referral-partner-home';
  const showMinimal =
    pathname === '/working-professional' || pathname === '/entity' || pathname === '/organisation';
  //  Dynamic subscription path
  const subscriptionPath = (() => {
    switch (pathname) {
      case '/working-professional':
        return '/working-professional/subscription-plans';
      case '/entity':
        return '/entity/subscription-plans';
      case '/organisation':
        return '/organisation/subscription-plans';
      default:
        return '/subscription-plans';
    }
  })();
  const [scrolled, setScrolled] = useState(false);
  const isHomePage = pathname === '/';
  const isEventsRoute = pathname === '/events' || pathname.startsWith('/events/');

  useEffect(() => {
    if (!isHomePage) {
      setScrolled(true);
      return;
    }

    setScrolled(window.scrollY > 400);

    const handleScroll = () => {
      setScrolled(window.scrollY > 400);
    };

    window.addEventListener('scroll', handleScroll);

    return () => window.removeEventListener('scroll', handleScroll);
  }, [isHomePage]);

  return (
    <div
      className={`${isHomePage ? (scrolled ? 'fixed' : 'absolute') : 'fixed'
        } inset-x-0 z-50 px-3 sm:px-4 transition-all duration-300 ${scrolled ? 'top-5 md:top-8' : 'top-5 md:top-2'
        }`}
    >
      {scrolled ? (
        <div className="mx-auto w-full max-w-[100%] lg:max-w-7xl rounded-3xl md:rounded-[2.5rem] lg:rounded-[2.5rem] border border-[#0d9488] bg-white/90 shadow-lg">
          <div className="flex h-20 md:h-20 items-center justify-between px-4 md:px-0">
            <Link
              to="/"
              onClick={() => window.scrollTo(0, 0)}
              className="flex items-center gap-2 ml-0 lg:ml-2 xl:ml-8"
              aria-label="WorkLeisure Home"
            >
              <img
                src={SmallLogo}
                name="WL"
                alt="WorkLeisure"
                className="h-12 w-12 md:hidden lg:block md:h-14 md:w-14 object-contain rounded-full"
              />
            </Link>

            <nav className="hidden md:flex items-center gap-3 lg:gap-3 xl:gap-8 text-nowrap md:px-2 xl:px-8 px-0">
              {isReferralPartnerHome ? (
                <>
                  <Link
                    to="/"
                    onClick={() => window.scrollTo(0, 0)}
                    className="md:text-base lg:text-base xl:text-lg font-medium text-black transition-colors duration-200 hover:text-[#0d9488] underline-offset-4 whitespace-nowrap"
                  >
                    Home
                  </Link>
                  <Link
                    className="md:text-base lg:text-base xl:text-lg font-medium text-black transition-colors duration-200 hover:text-[#0d9488] underline-offset-4 whitespace-nowrap"
                    to={isAuthenticated ? getDashboardPath() : "/signin"}
                  >
                    {isAuthenticated ? 'Dashboard' : 'Sign In'}
                  </Link>
                </>
              ) : showMinimal ? (
                <>
                  <Link
                    className="md:text-base lg:text-base xl:text-lg font-medium text-black transition-colors duration-200 hover:text-[#0d9488] underline-offset-4 whitespace-nowrap"
                    to={isAuthenticated ? getDashboardPath() : "/signin"}
                  >
                    {isAuthenticated ? 'Dashboard' : 'Sign In'}
                  </Link>
                  <Link
                    className="md:text-base lg:text-base xl:text-lg font-medium text-black transition-colors duration-200 hover:text-[#0d9488] underline-offset-4 whitespace-nowrap"
                    to={subscriptionPath}
                  >
                    Subscription Plans
                  </Link>
                </>
              ) : (
                <>
                  <Link
                    className="md:text-base lg:text-base xl:text-lg font-medium text-black transition-colors duration-200 hover:text-[#0d9488] underline-offset-4"
                    to="/"
                    onClick={() => window.scrollTo(0, 0)}
                  >
                    Home
                  </Link>
                  <HashLink
                    smooth
                    to="/#about"
                    className="md:text-base lg:text-base xl:text-lg font-medium text-black transition-colors duration-200 hover:text-[#0d9488] underline-offset-4"
                  >
                    About Us
                  </HashLink>
                  <Link
                    className="md:text-base lg:text-base xl:text-lg font-medium text-black transition-colors duration-200 hover:text-[#0d9488] underline-offset-4"
                    to="/contact-us"
                  >
                    Contact Us
                  </Link>

                  <Link
                    className="md:text-base lg:text-base xl:text-lg font-medium underline-offset-4"
                    to="/working-professional/subscription-plans"
                  >
                    Subscription Plans
                  </Link>

                  <div className="relative">
                  <Link
                    className={`group relative inline-flex items-center gap-2 overflow-hidden rounded-lg border border-primary px-2 lg:px-4 py-2 md:text-base lg:text-base xl:text-lg font-medium transition-all duration-300 ${isEventsRoute
                      ? 'border-[#0d9488] bg-[linear-gradient(135deg,#ecfdf5_0%,#ccfbf1_100%)] text-[#0d9488] shadow-[0_10px_24px_rgba(13,148,136,0.18)]'
                      : 'border-[#0d9488]/15 bg-white text-black transition-colors duration-200 hover:text-[#0d9488] hover:border-[#0d9488]  hover:shadow-[0_8px_20px_rgba(13,148,136,0.14)]'
                      }`}
                    to="/events"
                  >
                    <span className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(45,212,191,0.18),transparent_60%)] opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                    <span className="relative">Events</span>
                    <span className="relative h-2.5 w-2.5 rounded-full bg-[#14b8a6]" />
                  </Link>
                  </div>

                  <div className="relative">
                    <Select value={selectedCity} onValueChange={(val) => dispatch(setSelectedCity(val))}>
                      <SelectTrigger className="h-10 border-[#0d9488]/15 bg-white font-semibold text-black hover:text-[#0d9488] focus:ring-0">
  <span className="truncate max-w-[70px]">
    {selectedCity?.length > 6 ? `${selectedCity.slice(0, 6)}...` : selectedCity}
  </span>
</SelectTrigger>
                      <SelectContent className="z-[999999]">
                        {dynamicCities.map(city => (
                          <SelectItem key={city} value={city}>{city}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <Link to="/workspace">
                    <Button className="hidden lg:flex items-center gap-2 px-2 lg:px-4 md:text-base lg:text-base xl:text-lg font-medium border border-[#0d9488]/20 bg-teal-50/50 text-[#0d9488] hover:bg-teal-100 hover:-translate-y-[2px] transition-all duration-300 shadow-sm">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                      </svg>
                      Find Spaces
                    </Button>
                  </Link>

                  <Link to={isAuthenticated ? getDashboardPath() : "/signin"}>
                    <Button className="inline-flex items-center justify-center gap-1 lg:gap-2 px-2 lg:px-5 md:text-base lg:text-base xl:text-lg font-medium hover:shadow-[0_0_12px_2px_rgba(20,184,166,0.8)] hover:-translate-y-[2px] transition-all duration-300 bg-[#0d9488] text-white">
                      {isAuthenticated ? 'Dashboard' : 'Sign In'}
                      <img src={RightArrowWhiteIcon} alt="" className="w-5 h-5 lg:w-8 lg:h-8 shrink-0 object-contain" />
                    </Button>
                  </Link>
                </>
              )}
            </nav>

            <Button
              type="button"
              onClick={() => setOpen(true)}
              className="md:hidden inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#0d9488] focus:outline-none"
              aria-label="Open menu"
              aria-expanded={open}
              aria-controls="mobile-sheet"
            >
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path
                  d="M3 6h18M3 12h18M3 18h18"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
            </Button>
          </div>
        </div>
      ) : (
        <div className="mx-auto w-full max-w-7xl px-0 lg:px-3 rounded-3xl md:rounded-[2.5rem]">
          <div className="flex h-20 md:h-20 items-center justify-between px-0 md:px-0">
            <Link
              to="/"
              onClick={() => window.scrollTo(0, 0)}
              className="flex items-center gap-2 relative right-10 md:right-4 lg:right-6"
              aria-label="WorkLeisure Home"
            >
              <img
                src={Logo}
                name="WL"
                alt="WorkLeisure"
                className="h-[300px] w-[270px] md:hidden xl:block lg:w-[310px] lg:h-[310px] object-contain"
              />
            </Link>

            <nav className="hidden md:flex items-center gap-4 lg:gap-8 text-nowrap md:px-0 lg:px-8 px-0 text-white/90">
              {isReferralPartnerHome ? (
                <>
                  <Link
                    to="/"
                    onClick={() => window.scrollTo(0, 0)}
                    className="md:text-base lg:text-base xl:text-lg font-medium text-black transition-colors duration-200 hover:text-[#0d9488] underline-offset-4 whitespace-nowrap"
                  >
                    Home
                  </Link>
                  <Link
                    className="md:text-base lg:text-base xl:text-lg font-medium text-black transition-colors duration-200 hover:text-[#0d9488] underline-offset-4 whitespace-nowrap"
                    to={isAuthenticated ? getDashboardPath() : "/signin"}
                  >
                    {isAuthenticated ? 'Dashboard' : 'Sign In'}
                  </Link>
                </>
              ) : showMinimal ? (
                <>
                  <Link
                    className="md:text-base lg:text-base xl:text-lg font-medium transition-colors duration-200 hover:text-white underline-offset-4 whitespace-nowrap"
                    to={isAuthenticated ? getDashboardPath() : "/signin"}
                  >
                    {isAuthenticated ? 'Dashboard' : 'Sign In'}
                  </Link>
                  <Link
                    className="md:text-base lg:text-base xl:text-lg font-medium transition-colors duration-200 hover:text-white underline-offset-4 whitespace-nowrap"
                    to={subscriptionPath}
                  >
                    Subscription Plans
                  </Link>
                </>
              ) : (
                <>
                  <Link
                    className="md:text-base lg:text-base xl:text-lg font-medium transition-colors duration-200 hover:text-white underline-offset-4"
                    to="/"
                    onClick={() => window.scrollTo(0, 0)}
                  >
                    Home
                  </Link>
                  <HashLink
                    smooth
                    to="/#about"
                    className="md:text-base lg:text-base xl:text-lg font-medium transition-colors duration-200 hover:text-white underline-offset-4"
                  >
                    About Us
                  </HashLink>   
                  <Link
                    className="md:text-base lg:text-base xl:text-lg font-medium transition-colors duration-200 hover:text-white underline-offset-4"
                    to="/contact-us"
                  >
                    Contact Us
                  </Link>
                  <Link
                    className="md:text-base lg:text-base xl:text-lg font-medium transition-colors duration-200 hover:text-white underline-offset-4"
                    to="/working-professional/subscription-plans"
                  >
                    Subscription Plans
                  </Link>

                  <div className="relative">
                    <Link
                      to="/events"
                      className={`group relative inline-flex items-center gap-2 overflow-hidden rounded-lg border px-4 py-2 md:text-base lg:text-base xl:text-lg font-medium transition-all duration-300 ${isEventsRoute
                        ? 'border-[#0d9488] bg-[linear-gradient(135deg,#ecfdf5_0%,#ccfbf1_100%)] text-[#0d9488] shadow-[0_10px_24px_rgba(13,148,136,0.18)]'
                        : 'border-white/20 bg-white/10 text-white transition-colors duration-200 hover:bg-white/20 hover:border-white/40 hover:shadow-[0_8px_20px_rgba(0,0,0,0.2)]'
                        }`}
                    >
                      <span className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(45,212,191,0.18),transparent_60%)] opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                      <span className="relative">Events</span>
                      <span className="relative h-2.5 w-2.5 rounded-full bg-[#14b8a6]" />
                    </Link>
                  </div>

                  <div className="relative">
                    <Select value={selectedCity} onValueChange={(val) => dispatch(setSelectedCity(val))}>
                      <SelectTrigger className="h-10 border-[#0d9488]/15 bg-white font-semibold text-black hover:text-[#0d9488] focus:ring-0">
  <span className="truncate max-w-[70px]">
    {selectedCity?.length > 6 ? `${selectedCity.slice(0, 6)}...` : selectedCity}
  </span>
</SelectTrigger>
                      <SelectContent className="z-[999999]">
                        {dynamicCities.map(city => (
                          <SelectItem key={city} value={city}>{city}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <Link to={isAuthenticated ? getDashboardPath() : "/signin"}>
                    <Button className="inline-flex items-center justify-center gap-1 lg:gap-2 px-3 md:px-4 lg:px-5 md:text-base lg:text-base xl:text-lg font-medium hover:shadow-[0_0_20px_rgba(20,184,166,0.6)] hover:-translate-y-[2px] transition-all duration-300 bg-teal-500 text-white border border-teal-400/50">
                      {isAuthenticated ? 'Dashboard' : 'Sign In'}
                      <img src={RightArrowWhiteIcon} alt="" className="w-5 h-5 lg:w-8 lg:h-8 shrink-0 object-contain" />
                    </Button>
                  </Link>
                </>
              )}
            </nav>

            <Button
              type="button"
              onClick={() => setOpen(true)}
              className="md:hidden inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/30 text-white hover:bg-white/10 focus:outline-none"
              aria-label="Open menu"
              aria-expanded={open}
              aria-controls="mobile-sheet"
            >
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path
                  d="M3 6h18M3 12h18M3 18h18"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
            </Button>
          </div>
        </div>
      )}

      <div 
        className={`md:hidden fixed inset-0 z-[60] transition-opacity duration-300 ${open ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'} cursor-pointer`}
        aria-hidden="true"
        onClick={() => setOpen(false)}
        style={{ backgroundColor: 'rgba(0,0,0,0.65)' }}
      />
      <aside
        id="mobile-sheet"
        className={`md:hidden fixed inset-y-0 left-0 z-[70] w-[85%] max-w-[360px] transform transition-transform duration-300 ease-out ${open ? 'translate-x-0' : '-translate-x-full'}`}
        role="dialog"
        aria-modal="true"
      >
        <div className="h-full bg-black opacity-85 text-white shadow-2xl flex flex-col">
          <div className="flex flex-col px-6 py-6">
            <div className="flex items-center justify-between">
              <Link
                to="/"
                onClick={() => {
                  window.scrollTo(0, 0);
                  setOpen(false);
                }}
                className="text-base font-semibold"
              >
                Home
              </Link>
              <Button
                onClick={() => setOpen(false)}
                className="h-10 w-10 inline-flex items-center justify-center rounded focus:outline-none"
                aria-label="Close menu"
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path
                    d="M6 6l12 12M18 6L6 18"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                </svg>
              </Button>
            </div>
            {isReferralPartnerHome ? (
              <>
                <Link
                  to="/"
                  onClick={() => {
                    window.scrollTo(0, 0);
                    setOpen(false);
                  }}
                  className="block py-3 text-base font-semibold"
                >
                  Home
                </Link>
                <Link
                  to={isAuthenticated ? getDashboardPath() : "/signin"}
                  onClick={() => setOpen(false)}
                  className="block py-3 text-base font-semibold"
                >
                  {isAuthenticated ? 'Dashboard' : 'Sign In'}
                </Link>
              </>
            ) : showMinimal ? (
              <>
                <Link
                  to={isAuthenticated ? getDashboardPath() : "/signin"}
                  onClick={() => setOpen(false)}
                  className="block py-3 text-base font-semibold"
                >
                  {isAuthenticated ? 'Dashboard' : 'Sign In'}
                </Link>
                <Link
                  to={subscriptionPath}
                  onClick={() => setOpen(false)}
                  className="block py-3 text-base font-semibold"
                >
                  Subscription Plans
                </Link>
              </>
            ) : (
              <>
                <HashLink
                  smooth
                  to="/#about"
                  onClick={() => setOpen(false)}
                  className="block py-3 text-base font-semibold"
                >
                  About Us
                </HashLink>
                <Link
                  to="/contact-us"
                  onClick={() => setOpen(false)}
                  className="block py-3 text-base font-semibold"
                >
                  Contact Us
                </Link>
                <Link
                  to="/working-professional/subscription-plans"
                  onClick={() => setOpen(false)}
                  className="block py-3 text-base font-semibold"
                >
                  Subscription Plans
                </Link>
                <div className="relative">
                  <Link
                    to="/events"
                    onClick={() => setOpen(false)}
                    className={`mt-2 flex items-center justify-between rounded-lg border px-4 py-3 text-base font-semibold transition ring-1 ring-[#14b8a6]/40 animate-[pulse_3s_infinite] ${isEventsRoute
                      ? 'border-[#0d9488] bg-[linear-gradient(135deg,rgba(13,148,136,0.24),rgba(20,184,166,0.08))] text-white shadow-[0_12px_24px_rgba(13,148,136,0.18)]'
                      : 'border-white/15 bg-white/5 text-white hover:border-[#2dd4bf]/40 hover:bg-white/10'
                      }`}
                  >
                    <span>Events</span>

                  </Link>
                </div>
                <Link to={isAuthenticated ? getDashboardPath() : "/signin"}>
                  <Button
                    variant="teal"
                    className="inline-flex items-center justify-center gap-2 px-0 md:text-base lg:text-base xl:text-lg font-medium hover:shadow-[0_0_12px_2px_rgba(20,184,166,0.8)] hover:-translate-y-[2px] transition-all duration-300"
                  >
                    {isAuthenticated ? 'Dashboard' : 'Sign In'}
                    <img src={RightArrowWhiteIcon} alt="" className="h-10 w-6 shrink-0 relative bottom-1.5 object-contain" />
                  </Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </aside>
    </div>
  );
}
