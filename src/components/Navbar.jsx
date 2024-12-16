import React, { useState, useEffect } from "react";
import { FiExternalLink } from "react-icons/fi";
import { useNavigate } from "react-router-dom";
import Logo from "../assets/Logo.png";
import { addRole } from "../services/Restaurant Manager/Restaurants/restaurantSlice";
import { useDispatch } from "react-redux";

function Navbar({
  showHome = true,
  showAboutUs = true,
  showContactUs = true,
  showReferralPartner = true,
}) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [activeNavItem, setActiveNavItem] = useState(null);
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const handleClick = () => {
    navigate("/referralPartnerHome");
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

    window.addEventListener("scroll", handleScroll);

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  return (
    <div
      className={`flex justify-between items-center px-2 md:px-10 pb-3 pt-2 sticky top-0 z-50 transition-colors duration-500 ease-in-out ${
        isScrolled ? "bg-white z-20" : "bg-transparent z-20"
      }`}
    >
      <img
        className="h-[8vh] sm:h-[8vh] md:h-[8vh] lg:h-[10vh] xl:h-[10vh] 2xl:h-[10vh] md:ml-0 md:scale-150"
        src={Logo}
        alt="Logo"
      />
      <div className="md:hidden">
        <button onClick={toggleMenu} className="text-3xl">
          ☰ {/* Hamburger icon */}
        </button>
      </div>
      <div
        className={`fixed top-0 left-0 h-full w-64 bg-black opacity-85 transition-transform transform ${
          isMenuOpen ? "translate-x-0" : "-translate-x-full"
        } md:hidden`}
      >
        <nav className="flex flex-col p-4">
          {showHome && (
            <a
              href="/"
              className={`font-bold text-lg p-2 ${
                activeNavItem === "home" ? "text-color" : "text-white"
              }`}
              onClick={() => handleNavItemClick("home")}
            >
              Home
            </a>
          )}
          {showAboutUs && (
            <a
              href="#about"
              className={`font-bold text-lg p-2 ${
                activeNavItem === "about" ? "text-color" : "text-white"
              }`}
              onClick={() => handleNavItemClick("about")}
            >
              About Us
            </a>
          )}
          {showContactUs && (
            <a
              href="#footer"
              className={`font-bold text-lg p-2 ${
                activeNavItem === "footer" ? "text-color" : "text-white"
              }`}
              onClick={() => handleNavItemClick("footer")}
            >
              Contact Us
            </a>
          )}
          <a
            rel="noopener noreferrer"
            className={`font-bold text-lg p-2 ${
              activeNavItem === "signin" ? "text-color" : "text-white"
            }`}
            onClick={() => {
              handleNavItemClick("signin");
              dispatch(addRole("restaurant_manager"));
              window.localStorage.setItem("role", "restaurant_manager");
              navigate("/signin");
            }}
          >
            Sign In
          </a>
          {showReferralPartner && (
            <div
              className="border-2 border-transparent hover:border-neon-blue hover:shadow-neon-blue cursor-pointer p-2"
              onClick={() => {
                handleClick();
                dispatch(addRole("referral_partner"));
                window.localStorage.setItem("role", "referral_partner");
              }}
            >
              <a
                className={`font-bold text-lg flex items-center ${
                  activeNavItem === "referral" ? "text-color" : "text-white"
                }`}
                onClick={() => handleNavItemClick("referral")}
              >
                Referral Partner
                <FiExternalLink size="22px" color="teal" className="ml-2" />
              </a>
            </div>
          )}
        </nav>
      </div>
      <div className="hidden md:flex gap-3 md:gap-4">
        {showHome && (
          <a
            href="/"
            className="font-serif text-lg xl:text-lg flex items-center"
          >
            HOME
          </a>
        )}
        {showAboutUs && (
          <a
            href="#about"
            className="font-serif text-lg xl:text-lg flex items-center"
          >
            ABOUT US
          </a>
        )}
        {showContactUs && (
          <a
            href="#footer"
            className="font-serif text-lg xl:text-lg flex items-center"
          >
            CONTACT US
          </a>
        )}
        <a
          rel="noopener noreferrer"
          className="font-serif text-lg xl:text-lg flex items-center text-color hover:cursor-pointer"
          onClick={() => {
            dispatch(addRole("restaurant_manager"));
            window.localStorage.setItem("role", "restaurant_manager");
            navigate("/signin");
          }}
        >
          SIGN IN
        </a>
        {showReferralPartner && (
          <div
            className="border-2 border-transparent hover:border-neon-blue hover:shadow-neon-blue cursor-pointer"
            onClick={() => {
              handleClick();
              dispatch(addRole("referral_partner"));
              window.localStorage.setItem("role", "referral_partner");
            }}
          >
            <button className="font-serif text-lg xl:text-lg flex items-center text-white sidebar-background p-1">
              REFERRAL PARTNER
              <FiExternalLink size="22px" color="white" className="ml-2" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default Navbar;
