import React, { useEffect, useState, Suspense, lazy } from 'react';
import { IoArrowUp } from 'react-icons/io5';
import Navbar from '../components/Navbar';
import Icon from '../components/Icon/Icon';
import './Home.css';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { IoArrowForwardSharp } from 'react-icons/io5';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from '../components/CarouselComponent';
import Hero from '../components/Hero';
// AOS loaded dynamically below to reduce initial bundle
import SEO from '../components/common/SEO';

// Lazy load below-the-fold components
const BenefitsCard = lazy(() => import('../components/BenefitsCard'));
const FAQ = lazy(() => import('../components/FAQ'));
const CTA = lazy(() => import('../components/CTA'));
const Footer = lazy(() => import('../components/Footer'));
const PreLoginOffersPopup = lazy(() => import('../components/common/PreLoginOffersPopup'));
const ProfessionalToolkit = lazy(() => import('../components/ProfessionalToolkit'));
const OrgPortalTeaser = lazy(() => import('../components/OrgPortalTeaser'));
const CitySelection = lazy(() => import('./CitySelection'));
const CityStrip = lazy(() => import('../components/CityStrip'));

const S3_BASE = import.meta.env.VITE_S3_ASSETS_URL || '';

const Home = () => {
  const selectedCity = useSelector((store) => store?.workspaceFilter?.selectedCity || 'Jaipur');
  const [showScroll, setShowScroll] = useState(false);
  const [showCityModal, setShowCityModal] = useState(false);

  useEffect(() => {
    if (!localStorage.getItem('wl_city')) {
      setShowCityModal(true);
    }
  }, []);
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
    {
      icon: '247Access',
      title: 'Flexible Booking',
      description: 'Book by the hour, day, week, or month — pay only for what you use',
    },
    {
      icon: 'MeetingRoom',
      title: 'Vibrant Community',
      description: 'Join a growing network of remote professionals, freelancers, and creators',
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
    <div className="font-outfit bg-white text-gray-900 w-full overflow-x-hidden">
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

      {/* Hero Section */}
      <div className="relative overflow-hidden">
        <div className="relative z-10">
          <Hero
            title={`Flexible Office Spaces in ${selectedCity}`}
            description="Discover the perfect workspace tailored to your needs. From vibrant coworking communities to private managed offices."
            ctaText="Explore Spaces"
            ctaLink="/events"
          />
        </div>
      </div>

      {showCityModal && (
        <Suspense fallback={null}>
          <CitySelection onClose={() => setShowCityModal(false)} />
        </Suspense>
      )}

      <Suspense fallback={<div className="min-h-screen flex items-center justify-center">Loading...</div>}>
        {/* Multi-City Strip */}
        <CityStrip />

        {/* WP Toolkit Section */}
        <div className="bg-gradient-to-b from-slate-50 to-white">
          <ProfessionalToolkit />
        </div>

        {/* Additional Benefits Section */}
        <section className="py-24 px-4 content-visibility-auto relative overflow-hidden bg-gradient-to-b from-[#0d9488] to-[#0b7e74]">
          {/* Subtle texture orbs */}
          <div className="absolute inset-0 pointer-events-none">
            <div className="absolute -top-20 -left-20 w-80 h-80 bg-white/5 rounded-full blur-[80px]" />
            <div className="absolute -bottom-20 -right-20 w-80 h-80 bg-white/5 rounded-full blur-[80px]" />
            <div
              className="absolute inset-0 opacity-[0.03]"
              style={{
                backgroundImage: `radial-gradient(circle at 1px 1px, white 1px, transparent 0)`,
                backgroundSize: '32px 32px',
              }}
            />
          </div>
          <div className="container mx-auto relative z-10">
            <h2 className="text-lg md:text-xl lg:text-2xl xl:text-3xl font-bold text-center text-white mb-3 fade-in">
              EXCLUSIVE BENEFITS
            </h2>
            <p className="text-teal-100/70 text-center text-sm md:text-base max-w-lg mx-auto mb-4 fade-in">
              Every workspace comes loaded with perks designed for productive, comfortable work sessions.
            </p>
            <div className="w-full max-w-3xl mx-auto h-px bg-white/30 mb-14 fade-in"></div>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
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
                    darkMode={true}
                  />
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Workspace Offering Carousel */}
        {/* <section
          className="py-16 px-4 bg-gray-50 content-visibility-auto border-t border-gray-200"
          data-aos="fade-up"
          data-aos-duration="1000"
          data-aos-easing="ease-in-out"
        >
          <div className="container mx-auto">
            <h2 className="text-lg md:text-xl lg:text-2xl xl:text-3xl font-bold text-center text-teal-400 mb-4 fade-in">OUR WORKPLACE OFFERING</h2>
            <div className="w-full max-w-3xl mx-auto h-px bg-[#0d9488] mb-12 fade-in"></div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 max-w-6xl mx-auto fade-in">
              {workspaceImages.map((workspace, index) => {
                let spanClasses = 'col-span-1';
                if (workspace.title === 'Meeting Room' || workspace.title === 'Cafe Workspace' || workspace.title === 'Hotel Workspace') {
                  spanClasses = 'col-span-1 md:col-span-2';
                }
                return (
                  <div key={index} className={`overflow-hidden rounded-2xl relative group ${spanClasses} shadow-sm border border-gray-100 bg-white`}>
                    {typeof workspace.image === 'string' ? (
                      <img
                        src={workspace.image}
                        alt={workspace.title}
                        loading="lazy"
                        className="w-full h-full min-h-[250px] object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                    ) : (
                      <div className="w-full h-full min-h-[250px] flex items-center justify-center bg-teal-50/50 text-teal-600 transition-transform duration-700 group-hover:scale-105">
                        {React.cloneElement(workspace.image, {
                          alt: workspace.title,
                          className: 'w-24 h-24 object-contain opacity-80',
                        })}
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-gray-900/90 via-gray-900/40 to-transparent flex flex-col justify-end p-5 text-white opacity-90 group-hover:opacity-100 transition-opacity">
                      <h3 className="text-xl md:text-2xl font-bold mb-1">{workspace.title}</h3>
                      <p className="text-white/80 text-sm line-clamp-2">{workspace.description}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section> */}

        {/* Featured Workspace */}
        <section
          className="py-20 px-4 content-visibility-auto bg-white"
          data-aos="fade-up"
          data-aos-duration="1000"
          data-aos-easing="ease-in-out"
        >
          <div className="container mx-auto max-w-6xl">
            <div className="bg-[#0d9488] rounded-3xl overflow-hidden shadow-2xl fade-in">
              <div className="flex flex-col md:flex-row">
                <div className="md:w-1/2 relative overflow-hidden">
                  <img
                    src={`${S3_BASE}/Image.webp`}
                    alt="Collaborative Workspace"
                    width="600"
                    height="400"
                    className="w-full h-full object-cover transition-transform duration-700 hover:scale-110"
                    loading="lazy"
                  />
                  <div className="absolute top-4 left-4 bg-white/20 backdrop-blur-sm text-white px-4 py-2 rounded-full text-sm lg:text-base lg:font-bold border border-white/30">
                    FEATURED
                  </div>
                </div>
                <div className="md:w-1/2 p-10 md:p-12 text-white flex flex-col justify-center">
                  <h3 className="text-lg md:text-xl lg:text-2xl font-bold mb-4">
                    Premium Workspace Experience
                  </h3>
                  <p className="mb-6 text-[#ccfbf1] leading-relaxed">
                    Experience a new level of productivity in our premium workspaces designed for
                    focus and collaboration. Enjoy ergonomic furniture, high-speed internet, and a
                    vibrant community of professionals.
                  </p>
                  <ul className="space-y-3 mb-8">
                    <li className="flex items-center gap-3 text-teal-100/90 text-sm">
                      <span className="w-5 h-5 rounded-full bg-white/15 border border-white/25 flex items-center justify-center shrink-0">
                        <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" /></svg>
                      </span>
                      High-speed Wi-Fi & unlimited charging stations
                    </li>
                    <li className="flex items-center gap-3 text-teal-100/90 text-sm">
                      <span className="w-5 h-5 rounded-full bg-white/15 border border-white/25 flex items-center justify-center shrink-0">
                        <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" /></svg>
                      </span>
                      Ergonomic seating & quiet work zones
                    </li>
                    <li className="flex items-center gap-3 text-teal-100/90 text-sm">
                      <span className="w-5 h-5 rounded-full bg-white/15 border border-white/25 flex items-center justify-center shrink-0">
                        <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" /></svg>
                      </span>
                      Community of 10K+ professionals & growing
                    </li>
                  </ul>
                  <div className="flex space-x-4">
                    <Link to="/signin">
                      <div className="inline-flex items-center justify-center gap-2 whitespace-nowrap bg-white text-[#0d9488] hover:bg-teal-50 transition-colors font-semibold rounded-full px-6 py-2.5 flex">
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

        {/* Organization Portal Teaser */}
        <section className="content-visibility-auto">
          <OrgPortalTeaser />
        </section>

        <div className="bg-gray-50 border-t border-gray-100">
          <FAQ />
        </div>

        {/* Call To Action */}
        <section className="content-visibility-auto">
          <CTA />
        </section>
        <div id="footer">
          <Footer />
        </div>
        <PreLoginOffersPopup />
      </Suspense>
    </div>
  );
};

export default Home;
