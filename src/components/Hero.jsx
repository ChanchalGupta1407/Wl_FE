import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { RiArrowDownDoubleFill } from 'react-icons/ri';
import Icon from '../components/Icon/Icon';

const slides = [
  {
    bg: '/Slider1.webp',
    line1: 'Your work, Anywhere',
    line2: 'workLeisure',
  },
  {
    bg: '/Slider2.webp',
    line1: 'Smart workspaces,',
    line2: ' Without the lease',
  },
  {
    bg: '/Slider3.webp',
    line1: 'Turn idle hours into',
    line2: 'income',
  },
];

const features = [
  {
    iconName: 'Wifi',
    label: 'Highspeed WIFI',
  },
  {
    iconName: 'ChargingPlug',
    label: 'Charging Plugs',
  },
  {
    iconName: 'MineralWaterBottle',
    label: 'Mineral Water',
  },
  {
    iconName: 'Parking',
    label: 'Parking',
  },
  {
    iconName: '247Access',
    label: '24/7 Access',
  },
  {
    img: '/Hotel.webp', // Keeping this as is, as it's not in iconMap
    label: 'Hotels',
  },
  {
    iconName: 'Coffee',
    label: 'Cafe',
  },
  {
    iconName: 'Bar',
    label: 'Bar',
  },
  {
    iconName: 'Smoking',
    label: 'Smoking zone',
  },
  {
    iconName: 'GameZone',
    label: 'Game Zone',
  },
  {
    iconName: 'Sports',
    label: 'Sports',
  },
  {
    iconName: 'LiveMusic',
    label: 'Live Music',
  },
  {
    iconName: 'AirConditioning',
    label: 'AC',
  },
  {
    iconName: 'PetFriendly',
    label: 'Pet Friendly',
  },
  {
    iconName: 'Restroom',
    label: 'Restroom',
  },
  {
    iconName: 'SilentZone',
    label: 'Silent Zone',
  },
];

// Custom hook for smooth scrolling
export const useSmoothScroll = (targetId) => {
  return useCallback(
    (e) => {
      e?.preventDefault();
      const element = document.getElementById(targetId);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth' });
      }
    },
    [targetId],
  );
};

