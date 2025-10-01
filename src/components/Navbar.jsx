import React, { useState, useEffect } from 'react';
import { FiExternalLink } from 'react-icons/fi';
import { Link, useNavigate } from 'react-router-dom';
import Logo from '../assets/WL.png';
import { addRole } from '../../src/store/slices/currentUserSlice';
import { useDispatch } from 'react-redux';

function Navbar({
  showHome = true,
  showAboutUs = true,
  showContactUs = true,
  showReferralPartner = false,
  showProfessional = true,
  showSignIn = true,
  showPricing = true,
  showSignINRP = false,
  showSignINProfessional = false,
}) {
  // states====
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [activeNavItem, setActiveNavItem] = useState(null);
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const handleClick = () => {
    navigate('/referralPartnerHome');
  };

  const handleProfessionalClick = () => {
    navigate('/register');
    dispatch(addRole('professional'));
    window.localStorage.setItem('role', 'professional');
  };

  const handleClickable = () => {
    navigate('/');
  };
  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };
  const handleNavItemClick = (item) => {
    setActiveNavItem(item);
  };
  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 50) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  return (
    <div
      className={`flex justify-between items-center px-2 md:px-10 fixed w-full top-0 z-50 transition-colors duration-500 ease-in-out border-b-4 border-teal-700 bg-white h-20`}
      style={{ minHeight: '5rem' }}
    >
      <img
        src={Logo}
        onClick={handleClickable}
        alt="Logo"
        className="w-[20%] h-auto cursor-pointer object-contain"
      />
      {/* <Link to="/" className="hidden lg:block">
        <h1 className="text-2xl font-bold text-teal-800">WorkLeisure</h1>
      </Link>  */}

      <div className="md:hidden">
        <button onClick={toggleMenu} className="text-3xl">
          ☰ {/* Hamburger icon */}
        </button>
      </div>
      <div
        className={`fixed top-0 left-0 h-full w-60 bg-black opacity-85 transition-transform transform ${
          isMenuOpen ? 'translate-x-0' : '-translate-x-full'
        } md:hidden`}
      >
        <nav className="flex flex-col h-full p-4 text-white space-y-0">
          <div className="flex justify-between items-center">
            <Link
              to="/"
              className={`font-medium text-base  p-2 ${
                activeNavItem === 'home' ? 'text-color' : 'text-white'
              }`}
              onClick={() => handleNavItemClick('home')}
            >
              Home
            </Link>
            <button onClick={toggleMenu} className="text-2xl mb-1">
              ×
            </button>
          </div>
          {/* No gap here — starts immediately after Home */}
          {showAboutUs && (
            <a
              href="#about"
              className={`font-medium text-base p-2 ${
                activeNavItem === 'about' ? 'text-color' : 'text-white'
              }`}
              onClick={() => handleNavItemClick('about')}
            >
              About Us
            </a>
          )}
          {showContactUs && (
            <Link
              to="/contact"
              className={`font-medium text-base p-2 ${
                activeNavItem === 'contact' ? 'text-color' : 'text-white'
              }`}
              onClick={() => handleNavItemClick('contact')}
            >
              Contact Us
            </Link>
          )}
          {showPricing && (
            <Link
              to="/contact"
              className={`font-medium text-base p-2 ${
                activeNavItem === 'contact' ? 'text-color' : 'text-white'
              }`}
              onClick={() => handleNavItemClick('contact')}
            >
              Subscription Plans
            </Link>
          )}
          {showSignIn && (
            <Link
              rel="noopener noreferrer"
              className={`font-medium text-base p-2 ${
                activeNavItem === 'signin' ? 'text-color' : 'text-white'
              }`}
              onClick={() => {
                handleNavItemClick('signin');
                dispatch(addRole('entity_manager'));
                if (window.localStorage.getItem('role') === 'referral_partner') {
                  window.localStorage.setItem('role', 'referral_partner');
                } else {
                  window.localStorage.setItem('role', 'entity_manager');
                }
                navigate('/signin');
              }}
            >
              Sign In
            </Link>
          )}
          {showSignINRP && (
            <Link
              rel="noopener noreferrer"
              className={`font-medium text-base p-2 ${
                activeNavItem === 'signin' ? 'text-color' : 'text-white'
              }`}
              onClick={() => {
                handleNavItemClick('signin');
                dispatch(addRole('referral_partner'));
                if (window.localStorage.getItem('role') === 'referral_partner') {
                  window.localStorage.setItem('role', 'referral_partner');
                } else {
                  window.localStorage.setItem('role', 'referral_partner');
                }
                navigate('/signin');
              }}
            >
              Sign In
            </Link>
          )}
          {showSignINProfessional && (
            <Link
              rel="noopener noreferrer"
              className={`font-medium text-base p-2 ${
                activeNavItem === 'signin-professional' ? 'text-color' : 'text-white'
              }`}
              onClick={() => {
                handleNavItemClick('signin-professional');
                dispatch(addRole('professional'));
                window.localStorage.setItem('role', 'professional');
                navigate('/signin');
              }}
            >
              Sign In
            </Link>
          )}

          {/* {showReferralPartner && (
            <div
              className="border-2  border-transparent hover:border-neon-blue hover:shadow-teal-400 cursor-pointer p-2"
              onClick={() => {
                handleClick();
                dispatch(addRole('referral_partner'));
                window.localStorage.setItem('role', 'referral_partner');
              }}
            >
              <Link
                className={` font-medium text-base  flex items-center ${
                  activeNavItem === 'referral' ? 'text-color' : 'text-white'
                }`}
                onClick={() => handleNavItemClick('referral')}
              >
                Referral Partner
                <FiExternalLink size="22px" color="teal" className="ml-2" />
              </Link>
            </div>
          )} */}

          {showProfessional && (
            <div
              className="border-2  border-transparent hover:border-neon-blue hover:shadow-teal-400 cursor-pointer p-2"
              onClick={() => {
                handleProfessionalClick();
                dispatch(addRole('professional'));
                window.localStorage.setItem('role', 'professional');
              }}
            >
              <Link
                className={` font-medium text-base  flex items-center ${
                  activeNavItem === 'professional' ? 'text-color' : 'text-white'
                }`}
                onClick={() => handleNavItemClick('professional')}
              >
                JOIN US 
                <FiExternalLink size="22px" color="teal" className="ml-2" />
              </Link>
            </div>
          )}
        </nav>
      </div>

      <div className="hidden md:flex gap-3 md:gap-6 lg:gap-6">
        {showHome && (
          <Link
            to="/"
            className="font-Montserrat, sans-serif  text-base md:text-sm lg:text-base font-medium flex items-center hover:text-primary hover:scale-110 transition-transform duration-200"
            onClick={() => handleNavItemClick('home')}
          >
            HOME
          </Link>
        )}
        {showAboutUs && (
          <a
            href="#about"
            className="font-Montserrat, sans-serif text-base md:text-sm lg:text-base font-medium flex items-center hover:text-primary hover:scale-110 transition-transform duration-200"
            onClick={() => handleNavItemClick('about')}
          >
            ABOUT US
          </a>
        )}
        {showContactUs && (
          <Link
            to="/contact"
            className="font-Montserrat, sans-serif text-base md:text-sm lg:text-base font-medium flex items-center hover:text-primary hover:scale-110 transition-transform duration-200"
            onClick={() => handleNavItemClick('contact')}
          >
            CONTACT US
          </Link>
        )}
        {showPricing && (
          <Link
            to="/subscription-plans"
            className="font-Montserrat, sans-serif text-base md:text-sm lg:text-base font-medium flex items-center uppercase hover:text-primary hover:scale-110 transition-transform duration-200"
            onClick={() => handleNavItemClick('contact')}
          >
            Subscription Plans
          </Link>
        )}
        {showSignIn && (
          <Link
            rel="noopener noreferrer"
            className="font-Montserrat, sans-serif  text-base md:text-sm lg:text-base font-medium flex items-center text-color hover:cursor-pointer hover:text-primary hover:scale-110 transition-transform duration-200"
            onClick={() => {
              dispatch(addRole('entity_manager'));
              window.localStorage.setItem('role', 'entity_manager');
              navigate('/signin');
            }}
          >
            SIGN IN
          </Link>
        )}
        {showSignINRP && (
          <Link
            rel="noopener noreferrer"
            className="font-Montserrat, sans-serif  text-base font-medium flex items-center text-color hover:cursor-pointer hover:text-primary hover:scale-110 transition-transform duration-200"
            onClick={() => {
              dispatch(addRole('referral_partner'));
              window.localStorage.setItem('role', 'referral_partner');
              navigate('/signin');
            }}
          >
            SIGN IN
          </Link>
        )}
        {showSignINProfessional && (
          <Link
            rel="noopener noreferrer"
            className="font-Montserrat, sans-serif  text-base font-medium flex items-center text-color hover:cursor-pointer hover:text-primary hover:scale-110 transition-transform duration-200"
            onClick={() => {
              dispatch(addRole('professional'));
              window.localStorage.setItem('role', 'professional');
              navigate('/signin');
            }}
          >
            SIGN IN
          </Link>
        )}
      </div>
      <div className="flex gap-3">
        {showReferralPartner && (
          <div
            className="border-2  border-transparent rounded-md font-bold hover:border-neon-blue hover:shadow-teal-400 cursor-pointer"
            onClick={() => {
              handleClick();
              dispatch(addRole('referral_partner'));
              window.localStorage.setItem('role', 'referral_partner');
            }}
          >
            <button className="py-1 xl:py-2 border border-secondary rounded-md bg-primary font-Montserrat, sans-serif  text-base  font-medium flex items-center text-white p-1.5">
              REFERRAL PARTNER
              <FiExternalLink size="22px" color="white" className="ml-2" />
            </button>
          </div>
        )}
        {showProfessional && (
          <div
            className="border-2  border-transparent rounded-md font-bold hover:border-neon-blue hover:shadow-teal-400 cursor-pointer"
            onClick={() => {
              handleProfessionalClick();
              dispatch(addRole('professional'));
              window.localStorage.setItem('role', 'professional');
            }}
          >
            <button className="py-1 xl:py-2 border border-secondary rounded-md bg-primary font-Montserrat, sans-serif  text-base  font-medium flex items-center text-white p-1.5">
              PROFESSIONAL
              <FiExternalLink size="22px" color="white" className="ml-2" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default Navbar;
