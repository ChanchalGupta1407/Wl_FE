import React, { useEffect, useState } from 'react';
import { IoArrowUp } from 'react-icons/io5';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import Icon from '../components/Icon/Icon';
import './Home.css';
import Process from '../components/Process';
import { Link } from 'react-router-dom';
import { IoArrowForwardSharp } from 'react-icons/io5';
import BenefitsCard from '../components/BenefitsCard';
import FeatureCard from '../components/FeatureCard';
import TestimonialCard from '../components/TestimonialCard';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from '../components/CarouselComponent';
import Hero from '../components/Hero';
// AOS loaded dynamically below to reduce initial bundle
import Vision from '../components/Vision';
import Mission from '../components/Mission';
import WhatWeDo from '../components/WhatWeDo';
import AboutUsSection from '../components/AboutUsSection';
import FAQ from '../components/FAQ';
import CTA from '../components/CTA';
import { AnimatedTestimonials } from '../components/animated-testimonials';
import SEO from '../components/common/SEO';
import PreLoginOffersPopup from '../components/common/PreLoginOffersPopup';

const S3_BASE = import.meta.env.VITE_S3_ASSETS_URL || '';

const Home = () => {
  const [showScroll, setShowScroll] = useState(false);
  useEffect(() => {
    let mounted = true;
    import('aos/dist/aos.css');
    import('aos').then((AOS) => {
      if (mounted) AOS.default.init();
    });
    return () => { mounted = false; };
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      setShowScroll(window.scrollY > 300);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    });
  };
  // =========================== Data ==========================

  const features = [
    {
      icon: <Icon name="Parking" alt="Parking" className="h-16 w-16 text-[#0d9488] " />,
      title: 'Parking',
      description: 'Convenient parking options available',
    },
    {
      icon: <Icon name="Wifi" alt="High Speed Wi-Fi" className="h-16 w-16 text-[#0d9488]" />,
      title: 'High Speed Wi-Fi',
      description: 'Ultra-fast internet for productivity',
    },
    {
      icon: (
        <Icon name="ChargingPlug" alt="Charging Plugs" className="h-16 w-16 text-[#0d9488]" />
      ),
      title: 'Charging Plugs',
      description: 'Plenty of charging stations available',
    },
    {
      icon: <Icon name="MeetingRoom" alt="Meeting Rooms" className="h-16 w-16 text-[#0d9488]" />,
      title: 'Meeting Rooms',
      description: 'Professional spaces for collaboration',
    },
    {
      icon: <Icon name="247Access" alt="24/7 Access" className="h-16 w-16 text-[#0d9488]" />,
      title: '24/7 Access',
      description: 'Work whenever inspiration strikes',
    },
    {
      icon: <Icon name="WheelChair" alt="Accessibility" className="h-16 w-16 text-[#0d9488]" />,
      title: 'Wheelchair Accessibility',
      description: 'Inclusive spaces for everyone',
    },
    {
      icon: <Icon name="Restroom" alt="Restrooms" className="h-16 w-16 text-[#0d9488]" />,
      title: 'Restrooms',
      description: 'Clean and well-maintained facilities',
    },
    {
      icon: (
        <Icon
          name="MineralWaterBottle"
          alt="Mineral Water"
          className="h-16 w-16 text-[#0d9488]"
        />
      ),
      title: 'Mineral Water',
      description: 'Stay hydrated while you work',
    },
  ];

  const testimonials = [
    {
      image: '/Cafe1.webp',
      name: 'Jokers The Club',
      promocode: 'Promo Code : WorkLeisure10',
      location: 'Malviya Nagar, Jaipur',
    },
    {
      image: '/Cafe2.webp',
      name: 'Douse Cafe',
      promocode: 'Promo Code : WorkLeisure15',
      location: 'Malviya Nagar, Jaipur',
    },
    {
      image: '/Cafe3.webp',
      name: 'Kehwa Restaurant (Bageecha & AC Rooftop)',
      promocode: 'Promo Code : WorkLeisure10',
      location: 'Bajaj Nagar, Jaipur',
    },
    {
      image: '/Cafe4.webp',
      name: 'Just chill Cafe',
      promocode: 'Promo Code : WorkLeisure20',
      location: 'Sunny trade center, Mansarover, Jaipur',
    },
    {
      image: '/Cafe5.webp',
      name: 'Tamsa Cafe',
      promocode: 'Promo Code : WorkLeisure10',
      location: 'Rajapark, Jaipur',
    },
    {
      image: '/Cafe6.webp',
      name: 'Cheer Buddy Bar',
      promocode: 'Promo Code : WorkLeisure15',
      location: 'Shipra path, Mansarover, Jaipur',
    },
    {
      image: '/Cafe7.webp',
      name: 'Cafe Ibiza',
      promocode: 'Promo Code : WorkLeisure10',
      location: 'Malviya Nagar, Jaipur',
    },
  ];

  // Animated testimonials data with quotes and designations
  const animatedTestimonials = [
    {
      src: '/Cafe1.webp',
      name: 'Jokers The Club',
      designation: 'Malviya Nagar, Jaipur',
      quote:
        'WorkLeisure transformed our venue into a thriving workspace hub. The bookings have increased by 40% since we partnered with them.',
    },
    {
      src: '/Cafe2.webp',
      name: 'Douse Cafe',
      designation: 'Malviya Nagar, Jaipur',
      quote:
        'The platform is incredibly user-friendly and has helped us maximize our space utilization during off-peak hours.',
    },
    {
      src: '/Cafe3.webp',
      name: 'Kehwa Restaurant',
      designation: 'Bajaj Nagar, Jaipur',
      quote:
        "WorkLeisure's innovative approach to workspace booking has revolutionized how we think about restaurant space management.",
    },
    {
      src: '/Cafe4.webp',
      name: 'Just Chill Cafe',
      designation: 'Sunny Trade Center, Mansarover',
      quote:
        "Our customers love the flexibility of booking workspaces, and it's created a whole new revenue stream for us.",
    },
    {
      src: '/Cafe5.webp',
      name: 'Tamsa Cafe',
      designation: 'Rajapark, Jaipur',
      quote:
        'The integration was seamless and the support team is always there to help. Highly recommended for any venue owner.',
    },
  ];

  const workspaceImages = [
    {
      image: '/MeetingRoom.webp',
      title: 'Meeting Room',
      description: 'Collaborative environment designed for productivity and networking',
    },
    {
      image: '/CafeWorkspace.webp',
      title: 'Cafe Workspace',
      description: 'Enjoy gourmet coffee while you work in a relaxed atmosphere',
    },
    {
      image: <Icon name="Bar" />,
      title: 'Bar Workspace',
      description: 'A creative corner for solo tasks, casual meetings, and downtime drinks',
    },
    {
      image: <Icon name="LiveMusic" />,
      title: 'Live Music Workspace',
      description: 'Energize your workflow with live tunes and a vibrant atmosphere',
    },
    {
      image: <Icon name="Sports" />,
      title: 'Live Sports Workspace',
      description: 'A high-energy space where work and matchday excitement collide',
    },
    {
      image: '/NatureFriendly.webp',
      title: 'Nature Friendly Workspace',
      description: 'Work surrounded by greenery, fresh air, and calm energy',
    },
    {
      image: <Icon name="PetFriendly" />,
      title: 'Pet Friendly Workspace',
      description: 'No need to leave your buddy behind—work together, stay together',
    },
    {
      image: '/Hotel.webp',
      title: 'Hotel Workspace',
      description: 'A private, focused space designed for deep work and comfort',
    },
    {
      image: <Icon name="GameZone" />,
      title: 'Game Zone Workspace',
      description: 'Balance productivity and play in one vibrant space.',
    },
  ];

  const benefits = [
    {
      icon: 'ComplimentaryRefreshments',
      title: 'Complimentary Refreshments',
      description: 'Enjoy coffee, tea, and snacks while you work',
    },
    {
      icon: 'NetworkingOpportunities',
      title: 'Networking Opportunities',
      description: 'Connect with like-minded professionals and grow your network',
    },
    {
      icon: 'BusinessServices',
      title: 'Business Services',
      description: 'Access to printing, scanning, and other business essentials',
    },
    {
      icon: 'PrimeLocations',
      title: 'Prime Locations',
      description: 'Work from convenient locations across the city',
    },
  ];

  const entities = [
    {
      iconName: 'Wifi',
      label: 'High Speed Wi-Fi',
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
      label: 'Smoking Zone',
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

  return (
    <div className="font-outfit bg-white w-full overflow-x-hidden">
      <SEO
        title="WorkLeisure | Premium Hospitality Venues as Productivity Workspaces in India & UAE"
        description="Transform cafes, lounges & hotels into vibrant work-friendly spaces. Book premium hospitality venues during off-peak hours in India for remote professionals, freelancers & entrepreneurs. Increase venue revenue, boost occupancy — work when you want, where you want."
        keywords="remote working venue India,
flexible workspace hospitality India,
work friendly cafe India,
lounge for remote professionals India,
day-use hotel workspace India,
off-peak venue hire for work India,
entrepreneur workspace cafe India,
club venue for entrepreneurs India,
venue booking for remote workers India,
premium hospitality space for work India,"
        canonical="https://workleisure.in/"
      />
      <Navbar />

      {/* Hero Section with parallax effect */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img
            src={`${S3_BASE}/hero.webp`}
            alt="Background"
            className="w-full h-full object-cover opacity-20"
            fetchpriority="high"
          />
        </div>
        <div className="relative z-10">
          <Hero
            title="WorkLeisure: Redefining the remote work experience"
            description="Partner with us to turn your cafe or entity into a sought-after workspace for remote professionals. Attract a new crowd seeking high-speed internet, comfort, and great dining. Connect with freelancers and small businesses through our innovative app and grow your business effortlessly."
            ctaText="JOIN NOW"
            ctaLink="/signin"
          />
        </div>
      </div>
      {/* Stats Section */}
      <section className="py-8 px-4 bg-gradient-to-r from-[#0d9488] to-[#13c2b3] text-white">
        <div className="container mx-auto">
          <h2 className="text-lg md:text-xl lg:text-2xl xl:text-3xl font-bold text-center mb-8 fade-in">
            WHY CHOOSE US
          </h2>
          <div className="mt-6 md:mt-0 px-5 md:px-[47px] lg:px-24 ">
            <div className="bg-white/90 rounded-xl shadow-md overflow-hidden">
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 divide-y sm:divide-y-0 sm:divide-x px-2 md:px-2 lg:px-4">
                {entities.map((f, i) => (
                  <div
                    key={i}
                    className="flex flex-col items-center justify-center gap-1.5 sm:gap-2 py-3 md:py-4"
                  >
                    <div className="hover:translate-x-1 transition">
                      {f.iconName ? (
                        <Icon
                          name={f.iconName}
                          alt={f.label}
                          className="w-12 h-12 md:w-14 md:h-14 text-[#0d9488] object-contain"
                        />
                      ) : (
                        <img
                          src={f.img}
                          alt={f.label}
                          className="w-12 h-12 md:w-14 md:h-14 text-[#0d9488] object-contain"
                        />
                      )}
                    </div>

                    <p className="text-[12px] text-black sm:text-sm font-medium text-center px-1.5 sm:px-2 leading-snug">
                      {f.label}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mt-8 text-center">
            <div className="fade-in transform transition-all duration-500 hover:scale-105">
              <p className="text-2xl font-medium xl:text-4xl xl:font-bold mb-2">100+</p>
              <p className="text-[#ccfbf1]">Happy Clients</p>
            </div>
            <div className="fade-in transform transition-all duration-500 hover:scale-105">
              <p className="text-2xl font-medium xl:text-4xl xl:font-bold mb-2">10+</p>
              <p className="text-[#ccfbf1]">Partner Venues</p>
            </div>
            <div className="fade-in transform transition-all duration-500 hover:scale-105">
              <p className="text-2xl font-medium xl:text-4xl xl:font-bold mb-2">100+</p>
              <p className="text-[#ccfbf1]">Work Hours</p>
            </div>
            <div className="fade-in transform transition-all duration-500 hover:scale-105">
              <p className="text-2xl font-medium xl:text-4xl xl:font-bold mb-2">4.9/5</p>
              <p className="text-[#ccfbf1]">Client Rating</p>
            </div>
          </div>
        </div>
      </section>
      {/* Why Choose Us Section */}
      {/* <section className="py-10 px-4 bg-white">
        <div className="container mx-auto">
          <h2 className="text-lg md:text-xl lg:text-2xl xl:text-3xl font-bold text-center mb-4 fade-in">
            WHY CHOOSE US
          </h2>
          <div className="w-full max-w-3xl mx-auto h-px bg-[#0d9488] mb-12 fade-in"></div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, index) => (
              <div
                key={index}
                className="fade-in"
                style={{ transitionDelay: `${index * 100}ms` }}
                data-aos="fade-up"
                data-aos-duration="1000"
                data-aos-easing="ease-in-out"
              >
                <FeatureCard
                  icon={feature.icon}
                  title={feature.title}
                  description={feature.description}
                />
              </div>
            ))}
          </div>
        </div>
      </section> */}
      {/* ===about us-==== */}
      <div>
        <AboutUsSection />
      </div>
      {/* Our Process Section */}
      <section className="py-10 px-4 bg-gray-50">
        <div className="container mx-auto">
          <h2 className="text-lg md:text-xl lg:text-2xl xl:text-3xl font-bold text-center mb-4 fade-in">
            OUR PROCESS
          </h2>
          <div className="w-full max-w-3xl mx-auto h-px bg-[#0d9488] mb-12 fade-in"></div>
          <Process />
        </div>
      </section>

      {/* Our vision Section */}

      <div data-aos="fade-up" data-aos-duration="1000" data-aos-easing="ease-in-out">
        <Vision />
      </div>

      {/* === Mission========= */}
      <div data-aos="fade-up" data-aos-duration="1000" data-aos-easing="ease-in-out">
        <Mission />
      </div>
      {/* ==========what we do============= */}
      <div>
        <WhatWeDo />
      </div>
      {/* Additional Benefits Section */}
      <section className="py-10 px-4 bg-gradient-to-b from-white to-[#f0fdfa]">
        <div className="container mx-auto">
          <h2 className="text-lg md:text-xl lg:text-2xl xl:text-3xl font-bold text-center mb-4 fade-in">
            EXCLUSIVE BENEFITS
          </h2>
          <div className="w-full max-w-3xl mx-auto h-px bg-[#0d9488] mb-12 fade-in"></div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {benefits.map((benefit, index) => (
              <div
                key={index}
                className="fade-in transform transition-all duration-500 hover:-translate-y-2"
                data-aos="fade-up"
                data-aos-duration="1000"
                data-aos-easing="ease-in-out"
              >
                <BenefitsCard
                  icon={benefit.icon}
                  title={benefit.title}
                  description={benefit.description}
                />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Workspace Offering Carousel */}
      {/* <section
        className="py-10 px-4 bg-gray-50"
        data-aos="fade-up"
        data-aos-duration="1000"
        data-aos-easing="ease-in-out"
      >
        <div className="container mx-auto">
          <h2 className="text-lg md:text-xl lg:text-2xl xl:text-3xl font-bold text-center mb-4 fade-in">
            OUR WORKPLACE OFFERING
          </h2>
          <div className="w-full max-w-3xl mx-auto h-px bg-[#0d9488] mb-12 fade-in"></div>

          <Carousel className="w-full max-w-5xl mx-auto fade-in">
            <CarouselContent>
              {workspaceImages.map((workspace, index) => (
                <CarouselItem key={index} className="md:basis-1/2 lg:basis-1/1">
                  <div className="p-2">
                    <div className="overflow-hidden border-none rounded-lg border bg-card text-card-foreground shadow-sm">
                      <div className="p-0 relative group">
                        {typeof workspace.image === 'string' ? (
                          <img
                            src={workspace.image}
                            alt={workspace.title}
                            className="w-full h-[300px] object-cover transition-transform duration-500 group-hover:scale-110"
                          />
                        ) : (
                          React.cloneElement(workspace.image, {
                            alt: workspace.title,
                            className:
                              'w-full h-[300px] object-cover transition-transform duration-500 group-hover:scale-110',
                          })
                        )}
                        <div className="absolute inset-0 bg-[linear-gradient(to_top,rgb(15_107_92/0.8),transparent)] flex flex-col justify-end p-6 text-white">
                          <h3 className="text-lg xl:text-2xl font-bold mb-2">{workspace.title}</h3>
                          <p className="text-white text-sm lg:text-base">{workspace.description}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </CarouselItem>
              ))}
            </CarouselContent>
            <div className="flex justify-center mt-6 gap-2">
              <CarouselPrevious className="relative static transform-none mx-2 bg-[#0d9488] cursor-pointer" />
              <CarouselNext className="relative static transform-none mx-2 bg-[#0d9488] cursor-pointer" />
            </div>
          </Carousel>
        </div>
      </section> */}

      {/* Featured Workspace */}
      <section
        className="py-10 px-4"
        data-aos="fade-up"
        data-aos-duration="1000"
        data-aos-easing="ease-in-out"
      >
        <div className="container mx-auto">
          <div className="bg-[#0d9488] rounded-xl overflow-hidden shadow-2xl fade-in">
            <div className="flex flex-col md:flex-row">
              <div className="md:w-1/2 relative overflow-hidden">
                <img
                  src={`${S3_BASE}/Image.webp`}
                  alt="Collaborative Workspace"
                  className="w-full h-full object-cover transition-transform duration-700 hover:scale-110"
                  loading="lazy"
                />
                <div className="absolute top-4 left-4 bg-[#0d9488] text-white px-4 py-2 rounded-full text-sm lg:text-base lg:font-bold">
                  FEATURED
                </div>
              </div>
              <div className="md:w-1/2 p-8 text-white flex flex-col justify-center">
                <h3 className="text-lg md:text-xl lg:text-2xl font-bold mb-4">
                  Premium Workspace Experience
                </h3>
                <p className="mb-6 text-[#ccfbf1]">
                  Experience a new level of productivity in our premium workspaces designed for
                  focus and collaboration. Enjoy ergonomic furniture, high-speed internet, and a
                  vibrant community of professionals.
                </p>
                <div className="flex space-x-4">
                  <Link to="/signin">
                    <div className="inline-flex items-center justify-center gap-2 whitespace-nowrap bg-white  text-[#0d9488] rounded-full px-6 py-2 flex ">
                      Book Now
                      <IoArrowForwardSharp className="h-5 w-5 ml-2" />
                    </div>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Branding Partners */}
      {/* <section className="py-10 px-4">
        <div className="container mx-auto">
          <h2 className="text-lg md:text-xl lg:text-2xl xl:text-3xl font-bold text-center mb-4 fade-in">
            Our Venue Partner
          </h2>
          <div className="w-full max-w-3xl mx-auto h-px bg-[#0d9488] mb-12 fade-in"></div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {testimonials.map((testimonial, index) => (
              <div
                key={index}
                className="fade-in"
                style={{ transitionDelay: `${index * 150}ms` }}
                data-aos="fade-up"
                data-aos-duration="1000"
                data-aos-easing="ease-in-out"
              >
                <TestimonialCard
                  image={testimonial.image}
                  name={testimonial.name}
                  // review={testimonial.review}
                  promocode={testimonial.promocode}
                  location={testimonial.location}
                />
              </div>
            ))}
          </div>
        </div>
      </section> */}
      {/* Animated Testimonials Section */}
      {/* <section className="py-16 px-4 bg-gradient-to-b from-gray-50 to-white">
        <div className="container mx-auto">
          <h2 className="text-lg md:text-xl lg:text-2xl xl:text-3xl font-bold text-center mb-4 fade-in">
            What Our Partners Say
          </h2>
          <div className="w-full max-w-3xl mx-auto h-px bg-[#0d9488] mb-12 fade-in"></div>
          <AnimatedTestimonials testimonials={animatedTestimonials} autoplay={true} />
        </div>
      </section> */}
      {/* ==FAQ======== */}

      <div>
        <FAQ />
      </div>

      {/* Call To Action */}
      <section className="py-16 px-4 bg-gradient-to-r from-[#0d9488] to-[#134e4a] text-white">
        <CTA />
      </section>
      <div id="footer">
        <Footer />
      </div>
      {showScroll && (
        <button
          onClick={scrollToTop}
          className="fixed bottom-24 right-6 z-[9999]
               bg-[#0d9488] hover:bg-teal-700
               text-white w-12 h-12 rounded-full
               flex items-center justify-center
               shadow-lg transition-all duration-300"
          aria-label="Scroll to top"
        >
          <IoArrowUp className="w-6 h-6" />
        </button>
      )}
      <PreLoginOffersPopup />
    </div>
  );
};

export default Home;