export default function Hero() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setIndex((i) => (i + 1) % slides.length);
    }, 9000);
    return () => clearInterval(id);
  }, []);

  return (
    <section className="relative pt-32 md:pt-[150px] lg:pt-[180px] pb-10 md:pb-12 overflow-hidden">
      <img
        src={slides[0].bg}
        alt="WorkLeisure Hero Background"
        className="absolute inset-0 w-full h-full object-cover"
        loading="eager"
        fetchpriority="high"
        decoding="async"
      />

      <div className="absolute inset-0">
        {slides.map((s, i) =>
          i === 0 ? null : (
            <div
              key={s.bg}
              className={`absolute inset-0 bg-cover bg-center transition-opacity duration-700 ${
                i === index ? 'opacity-100' : 'opacity-0'
              }`}
              style={{ backgroundImage: `url(${s.bg})` }}
              aria-hidden
            />
          ),
        )}
      </div>

      <div className="absolute inset-0 bg-black/45" />

      <div className="relative mx-auto max-w-6xl px-2 md:px-6 lg:px-8">
        <h1
          key={index}
          className="white-text font-medium lg:font-bold leading-tight tracking-normal text-[26px] md:text-[44px] lg:text-[50px] xl:text-[64px] md:leading-[1.1] max-w-3xl transition-opacity duration-700 text-center lg:text-left ml-0 md:ml-[37px] lg:ml-[38px] xl:ml-[28px]"
        >
          {slides[index].line1}
          <br />
          <div className="ml-[8px]">{slides[index].line2}</div>
        </h1>

        <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6 px-5 md:px-[49px] lg:px-7">
          <Link to="/working-professional">
            <div
              className="bg-color-custom backdrop-blur-sm rounded-xl shadow-md p-4 sm:p-5 md:p-4 lg:p-6 min-h-[110px] md:h-[200px] lg:h-[180px] xl:h-[140px] flex flex-col justify-between md:justify-center lg:justify-between 
      hover-scale-shadow"
            >
              <div className="flex items-center md:gap-4 gap-6 cursor-pointer">
                <div className="h-9 w-9 md:h-12 md:w-12 rounded-md bg-primary hover:bg-primary/90 grid place-items-center overflow-hidden transition-colors duration-300 ">
                  <Icon
                    name="WorkingProfessional"
                    alt="Working Professional"
                    className="w-8 h-8 lg:w-12 lg:h-12 object-contain"
                  />
                </div>
                <p className="font-medium text-base lg:text-lg leading-snug">
                  Are you a
                  <br />
                  Working Professional ?
                </p>
              </div>
              <p className="text-sm lg:text-[15px] mt-3 md:mt-4">
                Freelancer, Remote Workers, Entrepreneur
              </p>
            </div>
          </Link>

          <Link to="/entity">
            <div
              className="bg-color-custom backdrop-blur-sm rounded-xl shadow-md p-4 sm:p-5 md:p-6 min-h-[110px] md:h-[200px] lg:h-[180px] xl:h-[140px] flex flex-col justify-between md:justify-center lg:justify-between 
      hover-scale-shadow"
            >
              <div className="flex items-center md:gap-4 gap-6 cursor-pointer">
                <div className="h-9 w-9 md:h-12 md:w-12 rounded-md bg-primary hover:bg-primary/90 grid place-items-center overflow-hidden transition-colors duration-300 ">
                  <Icon
                    name="EntityOwner"
                    alt="Entity"
                    className="w-8 h-8 lg:w-12 lg:h-12 object-contain"
                  />
                </div>
                <p className=" font-medium text-base lg:text-lg leading-snug">
                  Are you an
                  <br />
                  Entity ?
                </p>
              </div>
              <p className="text-sm lg:text-[15px] mt-3 md:mt-4">Cafes, Clubs, Hotels, Bars</p>
            </div>
          </Link>

          <Link to="/organisation">
            <div
              className="bg-color-custom backdrop-blur-sm rounded-xl shadow-md p-4 sm:p-5 md:p-6 min-h-[110px] md:h-[200px] lg:h-[180px] xl:h-[140px] flex flex-col justify-between md:justify-center lg:justify-between 
     hover-scale-shadow"
            >
              <div className="flex items-center md:gap-4 gap-6 cursor-pointer">
                <div className="h-9 w-9 md:h-12 md:w-12 rounded-md bg-primary hover:bg-primary/90 grid place-items-center overflow-hidden transition-colors duration-300 ">
                  <Icon
                    name="OrganisationStartup"
                    alt="Organisation"
                    className="w-8 h-8 lg:w-12 lg:h-12 object-contain"
                  />
                </div>
                <p className=" font-medium text-base lg:text-lg leading-snug">
                  Are You a
                  <br />
                  Organisation ?
                </p>
              </div>
              <p className="text-sm lg:text-[15px] mt-3 md:mt-8 lg:mt-4 ml-0.5 md:ml-1">
                Organizations &amp; Corporates
              </p>
            </div>
          </Link>
        </div>

        <div className="mt-7 md:mt-8 flex justify-center items-center">
          <Link to="/workspace" className="group" aria-label="Go to Workspace">
            <span className="inline-flex gap-3 rounded-[20px] bg-primary hover:bg-primary/90 white-text px-6 md:px-7 py-2.5 md:py-2 lg:py-[8px] text-[18px] lg:text-[22px] font-semibold shadow-lg transition">
              Book Now
              <span className="grid place-items-center rounded-full bg-color-custom text-teal-primary w-6 h-6 md:w-7 md:h-7 mt-[2px] md:mt-1">
                <RiArrowDownDoubleFill className="group-hover:translate-y-0.5 transition-transform" />
              </span>
            </span>
          </Link>
        </div>

        <div className="mt-6 md:mt-8 px-5 md:px-[47px] lg:px-7 ">
          <div className="bg-color-custom rounded-xl shadow-md overflow-hidden">
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 divide-y sm:divide-y-0 sm:divide-x px-2 md:px-2 lg:px-4">
              {features.map((f, i) => (
                <div
                  key={i}
                  className="flex flex-col items-center justify-center gap-1.5 sm:gap-2 py-3 md:py-4"
                >
                  <div className="hover:translate-x-1 transition">
                    {f.iconName ? (
                      <Icon
                        name={f.iconName}
                        alt={f.label}
                        className="w-12 h-12 md:w-14 md:h-14 text-teal-primary object-contain"
                      />
                    ) : (
                      <img
                        src={f.img}
                        alt={f.label}
                        className="w-12 h-12 md:w-14 md:h-14 text-teal-primary object-contain"
                      />
                    )}
                  </div>

                  <p className="text-[12px] sm:text-sm font-medium text-center px-1.5 sm:px-2 leading-snug">
                    {f.label}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
