import React from "react";
import { FaWhatsapp, FaLinkedin, FaInstagram, FaYoutube } from "react-icons/fa";
import { AiOutlineMail } from "react-icons/ai";
import { FaGooglePlay } from "react-icons/fa6";
import { IoLocationOutline } from "react-icons/io5";
import { MdOutlineCall } from "react-icons/md";

const Footer = () => {
  return (
    <footer className="bg-custom-gradient py-10 px-4">
      <div className="container mx-auto flex flex-wrap justify-between">
        {/* About Us Section */}
        <div className="w-full md:w-1/3 mb-6 md:mb-0">
          <h3 className="text-xl font-semibold mb-4 border-b-2 border-white pb-2 text-white">
            About Us
          </h3>
          <p className="text-base leading-relaxed ml-1 text-white mb-6">
            We are a leading food delivery service bringing your favorite meals
            to you quickly and reliably.
          </p>

          {/* <!-- Google Play Button --> */}
          <a
            href="https://play.google.com/store/games?hl=en_US"
            target="_blank"
            rel="noopener noreferrer"
          >
            <div className="inline-flex items-center bg-black p-2 rounded-lg cursor-pointer">
              <FaGooglePlay className="text-white mr-5 hover:text-black h-7 w-7" />
              <div className="text-left">
                <span className="text-xs text-white block">GET IT ON</span>
                <span className="text-lg font-semibold text-white">
                  Google Play
                </span>
              </div>
            </div>
          </a>
        </div>

        {/* Contact Us Section */}
        <div className="w-full md:w-1/3 mb-6 md:mb-0">
          <h3 className="text-xl font-semibold mb-4 border-b-2 border-white pb-2 text-white">
            Contact Us
          </h3>

          {/* Email Section */}
<p className="flex items-center text-base leading-relaxed mb-2 hover:text-black">
  <AiOutlineMail className="text-white mr-2 hover:text-black" />
  <a
    href="mailto:info@workleisure.in"
    className="underline text-base text-white hover:text-black"
  >
    info@workleisure.in
  </a>
</p>

{/* Phone Section */}
<p className="flex items-center text-base leading-relaxed hover:text-black text-white mb-2">
  <MdOutlineCall className="text-white mr-2 hover:text-black" />
  +91 7877537410
</p>

{/* Address Section */}
<p className="flex items-start text-base leading-relaxed hover:text-black text-white mb-2">
  <IoLocationOutline className="text-white mr-2 text-base hover:text-black mt-1" />
  <span>
    Bhamashah Techno Hub, Sansthan Path,
    <br /> Jhalana Gram, Malviya Nagar,
    <br /> Jaipur, Rajasthan 302017
  </span>
</p>

        </div>

        {/* Follow Us Section */}
        <div className="w-full md:w-1/3 mb-6 md:mb-0">
          <h3 className="text-xl font-semibold mb-4 border-b-2 border-white pb-2 text-white">
            Follow Us
          </h3>
          <div className="flex space-x-4">
            <a
              href="https://whatsapp.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-white hover:text-green-500 transition-transform transform hover:scale-125"
            >
              <FaWhatsapp size={24} />
            </a>
            <a
              href="https://linkedin.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-white hover:text-blue-900 transition-transform transform hover:scale-125"
            >
              <FaLinkedin size={24} />
            </a>
            <a
              href="https://instagram.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-white hover:text-pink-800 transition-transform transform hover:scale-125"
            >
              <FaInstagram size={24} />
            </a>
            <a
              href="https://youtube.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-white hover:text-red-700 transition-transform transform hover:scale-125"
            >
              <FaYoutube size={24} />
            </a>
          </div>
        </div>
      </div>
      <div className="text-center mt-6 border-t border-gray-700 pt-4">
        <p className="text-base text-white">
          &copy; 2024 - Deotech Solutions Pvt. Ltd. All Rights Reserved..
        </p>
      </div>
    </footer>
  );
};

export default Footer;
