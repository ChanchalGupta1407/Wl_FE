import React from 'react';
import { LuCheck } from 'react-icons/lu';
import Icon from '../components/Icon/Icon';

const WhatWeDo = () => {
  const services = [
    {
      iconName: 'WorkspaceTransformation',
      title: 'Workspace Transformation',
      description:
        'We transform cafes, hotels, and other venues into productive workspaces with all essential amenities.',
    },
    {
      iconName: 'BusinessNetworking',
      title: 'Business Networking',
      description:
        'Connect with like-minded professionals and expand your business network while working.',
    },
    {
      iconName: 'LeisureIntegration',
      title: 'Leisure Integration',
      description:
        'Balance work with leisure activities seamlessly integrated into your daily schedule.',
    },
    {
      iconName: 'RevenueEnhancement',
      title: 'Revenue Enhancement',
      description:
        'Help venue owners increase their revenue by attracting remote workers during off-peak hours.',
    },
  ];

  const benefits = [
    'Increased productivity in inspiring environments',
    'Work-life balance through integrated leisure options',
    'Community building and networking opportunities',
    'Cost-effective alternative to traditional office spaces',
    'Flexible scheduling and convenient locations',
    'Enhanced focus and reduced distractions',
    'Access to professional amenities and services',
  ];

  return (
    <section className="py-10 px-4 bg-gradient-to-b from-white to-[#f0fdfa] overflow-hidden" id="whatWeDo">
      <div className="container mx-auto">
        <div className="text-center mb-16 fade-in">
          <h2 className="text-lg md:text-xl lg:text-2xl xl:text-3xl font-bold mb-4 text-[#0d9488]">
            What We Do
          </h2>
          <div className="w-24 h-1 bg-[#0d9488] mx-auto mb-8"></div>
          <p className="text-base md:text-lg lg:text-xl text-gray-600 max-w-3xl mx-auto">
            We create perfect synergies between work and leisure, transforming conventional venues
            into productive workspaces that benefit both professionals and venue owners.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8 mb-16">
          {services.map((service, index) => (
            <div
              key={index}
              className="bg-white rounded-xl shadow-lg p-6 lg:p-8 text-center transform transition-all duration-500 hover:-translate-y-2 hover:shadow-2xl relative overflow-hidden group"
            >
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-[#ccfbf1] to-[#13c2b3] transform origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-500"></div>
              <div className="bg-[#ccfbf1] p-2 lg:p-1 rounded-full inline-flex items-center justify-center mb-6 text-[#0d9488]  group-hover:bg-teal-100 transition-colors duration-300">
                <Icon
                  name={service.iconName}
                  alt={service.title}
                  className="h-10 w-10 xl:h-20 xl:w-20 object-contain"
                />
              </div>
              <h3 className="text-base lg:text-xl font-bold mb-3 text-[#0d9488]">
                {service.title}
              </h3>
              <p className="text-gray-600">{service.description}</p>
              <div className="absolute bottom-0 left-0 w-full h-1 bg-gradient-to-r from-[#ccfbf1] to-[#13c2b3] transform origin-right scale-x-0 group-hover:scale-x-100 transition-transform duration-500"></div>
            </div>
          ))}
        </div>

        <div className="flex flex-col md:flex-row gap-12 items-center">
          <div className="md:w-2/5 relative">
            <div className="absolute inset-0 bg-[#0d9488] rounded-xl transform rotate-3"></div>
            <img
              src="https://workleisure-restaurant-fe.s3.ap-south-1.amazonaws.com/hero.webp"
              alt="Team collaboration"
              className="rounded-xl shadow-xl relative z-10 transform -rotate-3 transition-transform duration-500 hover:rotate-0 w-full"
            />
          </div>
          <div className="md:w-3/5">
            <h3 className="text-base md:text-lg xl:text-2xl font-bold mb-6 text-[#0d9488] text-center md:text-start">
              The WorkLeisure Advantage
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-base">
              {benefits.map((benefit, index) => (
                <div key={index} className="flex items-start">
                  <LuCheck className="h-5 w-5 text-[#0d9488] mt-1 mr-3 flex-shrink-0" />
                  <p className="text-gray-600">{benefit}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default WhatWeDo;
