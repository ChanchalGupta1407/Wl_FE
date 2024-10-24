import React, { useState, useEffect } from "react";
import { HiMiniCursorArrowRays } from "react-icons/hi2";
import { GiClick } from "react-icons/gi";
import { GoStarFill } from "react-icons/go";
import { FiExternalLink } from "react-icons/fi";
// import { Link } from 'react-router-dom';
import Logo from "../assets/Logo.png";
import { useNavigate } from "react-router-dom";

function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const navigate = useNavigate();
  const handleClick = () => {
    navigate("/underConstruction");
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
      className={`flex justify-between items-center px-10 pb-3 pt-2 sticky top-0 z-50 transition-colors duration-500 ease-in-out ${
        isScrolled ? "bg-white z-20" : "bg-transparent z-20"
      }`}
    >
      <img
        className="w-[8vw] h-[14vh] object-cover overflow-hidden"
        src={Logo}
        alt="Logo"
      />
      <div>
        <div className={`flex gap-8 `}>
          <a
            href="#about"
            className="font-bold text-lg ml-1 mt-2 flex items-center"
          >
            About Us
          </a>
          <a
            href="#footer"
            className="font-bold text-lg ml-1 mt-2 flex items-center"
          >
            Contact Us
          </a>
          <a
            rel="noopener noreferrer"
            className="font-bold text-lg ml-1 mt-2 flex items-center text-teal-500 hover:cursor-pointer"
            onClick={() => navigate("/signin")}
          >
            Sign In
          </a>
          {/* <div className='relative group ml-1 mt-2 flex items-center'> */}
          {/* <a href="#footer">
            <GoStarFill size="35px" color='yellow' style={{ filter: 'drop-shadow(0 0 10px yellow)' }} className='animate-spin-y' />
          </a>
          <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 translate-y-full bg-black text-white text-xs rounded py-1 px-2 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer duration-300 w-52">
            Become a Referral Partner
          </div> */}
          <div
            className=" border-[4px] border-transparent border-double hover:border-neon-blue hover:shadow-neon-blue hover:cursor-pointer"
            onClick={handleClick}
          >
            <a className="font-bold text-lg ml-1 mt-2 flex items-center text-teal-500 p-2 ">
              {/* <HiMiniCursorArrowRays size="25px" color='yellow' className='mr-2'/> */}
              Referral Partner {"   "}
              <FiExternalLink size="22px" color="teal" className="ml-2" />
              {/* <GoStarFill size="25px" color='yellow' style={{ filter: 'drop-shadow(0 0 10px yellow)' }} className='animate-spin-y ml-2' /> */}
            </a>
          </div>

          {/* </div> */}
        </div>
      </div>
    </div>
  );
}

export default Navbar;
