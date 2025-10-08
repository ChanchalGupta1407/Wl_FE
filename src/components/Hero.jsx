import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiWifi, FiClock, FiCoffee } from 'react-icons/fi';
import { FaHotel, FaMusic, FaRestroom } from 'react-icons/fa';
import { MdLaptopChromebook, MdOutlineSportsSoccer, MdPets, MdSmokingRooms } from 'react-icons/md';
import { RiArrowDownDoubleFill, RiGobletLine } from 'react-icons/ri';
import { RxRocket } from 'react-icons/rx';
import { FaBottleWater } from 'react-icons/fa6';
import { TbAirConditioning, TbParkingCircle } from 'react-icons/tb';
import { PiPlugChargingFill, PiSpeakerSimpleXBold } from 'react-icons/pi';
import { LiaHotelSolid } from 'react-icons/lia';
import { IoGameController } from 'react-icons/io5';

const slides = [
  {
    bg: '/Slider1.jpg',
    line1: 'Your work, Anywhere',
    line2: 'workLeisure',
  },
  {
    bg: '/Slider2.jpg',
    line1: 'Smart workspaces,',
    line2: ' Without the lease',
  },
  {
    bg: '/Slider3.jpg',
    line1: 'Turn idle hours into',
    line2: 'income',
  },
];

