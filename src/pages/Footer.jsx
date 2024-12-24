import { FaWhatsapp, FaLinkedin, FaInstagram, FaYoutube } from "react-icons/fa";
import { AiOutlineMail } from "react-icons/ai";
import { IoLocationOutline } from "react-icons/io5";
import { MdOutlineCall } from "react-icons/md";
import playstore from "../assets/playstore.png";
import { MdOutlinePrivacyTip } from "react-icons/md";
import { useNavigate } from "react-router-dom";
import { FaRegStickyNote } from "react-icons/fa";

const Footer = () => {
  const navigate = useNavigate();
  return (
    <footer className="bg-custom-gradient py-6 px-4 footer">
      <div className="container mx-auto flex flex-wrap justify-between">
        {/* About Us Section */}
        <div className="w-full md:w-1/3 mb-6 md:mb-0">
          <div className="sm:text-left md:text-left text-center">
            <h3 className="text-xl font-semibold mb-9 border-b-2 border-white pb-2 text-center">
              About Us
            </h3>
            <p className="text-base font-Montserrat, sans-serif tracking-normal leading-relaxed ml-1 text-white mb-9 text-left">
              WorkLeisure combines productivity and relaxation in one seamless
              experience. Redefine work-life balance with spaces designed for
              focus and comfort.
            </p>

            {/* <!-- Google Play Button --> */}
            {/* <a
              href="https://play.google.com/store/games?hl=en_US"
              target="_blank"
              rel="noopener noreferrer"
            >
              <div className="inline-flex items-center bg-black p-2 rounded-lg cursor-pointer">
                <img
                  src={playstore}
                  alt="Google Play Icon"
                  className="mr-5 h-8 w-8"
                />
                <div className="text-left">
                  <span className="text-xs text-white block">GET IT ON</span>
                  <span className="text-lg font-semibold text-white">
                    Google Play
                  </span>
                </div>
              </div>
            </a> */}
          </div>
        </div>

        {/* Contact Us Section */}
        <div className="w-full md:w-1/3 mb-6 md:mb-0">
          <h3 className="text-xl font-semibold mb-9 border-b-2 border-white pb-2 text-white text-center">
            Contact Us
          </h3>

          <div className="flex flex-col gap-6 items-center">
            {/* Email Section */}
            <div className="flex items-center text-white hover:text-black transition-colors">
              <AiOutlineMail size={20} className="mr-2" />
              <a
                href="mailto:info@workleisure.in"
                className="underline font-Montserrat, sans-serif text-lg"
              >
                info@workleisure.in
              </a>
            </div>

            {/* Address Section */}
            <address className="not-italic text-center text-white hover:text-black transition-colors">
              <IoLocationOutline size={20} className="mr-2 inline-block" />
              <span className="font-Montserrat, sans-serif text-base">
                Bhamashah Techno Hub, Sansthan Path,
                <br />
                Jhalana Gram, Malviya Nagar,
                <br />
                Jaipur, Rajasthan 302017
              </span>
            </address>

            {/* Phone Section */}
            <div className="flex items-center text-white hover:text-black transition-colors">
              <MdOutlineCall size={20} className="mr-2" />
              <a href="tel:+917877537410" className="font-sans text-lg">
                +91 7877537410
              </a>
            </div>
          </div>
        </div>

        {/* Follow Us Section */}
        <div className="w-full md:w-1/3 mb-6 md:mb-0">
          <h3 className="text-xl font-semibold mb-9 border-b-2 border-white pb-2 text-center ">
            Follow Us
          </h3>
          <div className="flex flex-wrap gap-5 justify-center ">
            <a
              href="https://whatsapp.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-white hover:text-green-400 transition-transform transform hover:scale-125"
            >
              <FaWhatsapp size={30} />
            </a>
            <a
              href="https://linkedin.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-white hover:text-[#0A66C2] transition-transform transform hover:scale-125"
            >
              <FaLinkedin size={30} />
            </a>
            <a
              href="https://instagram.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-white hover:text-[#FE285E] transition-transform transform hover:scale-125"
            >
              <FaInstagram size={30} />
            </a>
            <a
              href="https://youtube.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-white hover:text-red-900 transition-transform transform hover:scale-125"
            >
              <FaYoutube size={30} />
            </a>
          </div>
        </div>
      </div>

      <div className="text-center mt-6 border-t border-white pt-4 ">
        <div className="flex justify-center">
          <div className="flex justify-between ">
            <div className="flex justify-center mr-2 hover:cursor-pointer hover:text-black" onClick={() => navigate("/privacy_policy")}>
              <div className="flex items-center mr-1">
                <MdOutlinePrivacyTip />
              </div>
              Privacy Policy
            </div>
            <div className="flex justify-center hover:cursor-pointer hover:text-black" onClick={() => navigate("/terms_conditions")}>
              <div className="flex items-center mr-1">
                <FaRegStickyNote />
              </div>
              Terms & Conditions
            </div>
          </div>

        </div>

        <p className="text-lg font-Montserrat, sans-serif ">
          &copy; 2024 - Deotech Solutions Pvt. Ltd. All Rights Reserved
        </p>
      </div>
    </footer>
  );
};

export default Footer;
