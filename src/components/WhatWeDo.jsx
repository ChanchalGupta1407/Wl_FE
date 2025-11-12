import React from 'react';
import { LuCheck } from 'react-icons/lu';
import { getS3url } from '../utils/Constant';
const S3Url = getS3url();

const WhatWeDo = () => {
  const services = [
    {
      icon: `https://${S3Url}.s3.ap-south-1.amazonaws.com/WorkspaceTransformation.webp`,
      title: 'Workspace Transformation',
      description:
        'We transform cafes, hotels, and other venues into productive workspaces with all essential amenities.',
    },
    {
      icon: `https://${S3Url}.s3.ap-south-1.amazonaws.com/BusinessNetworking.webp`,
      title: 'Business Networking',
      description:
        'Connect with like-minded professionals and expand your business network while working.',
    },
    {
      icon: `https://${S3Url}.s3.ap-south-1.amazonaws.com/LeisureIntegration.webp`,
      title: 'Leisure Integration',
      description:
        'Balance work with leisure activities seamlessly integrated into your daily schedule.',
    },
    {
      icon: `https://${S3Url}.s3.ap-south-1.amazonaws.com/RevenueEnhancement.webp`,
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
    <section
      className="py-10 px-4 bg-gradient-to-r from-teal-50 to-white overflow-hidden"
      id="whatWeDo"
    >
      <div className="container mx-auto">
        <div className="text-center mb-16 fade-in">
          <h2 className="text-lg md:text-xl lg:text-2xl xl:text-3xl font-bold mb-4 text-teal-800">
            What We Do
          </h2>
          <div className="w-24 h-1 bg-teal-600 mx-auto mb-8"></div>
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
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-teal-400 to-teal-600 transform origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-500"></div>
              <div className="bg-teal-50 p-2 lg:p-1 rounded-full inline-flex items-center justify-center mb-6 text-teal-600 group-hover:bg-teal-100 transition-colors duration-300">
                <img
                  src={service.icon}
                  alt={service.title}
                  className="h-10 w-10 xl:h-20 xl:w-20 object-contain"
                />
              </div>
              <h3 className="text-base lg:text-xl font-bold mb-3 text-teal-800">{service.title}</h3>
              <p className="text-gray-600">{service.description}</p>
              <div className="absolute bottom-0 left-0 w-full h-1 bg-gradient-to-r from-teal-400 to-teal-600 transform origin-right scale-x-0 group-hover:scale-x-100 transition-transform duration-500"></div>
            </div>
          ))}
        </div>

        <div className="flex flex-col md:flex-row gap-12 items-center">
          <div className="md:w-2/5 relative">
            <div className="absolute inset-0 bg-teal-600 rounded-xl transform rotate-3"></div>
            <img
              src="https://images.unsplash.com/photo-1522071820081-009f0129c71c?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1740&q=80"
              alt="Team collaboration"
              className="rounded-xl shadow-xl relative z-10 transform -rotate-3 transition-transform duration-500 hover:rotate-0 w-full"
            />
          </div>
          <div className="md:w-3/5">
            <h3 className="text-base md:text-lg xl:text-2xl font-bold mb-6 text-teal-800 text-center md:text-start">
              The WorkLeisure Advantage
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-base">
              {benefits.map((benefit, index) => (
                <div key={index} className="flex items-start">
                  <LuCheck className="h-5 w-5 text-teal-600 mt-1 mr-3 flex-shrink-0" />
                  <p className="text-gray-700">{benefit}</p>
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