const features = [
  { icon: <FiWifi />, label: 'Highspeed WIFI' },
  { icon: <PiPlugChargingFill />, label: 'Charging Plugs' },
  { icon: <FaBottleWater />, label: 'Mineral Water' },
  { icon: <TbParkingCircle />, label: 'Parking' },
  { icon: <FiClock />, label: '24/7 Access' },
  { icon: <LiaHotelSolid />, label: 'Hotels' },
  { icon: <FiCoffee />, label: 'Cafe' },
  { icon: <RiGobletLine />, label: 'Bar' },
  { icon: <MdSmokingRooms />, label: 'Smoking zone' },
  { icon: <IoGameController />, label: 'Game Zone' },
  { icon: <MdOutlineSportsSoccer />, label: 'Sports' },
  { icon: <FaMusic />, label: 'Live Music' },
  { icon: <TbAirConditioning />, label: 'AC' },
  { icon: <MdPets />, label: 'Pet Friendly' },
  { icon: <FaRestroom />, label: 'Restroom' },
  { icon: <PiSpeakerSimpleXBold />, label: 'Silent Zone' },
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
  const scrollToWhatWeDo = useSmoothScroll('whatWeDo');

  useEffect(() => {
    const id = setInterval(() => {
      setIndex((i) => (i + 1) % slides.length);
    }, 9000);
    return () => clearInterval(id);
  }, []);

  return (
    <section className="relative pt-32 md:pt-[150px] lg:pt-[180px] pb-10 md:pb-12 overflow-hidden">
      <div className="absolute inset-0">
        {slides.map((s, i) => (
          <div
            key={s.bg}
            className={`absolute inset-0 bg-cover bg-center transition-opacity duration-700 ${
              i === index ? 'opacity-100' : 'opacity-0'
            }`}
            style={{ backgroundImage: `url(${s.bg})` }}
            aria-hidden={i !== index}
          />
        ))}
      </div>

      <div className="absolute inset-0 bg-black/45" />

      <div className="relative mx-auto max-w-6xl px-2 md:px-6 lg:px-8">
        <h1
          key={index}
          className="text-white font-medium lg:font-bold leading-tight tracking-normal text-[26px] md:text-[44px] lg:text-[50px] xl:text-[64px] md:leading-[1.1] max-w-3xl transition-opacity duration-700 text-center lg:text-left ml-0 md:ml-[37px] lg:ml-[38px] xl:ml-[28px]"
        >
          {slides[index].line1}
          <br />
          <div className="ml-[8px]">{slides[index].line2}</div>
        </h1>

        <div className="mt-6 md:mt-8 px-5 md:px-[47px] lg:px-7 ">
          <div className="bg-[#FFFFFFE5] rounded-xl shadow-md overflow-hidden">
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 divide-y sm:divide-y-0 sm:divide-x px-2 md:px-2 lg:px-4">
              {features.map((f, i) => (
                <div
                  key={i}
                  className="flex flex-col items-center justify-center gap-1.5 sm:gap-2 py-3 sm:py-4"
                >
                  <div className="text-[#20B08E] text-xl sm:text-2xl hover:translate-x-1">
                    {f.icon}
                  </div>
                  <p className="text-[12px] sm:text-sm font-medium text-center px-1.5 sm:px-2 leading-snug">
                    {f.label}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6 px-5 md:px-[49px] lg:px-7">
          <Link to="/workingProfessionalHome">
            <div
              className="bg-[#FFFFFFE5] backdrop-blur-sm rounded-xl shadow-md p-4 sm:p-5 md:p-4 lg:p-6 min-h-[110px] md:h-[200px] lg:h-[180px] xl:h-[140px] flex flex-col justify-between md:justify-center lg:justify-between 
      transition-transform duration-300 hover:scale-[1.03] hover:shadow-lg hover:shadow-emerald-600"
            >
              <div className="flex items-center md:gap-4 gap-6 cursor-pointer">
                <div
                  className="h-9 w-9 md:h-10 md:w-10 rounded-md bg-[#20B08E] text-white grid place-items-center text-xl md:text-2xl 
          transition-colors duration-300 hover:bg-[#169a78]"
                >
                  <MdLaptopChromebook />
                </div>
                <p className="text-gray-900 font-medium text-base lg:text-lg leading-snug">
                  Are you a
                  <br />
                  Working Professional ?
                </p>
              </div>
              <p className="text-xs md:text-[15px] mt-3 md:mt-4">
                Freelancer, Remote Workers, Entrepreneur
              </p>
            </div>
          </Link>

          <Link to="/Entity/Home">
            <div
              className="bg-[#FFFFFFE5] backdrop-blur-sm rounded-xl shadow-md p-4 sm:p-5 md:p-6 min-h-[110px] md:h-[200px] lg:h-[180px] xl:h-[140px] flex flex-col justify-between md:justify-center lg:justify-between 
      transition-transform duration-300 hover:scale-[1.03] hover:shadow-lg hover:shadow-emerald-600"
            >
              <div className="flex items-center md:gap-4 gap-6 cursor-pointer">
                <div
                  className="h-9 w-9 md:h-10 md:w-10 rounded-md bg-[#20B08E] text-white grid place-items-center text-xl md:text-2xl 
          transition-colors duration-300 hover:bg-[#169a78]"
                >
                  <FaHotel />
                </div>
                <p className="text-gray-900 font-medium text-base lg:text-lg leading-snug">
                  Are you an
                  <br />
                  Entity ?
                </p>
              </div>
              <p className="text-xs md:text-[15px] mt-3 md:mt-4">Cafes, Clubs, Hotels, Bars</p>
            </div>
          </Link>

          <Link to="/startupHome">
            <div
              className="bg-[#FFFFFFE5] backdrop-blur-sm rounded-xl shadow-md p-4 sm:p-5 md:p-6 min-h-[110px] md:h-[200px] lg:h-[180px] xl:h-[140px] flex flex-col justify-between md:justify-center lg:justify-between 
      transition-transform duration-300 hover:scale-[1.03] hover:shadow-lg  hover:shadow-emerald-600"
            >
              <div className="flex items-center md:gap-4 gap-6 cursor-pointer">
                <div
                  className="h-9 w-9 md:h-10 md:w-10 rounded-md bg-[#20B08E] text-white grid place-items-center text-xl md:text-2xl 
          transition-colors duration-300 hover:bg-[#169a78]"
                >
                  <RxRocket />
                </div>
                <p className="text-gray-900 font-medium text-base lg:text-lg leading-snug">
                  Are You a
                  <br />
                  Startup ?
                </p>
              </div>
              <p className="text-xs md:text-[15px] mt-3 md:mt-8 lg:mt-4 ml-0.5 md:ml-1">
                Organizations &amp; Corporates
              </p>
            </div>
          </Link>
        </div>

        <div className="mt-7 md:mt-8 flex justify-center items-center">
          <Link
            to="#whatWeDo"
            className="group"
            onClick={scrollToWhatWeDo}
            aria-label="Scroll to What We Do section"
          >
            <span className="inline-flex gap-3 rounded-[20px] bg-[#20B08EE5] hover:bg-[#20B08E] text-white px-6 md:px-7 py-2.5 md:py-2 lg:py-[10px] text-[18px] lg:text-[22px] font-semibold shadow-lg transition">
              Know More
              <span className="grid place-items-center rounded-full bg-white text-[#20B08E] w-6 h-6 md:w-7 md:h-7 mt-[2px] md:mt-1">
                <RiArrowDownDoubleFill className="group-hover:translate-y-0.5 transition-transform" />
              </span>
            </span>
          </Link>
        </div>
      </div>
    </section>
  );
}
