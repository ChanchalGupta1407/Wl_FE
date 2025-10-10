import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import Logo from '../assets/WL.png';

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
  const showMinimal =
    pathname === '/workingProfessionalHome' ||
    pathname === '/Entity/Home' ||
    pathname === '/startupHome';

     // 🧠 Dynamic subscription path
  const subscriptionPath = (() => {
    switch (pathname) {
      case "/workingProfessionalHome":
        return "/workingProfessionalHome/subscription-plans";
      case "/Entity/Home":
        return "/Entity/Home/subscription-plans";
      case "/startupHome":
        return "/startupHome/subscription-plans";
      default:
        return "/subscription-plans";
    }
  })();

  return (
    <div className="fixed inset-x-0 top-5 md:top-8 z-50 px-3 sm:px-4">
      <div className="mx-auto w-full max-w-6xl rounded-3xl md:rounded-[2.5rem] border border-white/60 bg-[#FFFFFFE5] shadow-lg">
        <div className="flex h-20 md:h-20 items-center justify-between px-4 md:px-0">
          <Link
            to="/"
            className="flex items-center gap-2 relative right-10 md:relative md:right-4 lg:relative lg:right-6"
            aria-label="WorkLeisure Home"
          >
            <img
              src={Logo}
              alt="WorkLeisure"
              className="h-[300px] w-[270px] md:w-[310px] md:h-[310px] lg:w-[310px] lg:h-[310px] object-contain"
            />
          </Link>

          <nav className="hidden md:flex items-center gap-8 text-nowrap md:px-6 lg:px-8 px-0">
            {showMinimal ? (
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
                >
                  Home
                </Link>
                <Link
                  className="md:text-lg lg:text-lg font-medium hover:text-teal-600 underline-offset-4"
                  to="/#about"
                >
                  About Us
                </Link>
                <Link
                  className="md:text-lg lg:text-lg font-medium hover:text-teal-600 underline-offset-4"
                  to="/contact"
                >
                  Contact Us
                </Link>
                {/* <Link
                  className="md:text-lg lg:text-lg font-medium hover:text-teal-600 underline-offset-4 whitespace-nowrap"
                  to="/subscription-plans"
                >
                  Subscription Plan
                </Link> */}
              </>
            )}
          </nav>

          <button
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
          </button>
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
        className={`md:hidden fixed inset-y-0 left-0 z-[70] w-[78%] max-w-[320px] transform transition-transform duration-300 ease-out ${open ? 'translate-x-0' : '-translate-x-full'}`}
        role="dialog"
        aria-modal="true"
      >
        <div className="h-full bg-black opacity-85 text-white shadow-2xl flex flex-col">
          <div className="flex flex-col px-6 py-6">
            <div className="flex items-center justify-between">
              <span className="text-base font-semibold">Menu</span>
              <button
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
              </button>
            </div>

            {showMinimal ? (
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
                <Link
                  to="/"
                  onClick={() => setOpen(false)}
                  className="block py-3 text-base font-semibold"
                >
                  Home
                </Link>
                <Link
                  to="/#about"
                  onClick={() => setOpen(false)}
                  className="block py-3 text-base font-semibold"
                >
                  About Us
                </Link>
                <Link
                  to="/contact"
                  onClick={() => setOpen(false)}
                  className="block py-3 text-base font-semibold"
                >
                  Contact Us
                </Link>
                <Link
                  to="/subscription-plans"
                  onClick={() => setOpen(false)}
                  className="block py-3 text-base font-semibold"
                >
                  Subscription Plans
                </Link>
              </>
            )}
          </div>
        </div>
      </aside>
    </div>
  );
}
