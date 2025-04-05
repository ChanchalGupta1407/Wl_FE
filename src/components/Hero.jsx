import React, { useEffect } from "react";
import { Link } from "react-router-dom";
import { IoArrowForwardSharp } from "react-icons/io5";
import AOS from 'aos';
import 'aos/dist/aos.css';

const Hero = ({ title, description, imageUrl, ctaText, ctaLink }) => {
    useEffect(() => {
      AOS.init();
    }, [])
  return (
    <section className="py-16 px-4 md:py-24 bg-gradient-to-r from-teal-50 to-teal-100">
      <div className="container mx-auto">
        <div className="flex flex-col md:flex-row items-center justify-between">
          <div className="md:w-1/2 mb-10 md:mb-0 md:pr-12" data-aos="fade-right" data-aos-offset="200" data-aos-easing="ease-in-sine" data-aos-duration="1000">
            <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold text-teal-800 mb-6">
              {title}
            </h1>
            <p className="text-gray-700 mb-8 text-lg">
              {description}
            </p>
            <Link href={ctaLink}>
              <div className="inline-flex items-center justify-center gap-2 whitespace-nowrap bg-teal-600 hover:bg-teal-700 text-white px-8 py-3 rounded-md transition-colors font-medium text-lg">
                {ctaText}
                <IoArrowForwardSharp className="ml-2 h-5 w-5" />
              </div>
            </Link>
          </div>
          <div className="md:w-1/2" data-aos="fade-left" data-aos-offset="200" data-aos-easing="ease-in-sine" data-aos-duration="1000">
            <div className="relative">
              <div className="absolute inset-0 bg-teal-600 rounded-lg transform translate-x-4 translate-y-4 opacity-20"></div>
              <img
                src={imageUrl}
                alt="WorkLeisure Space"
                className="relative z-10 rounded-lg shadow-xl w-full"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
