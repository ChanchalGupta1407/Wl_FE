import React from 'react';
import { FaInstagram, FaLinkedin, FaWhatsapp, FaYoutube } from 'react-icons/fa';
import { FiMail, FiMapPin, FiPhone } from 'react-icons/fi';
import { useNavigate } from 'react-router-dom';
import Chatbot from './Chatbot';
import Button from './common/Button';

const Footer = () => {
  const navigate = useNavigate();
  return (
    <div>
      <Chatbot />

      <footer className="bg-[#134e4a] text-white hidden lg:block">
        <div className="container mx-auto px-8 py-8 lg:p-12">
          <div className="flex flex-col gap-8 lg:flex-row lg:gap-10 justify-between">
            {/* About Section */}
            <div className="lg:w-1/3">
              <h3 className="text-xl font-bold mb-4">WorkLeisure</h3>
              <p className="text-white mb-4">
                WorkLeisure combines productivity and relaxation in one seamless experience.
                Redefine work-life balance with spaces designed for focus and comfort.
              </p>
              <div className="flex space-x-4 my-6">
                <a
                  href="https://api.whatsapp.com/send/?phone=917877531410"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-[#134e4a] transition-colors duration-200 hover:bg-[#0d9488] border h-10 w-10 rounded-full flex items-center justify-center transition-colors"
                >
                  <FaWhatsapp />
                </a>
                <a
                  href="https://www.linkedin.com/company/workleisure/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-[#134e4a] duration-200 hover:bg-[#0d9488] border h-10 w-10 rounded-full flex items-center justify-center transition-colors"
                >
                  <FaLinkedin />
                </a>
                <a
                  href="https://www.instagram.com/workleisure_"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-[#134e4a] duration-200 hover:bg-[#0d9488] border h-10 w-10 rounded-full flex items-center justify-center transition-colors"
                >
                  <FaInstagram />
                </a>
                <a
                  href="https://www.youtube.com/@DeotechSolutions"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-[#134e4a] duration-200 hover:bg-[#0d9488] border h-10 w-10 rounded-full flex items-center justify-center transition-colors"
                >
                  <FaYoutube />
                </a>
              </div>

              <div className="mt-2">
                <p className="text-sm font-semibold mb-2">Download App Now</p>
                <a
                  href="https://play.google.com/store/apps/details?id=com.deotech.workleisure&pcampaignid=web_share"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-block"
                >
                  <img
                    src="https://workleisure-restaurant-fe.s3.ap-south-1.amazonaws.com/GooglePlayStore.png
 "
                    alt="Get it on Google Play"
                    className="h-12 w-auto"
                  />
                </a>
              </div>
            </div>

            {/* Contact Information */}
            <div className="w-[90%]  lg:w-1/6 ml-2 lg:pl-0">
              <h3 className="text-xl font-bold mb-4">Quick Links</h3>
              <ul className="space-y-1">
                <li>
                  <a
                    className="text-sm font-normal  transition-all duration-300 ease-in-out hover:font-semibold "
                    href="/"
                  >
                    Home
                  </a>
                </li>
                {/* <li>
                <a
                  className="text-sm font-normal  transition-all duration-300 ease-in-out hover:font-semibold "
                  href="/about"
                >
                  About Us
                </a>
              </li> */}

                <li>
                  <a
                    className="text-sm font-normal  transition-all duration-300 ease-in-out hover:font-semibold "
                    href="/working-professional"
                  >
                    Working Professional
                  </a>
                </li>

                <li>
                  <a
                    className="text-sm font-normal  transition-all duration-300 ease-in-out hover:font-semibold "
                    href="/entity"
                  >
                    Entity
                  </a>
                </li>
                <li>
                  <a
                    className="text-sm font-normal  transition-all duration-300 ease-in-out hover:font-semibold "
                    href="#organisation-teaser"
                  >
                    Organisation
                  </a>
                </li>
                <li>
                  <a
                    className="text-sm font-normal  transition-all duration-300 ease-in-out hover:font-semibold "
                    href="/contact-us"
                  >
                    Contact Us
                  </a>
                </li>
                <li>
                  <a
                    className="text-sm font-normal  transition-all duration-300 ease-in-out hover:font-semibold "
                    href="/contact-us"
                  >
                    Refer & Earn
                  </a>
                </li>
              </ul>
            </div>

            {/* Social Media */}
            <div className="lg:w-1/3 ml-2 lg:pl-0">
              <h3 className="text-xl font-bold mb-4">Contact Us</h3>
              <div className="space-y-3">
                <div className="flex items-start gap-4">
                  <FiMapPin className="h-6 w-12 md:w-4 lg:w-9 xl:w-7 text-white " />
                  <p className=" leading-normal">
                    Bhamashah Techno Hub, Sansthan Path, Jhalana Gram, Malviya Nagar, Jaipur,
                    Rajasthan 302017
                  </p>
                </div>

                <div className="flex items-center gap-4">
                  <FiMail className="h-4 w-4 text-white " />
                  <a href="mailto:info@workleisure.in" className="">
                    info@workleisure.in
                  </a>
                </div>

                <div className="flex items-center gap-4">
                  <FiPhone className="h-4 w-4 text-white " />
                  <a href="tel:+917877531410" className="">
                    +91 7877531410
                  </a>
                </div>
              </div>
            </div>
          </div>

          <div className="pt-8 mt-8 border-t border-[#0d9488] text-center text-sm">
            <div className="flex justify-center space-x-6 mb-4">
              <Button
                type="button"
                className="text-white cursor-pointer bg-transparent border-none outline-none"
                onClick={() => navigate('/privacy-policy')}
              >
                Privacy Policy
              </Button>
              <Button
                type="button"
                className="text-white cursor-pointer bg-transparent border-none outline-none"
                onClick={() => navigate('/terms-conditions')}
              >
                Terms & Conditions
              </Button>
            </div>
            <p>© 2026 - Deotech Solutions Pvt. Ltd. All Rights Reserved</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Footer;
