import React from "react";
import { Link } from "react-router-dom";
import { IoArrowForwardSharp } from "react-icons/io5";
import { FiTarget } from "react-icons/fi";
import { LuLightbulb } from "react-icons/lu";

const Vision = () => {
  return (
    <section className="py-10 px-4 bg-gradient-to-b from-white to-teal-50 overflow-hidden">
      <div className="container mx-auto">
        <div className="flex flex-col md:flex-row items-center gap-12">
          <div className="md:w-1/2 relative">
            <div className="absolute -left-8 -top-8 w-64 h-64 bg-teal-100 rounded-full opacity-50 animate-pulse"></div>
            <div className="absolute -right-8 -bottom-8 w-40 h-40 bg-teal-200 rounded-full opacity-30"></div>
            <div className="relative z-10 bg-white p-6 rounded-xl shadow-xl transform transition-all duration-700 hover:rotate-1 hover:scale-105">
              <div className="absolute right-2 xl:-right-4 -top-4 bg-teal-500 text-white p-3 lg:p-4 rounded-full">
                <LuLightbulb className="h-4 w-4 xl:h-8 xl:w-8" />
              </div>
              <h2 className="text-xl md:text-xl lg:text-2xl xl:text-3xl font-bold mb-6 text-teal-800">
                Our Vision
              </h2>
              <p className="text-gray-600 mb-8 leading-relaxed">
                To transform the way professionals work by creating a seamless
                blend of productivity and leisure, enabling a balanced lifestyle
                that enhances creativity and well-being while maximizing output.
              </p>
              <div className="flex items-center text-teal-600 font-medium">
                <FiTarget className="h-5 w-5 mr-4" />
                <span className="text-sm lg:text-base">
                  Setting new standards for the future of work
                </span>
              </div>
            </div>
          </div>
          <div className="md:w-1/2">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-gradient-to-br from-teal-500 to-teal-700 text-white p-6 rounded-xl shadow-lg transform transition-all duration-500 hover:shadow-xl hover:scale-105">
                <h3 className="text-base xl:text-xl font-bold mb-3">
                  Innovation
                </h3>
                <p className="text-teal-50">
                  Pioneering new work-leisure integration solutions
                </p>
              </div>
              <div className="bg-white p-6 rounded-xl shadow-lg transform transition-all duration-500 hover:shadow-xl hover:scale-105 border-l-4 border-teal-500">
                <h3 className="text-base xl:text-xl font-bold mb-3 text-teal-800">
                  Flexibility
                </h3>
                <p className="text-gray-600">
                  Adapting to changing work environments and needs
                </p>
              </div>
              <div className="bg-white p-6 rounded-xl shadow-lg transform transition-all duration-500 hover:shadow-xl hover:scale-105 border-l-4 border-teal-500">
                <h3 className="text-base xl:text-xl font-bold mb-3 text-teal-800">
                  Community
                </h3>
                <p className="text-gray-600">
                  Building networks of like-minded professionals
                </p>
              </div>
              <div className="bg-gradient-to-br from-teal-500 to-teal-700 text-white p-6 rounded-xl shadow-lg transform transition-all duration-500 hover:shadow-xl hover:scale-105">
                <h3 className="text-base xl:text-xl font-bold mb-3">
                  Sustainability
                </h3>
                <p className="text-teal-50">
                  Creating long-term value for all stakeholders
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Vision;
