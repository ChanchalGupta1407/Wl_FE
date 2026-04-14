import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { HashLink } from 'react-router-hash-link';
import Button from './common/Button';
import Logo from '../../public/latestLogo.webp';
import Icon from './Icon/Icon';
export default function Navbar() {
  const [open, setOpen] = useState(false);
  const location = useLocation();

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
        <div className="mx-auto w-full max-w-6xl rounded-3xl md:rounded-[2.5rem] border border-[#0d9488] bg-white/90 shadow-lg">
          <div className="flex h-20 md:h-20 items-center justify-between px-4 md:px-0">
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
                className="h-[300px] w-[270px] md:w-[310px] md:h-[310px] lg:w-[310px] lg:h-[310px] object-contain"
              />
            </Link>

            <nav className="hidden md:flex items-center gap-8 text-nowrap md:px-10 lg:px-8 px-0">
              {isReferralPartnerHome ? (
                <>
                  <Link
                    to="/"
                    onClick={() => window.scrollTo(0, 0)}
                    className="md:text-lg lg:text-lg font-medium text-black transition-colors duration-200 hover:text-[#0d9488] underline-offset-4 whitespace-nowrap"
                  >
                    Home
                  </Link>
                  <Link
                    className="md:text-lg lg:text-lg font-medium text-black transition-colors duration-200 hover:text-[#0d9488] underline-offset-4 whitespace-nowrap"
                    to="/signin"
                  >
                    Sign In
                  </Link>
                </>
              ) : showMinimal ? (
                <>
                  <Link
                    className="md:text-lg lg:text-lg font-medium text-black transition-colors duration-200 hover:text-[#0d9488] underline-offset-4 whitespace-nowrap"
                    to="/signin"
                  >
                    Sign In
                  </Link>
                  <Link
                    className="md:text-lg lg:text-lg font-medium text-black transition-colors duration-200 hover:text-[#0d9488] underline-offset-4 whitespace-nowrap"
                    to={subscriptionPath}
                  >
                    Subscription Plans
                  </Link>
                </>
              ) : (
                <>
                  <Link
                    className="md:text-lg lg:text-lg font-medium text-black transition-colors duration-200 hover:text-[#0d9488] underline-offset-4"
                    to="/"
                    onClick={() => window.scrollTo(0, 0)}
                  >
                    Home
                  </Link>
                  <HashLink
                    smooth
                    to="/#about"
                    className="md:text-lg lg:text-lg font-medium text-black transition-colors duration-200 hover:text-[#0d9488] underline-offset-4"
                  >
                    About Us
                  </HashLink>
                  <Link
                    className="md:text-lg lg:text-lg font-medium text-black transition-colors duration-200 hover:text-[#0d9488] underline-offset-4"
                    to="/contact-us"
                  >
                    Contact Us
                  </Link>

                  <Link
                    className="md:text-lg lg:text-lg font-medium underline-offset-4"
                    to="/working-professional/subscription-plans"
                  >
                    Subscription Plans
                  </Link>

                  <div className="relative">
                    <div className="absolute -top-3 -right-2 z-20 flex">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-60"></span>
                      <span className="relative flex px-2 py-0.5 items-center justify-center rounded-full bg-gradient-to-r from-red-500 to-rose-500 text-[10px] font-black tracking-widest text-white shadow-md pointer-events-none">
                        NEW 🔥
                      </span>
                    </div>
                  <Link
                    className={`group relative inline-flex items-center gap-2 overflow-hidden rounded-lg border border-primary px-4 py-2 md:text-lg lg:text-lg font-medium transition-all duration-300 ${isEventsRoute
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

                  <Link to="/register">
                    <Button className="flex gap-2 md:px-10 lg:px-4 md:text-lg lg:text-lg font-medium hover:shadow-[0_0_12px_2px_rgba(20,184,166,0.8)] hover:-translate-y-[2px] transition-all duration-300 bg-[#0d9488] text-white">
                      Register
                      <Icon name="RightArrowWhite" className="w-8 h-8 fill-white" />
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
                className="h-[300px] w-[270px] md:w-[310px] md:h-[310px] lg:w-[310px] lg:h-[310px] object-contain"
              />
            </Link>

            <nav className="hidden md:flex items-center gap-8 text-nowrap md:px-10 lg:px-8 px-0 text-white">
              {isReferralPartnerHome ? (
                <>
                  <Link
                    to="/"
                    onClick={() => window.scrollTo(0, 0)}
                    className="md:text-lg lg:text-lg font-medium text-white underline-offset-4 whitespace-nowrap"
                  >
                    Home
                  </Link>
                  <Link
                    className="md:text-lg lg:text-lg font-medium text-white underline-offset-4 whitespace-nowrap"
                    to="/signin"
                  >
                    Sign In
                  </Link>
                </>
              ) : showMinimal ? (
                <>
                  <Link
                    className="md:text-lg lg:text-lg font-medium text-white underline-offset-4 whitespace-nowrap"
                    to="/signin"
                  >
                    Sign In
                  </Link>
                  <Link
                    className="md:text-lg lg:text-lg font-medium text-white underline-offset-4 whitespace-nowrap"
                    to={subscriptionPath}
                  >
                    Subscription Plans
                  </Link>
                </>
              ) : (
                <>
                  <Link
                    className="md:text-lg lg:text-lg font-medium underline-offset-4"
                    to="/"
                    onClick={() => window.scrollTo(0, 0)}
                  >
                    Home
                  </Link>
                  <HashLink
                    smooth
                    to="/#about"
                    className="md:text-lg lg:text-lg font-medium underline-offset-4"
                  >
                    About Us
                  </HashLink>
                  <Link
                    className="md:text-lg lg:text-lg font-medium underline-offset-4"
                    to="/contact-us"
                  >
                    Contact Us
                  </Link>
                  <Link
                    className="md:text-lg lg:text-lg font-medium underline-offset-4"
                    to="/working-professional/subscription-plans"
                  >
                    Subscription Plans
                  </Link>

                  <div className="relative">
                    <div className="absolute -top-3 -right-2 z-20 flex">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-60"></span>
                      <span className="relative flex px-2 py-0.5 items-center justify-center rounded-full bg-gradient-to-r from-red-500 to-rose-500 text-[10px] font-black tracking-widest text-white shadow-md pointer-events-none">
                        NEW 🔥
                      </span>
                    </div>
                    <Link
                      to="/events"
                      className={`group relative inline-flex items-center gap-2 overflow-hidden rounded-lg border px-5 py-1 md:text-lg lg:text-lg font-medium transition-all duration-300 ring-2 ring-white/50 ring-offset-2 ring-offset-primary animate-[pulse_3s_infinite] ${isEventsRoute
                        ? 'border-white/70 bg-white text-[#0d9488] shadow-[0_14px_28px_rgba(15,23,42,0.2)]'
                        : 'border-white/25 bg-white/10 text-white hover:border-white/55 hover:bg-white/16'
                        }`}
                    >
                      <span className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.22),transparent_60%)] opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                      <span className="relative">Events</span>
                      {/* <Icon name="RightArrowWhite" className="w-8 h-8 fill-white" /> */}

                    </Link>
                  </div>

                  <Link to="/register">
                    <Button className="flex gap-2 md:px-9 lg:px-4 md:text-lg lg:text-lg font-medium hover:shadow-[0_0_12px_2px_rgba(20,184,166,0.8)] hover:-translate-y-[2px] transition-all duration-300 bg-[#0d9488]">
                      Register
                      <Icon name="RightArrowWhite" className="w-8 h-8 fill-white" />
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
                  stroke="#FFFFFF"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
            </Button>
          </div>
        </div>
      )}

      <div
        className={`md:hidden fixed inset-0 z-[60] transition-opacity duration-300 ${open ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}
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
                  to="/signin"
                  onClick={() => setOpen(false)}
                  className="block py-3 text-base font-semibold"
                >
                  Sign In
                </Link>
              </>
            ) : showMinimal ? (
              <>
                <Link
                  to="/signin"
                  onClick={() => setOpen(false)}
                  className="block py-3 text-base font-semibold"
                >
                  Sign In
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
                  <div className="absolute -top-1 -right-1 z-20 flex">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-60"></span>
                    <span className="relative flex px-2 py-0.5 items-center justify-center rounded-full bg-gradient-to-r from-red-500 to-rose-500 text-[10px] font-black tracking-widest text-white shadow-md pointer-events-none">
                      NEW 🔥
                    </span>
                  </div>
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
                <Link to="/signin">
                  <Button
                    variant="teal"
                    className="flex gap-2 px-0 md:text-lg lg:text-lg font-medium hover:shadow-[0_0_12px_2px_rgba(20,184,166,0.8)] hover:-translate-y-[2px] transition-all duration-300"
                  >
                    Sign In
                    <Icon name="RightArrowWhite" className="h-10 w-6 relative bottom-1.5" />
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
