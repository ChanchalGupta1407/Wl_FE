import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';

import { HashLink } from 'react-router-hash-link';
import Button from './common/Button';

import Logo from '../../public/WL.webp';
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

  return (
    <div className="fixed inset-x-0 top-5 md:top-8 z-50 px-3 sm:px-4">
      <div className="mx-auto w-full max-w-6xl rounded-3xl md:rounded-[2.5rem] border border-white/60 bg-[#FFFFFFE5] shadow-lg">
        <div className="flex h-20 md:h-20 items-center justify-between px-4 md:px-0">
          <Link
            to="/"
            onClick={() => window.scrollTo(0, 0)}
            className="flex items-center gap-2 relative right-10 md:relative md:right-4 lg:relative lg:right-6"
            aria-label="WorkLeisure Home"
          >
            <img
              src={Logo}
              name="WL"
              alt="WorkLeisure"
              className="h-[300px] w-[270px] md:w-[310px] md:h-[310px] lg:w-[310px] lg:h-[310px] object-contain"
            />
          </Link>

          <nav className="hidden md:flex items-center gap-8 text-nowrap md:px-6 lg:px-8 px-0">
            {isReferralPartnerHome ? (
              <>
                <Link
                  to="/"
                  onClick={() => window.scrollTo(0, 0)}
                  className="md:text-lg lg:text-lg font-medium hover:text-teal-600 underline-offset-4 whitespace-nowrap"
                >
                  Home
                </Link>

                <Link
                  className="md:text-lg lg:text-lg font-medium hover:text-teal-600 underline-offset-4 whitespace-nowrap"
                  to="/signin"
                >
                  Sign In
                </Link>
              </>
            ) : showMinimal ? (
              <>
                <Link
                  className="md:text-lg lg:text-lg font-medium hover:text-teal-600 underline-offset-4 whitespace-nowrap"
                  to="/signin"
                >
                  Sign In
                </Link>
                <Link
                  className="md:text-lg lg:text-lg font-medium hover:text-teal-600 underline-offset-4 whitespace-nowrap"
                  to={subscriptionPath}
                >
                  Subscription Plans
                </Link>
              </>
            ) : (
              <>
                <Link
                  className="md:text-lg lg:text-lg font-medium hover:text-teal-600 underline-offset-4"
                  to="/"
                  onClick={() => window.scrollTo(0, 0)}
                >
                  Home
                </Link>
                <HashLink
                  smooth
                  to="/#about"
                  className="md:text-lg lg:text-lg font-medium hover:text-teal-600 underline-offset-4"
                >
                  About Us
                </HashLink>

                <Link
                  className="md:text-lg lg:text-lg font-medium hover:text-teal-600 underline-offset-4"
                  to="/contact-us"
                >
                  Contact Us
                </Link>
                {/* <Link
                  className="md:text-lg lg:text-lg font-medium hover:text-teal-600 underline-offset-4 whitespace-nowrap"
                  to="/subscription-plans"
                >
                  Subscription Plan
                </Link> */}
                <Link to="/referral-partner-home">
                  <Button
                    variant="teal"
                    bgColor="bg-teal-600"
                    textColor="text-white"
                    className="flex gap-2 px-4 md:text-lg lg:text-lg font-medium hover:shadow-[0_0_12px_2px_rgba(20,184,166,0.8)] hover:-translate-y-[2px] transition-all duration-300"
                  >
                    Refer & Earn
                    <Icon name="MousePointerWhite" className="w-8 h-8" fill-white />
                  </Button>
                </Link>
              </>
            )}
          </nav>

          <Button
            type="button"
            onClick={() => setOpen(true)}
            className="md:hidden inline-flex h-10 w-10 items-center justify-center rounded-full border border-gray-200 focus:outline-none"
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

      <div
        className={`md:hidden fixed inset-0 z-[60] transition-opacity duration-300 ${open ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}
        aria-hidden="true"
        onClick={() => setOpen(false)}
        style={{ backgroundColor: 'rgba(0,0,0,0.65)' }}
      />

      <aside
        id="mobile-sheet"
        className={`md:hidden fixed inset-y-0 left-0 z-[70] w-[65%] max-w-[320px] transform transition-transform duration-300 ease-out ${open ? 'translate-x-0' : '-translate-x-full'}`}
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
                  to="/subscription-plans"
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
                {/* <Link
                  to="/subscription-plans"
                  onClick={() => setOpen(false)}
                  className="block py-3 text-base font-semibold"
                >
                  Subscription Plans
                </Link> */}
                <Link to="/referral-partner-home">
                  <Button
                    variant="teal"
                    className="flex gap-2 px-4 md:text-lg lg:text-lg font-medium hover:shadow-[0_0_12px_2px_rgba(20,184,166,0.8)] hover:-translate-y-[2px] transition-all duration-300"
                  >
                    Refer & Earn
                    <Icon name="MousePointer" className="h-10 w-6" />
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
