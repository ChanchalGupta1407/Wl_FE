import React, { useEffect } from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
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
import { FiBriefcase, FiCoffee, FiUsers } from 'react-icons/fi';
import { LuBuilding } from 'react-icons/lu';
import AOS from 'aos';
import 'aos/dist/aos.css';
import Vision from '../components/Vision';
import Mission from '../components/Mission';
import WhatWeDo from '../components/WhatWeDo';
import AboutUsSection from '../components/AboutUsSection';
import FAQ from '../components/FAQ';
import CTA from '../components/CTA';
import { AnimatedTestimonials } from '../components/animated-testimonials';
import SEO from '../components/common/SEO';

const Home = () => {
  // const dispatch = useDispatch();
  // const navigate = useNavigate();

  // const handleClick = () => {
  //   dispatch(addRole('entity_manager'));
  //   window.localStorage.setItem('role', 'entity_manager');
  //   navigate('/register');
  // };

  // useEffect(() => {
  //   dispatch(removeRole());
  // }, []);

  useEffect(() => {
    AOS.init();
  }, []);
  // =========================== Data ==========================

  const features = [
    {
      icon: (
        <img
          src="https://dev-workleisure-fe.s3.ap-south-1.amazonaws.com/Parking.webp"
          alt="Parking"
          className="h-16 w-16"
        />
      ),
      title: 'Parking',
      description: 'Convenient parking options available',
    },
    {
      icon: (
        <img
          src="https://dev-workleisure-fe.s3.ap-south-1.amazonaws.com/Wifi.webp"
          alt="High Speed Wi-Fi"
          className="h-16 w-16"
        />
      ),
      title: 'High Speed Wi-Fi',
      description: 'Ultra-fast internet for productivity',
    },
    {
      icon: (
        <img
          src="https://dev-workleisure-fe.s3.ap-south-1.amazonaws.com/Charging Plug.webp"
          alt="Charging Plugs"
          className="h-16 w-16"
        />
      ),
      title: 'Charging Plugs',
      description: 'Plenty of charging stations available',
    },
    {
      icon: (
        <img
          src="https://dev-workleisure-fe.s3.ap-south-1.amazonaws.com/Meeting Room.webp"
          alt="Meeting Rooms"
          className="h-16 w-16"
        />
      ),
      title: 'Meeting Rooms',
      description: 'Professional spaces for collaboration',
    },
    {
      icon: (
        <img
          src="https://dev-workleisure-fe.s3.ap-south-1.amazonaws.com/24_7 Acess.webp"
          alt="24/7 Access"
          className="h-16 w-16"
        />
      ),
      title: '24/7 Access',
      description: 'Work whenever inspiration strikes',
    },
    {
      icon: (
        <img
          src="https://dev-workleisure-fe.s3.ap-south-1.amazonaws.com/Wheel Cahir.webp"
          alt="Accessibility"
          className="h-16 w-16"
        />
      ),
      title: 'Wheel Chair Accessibility',
      description: 'Inclusive spaces for everyone',
    },
    {
      icon: (
        <img
          src="https://dev-workleisure-fe.s3.ap-south-1.amazonaws.com/Restroom.webp"
          alt="Restrooms"
          className="h-16 w-16"
        />
      ),
      title: 'Restrooms',
      description: 'Clean and well-maintained facilities',
    },
    {
      icon: (
        <img
          src="https://dev-workleisure-fe.s3.ap-south-1.amazonaws.com/Mineral Water Bottle.webp"
          alt="Mineral Water"
          className="h-16 w-16"
        />
      ),
      title: 'Mineral Water',
      description: 'Stay hydrated while you work',
    },
  ];

  const testimonials = [
    {
      image: 'https://workleisure-restaurant-fe.s3.ap-south-1.amazonaws.com/Cafe1.webp',
      name: 'Jokers The Club',
      promocode: 'Promo Code : Workleisure10',
      location: 'Malviya Nagar, Jaipur',
    },
    {
      image: 'https://workleisure-restaurant-fe.s3.ap-south-1.amazonaws.com/Cafe2.webp',
      name: 'Douse Cafe',
      promocode: 'Promo Code : Workleisure15',
      location: 'Malviya Nagar, Jaipur',
    },
    {
      image: 'https://workleisure-restaurant-fe.s3.ap-south-1.amazonaws.com/Cafe3.webp',
      name: 'kehwa restaurant (Bageecha & AC Rooftop)',
      promocode: 'Promo Code : Workleisure10',
      location: 'Bajaj Nagar, Jaipur',
    },
    {
      image: 'https://workleisure-restaurant-fe.s3.ap-south-1.amazonaws.com/Cafe4.webp',
      name: 'Just chill Cafe',
      promocode: 'Promo Code : Workleisure20',
      location: 'Sunny trade center, Mansarover, Jaipur',
    },
    {
      image: 'https://workleisure-restaurant-fe.s3.ap-south-1.amazonaws.com/Cafe5.webp',
      name: 'Tamsa Cafe',
      promocode: 'Promo Code : Workleisure10',
      location: 'Rajapark, Jaipur',
    },
    {
      image: 'https://workleisure-restaurant-fe.s3.ap-south-1.amazonaws.com/Cafe6.webp',
      name: 'Cheer Buddy Bar',
      promocode: 'Promo Code : Workleisure15',
      location: 'Shipra path, Mansarover, Jaipur',
    },
    {
      image: 'https://workleisure-restaurant-fe.s3.ap-south-1.amazonaws.com/Cafe7.webp',
      name: 'Cafe Ibiza',
      promocode: 'Promo Code : Workleisure10',
      location: ' Malviya Nagar, Jaipur',
    },
  ];

  // Animated testimonials data with quotes and designations
  const animatedTestimonials = [
    {
      src: 'https://workleisure-restaurant-fe.s3.ap-south-1.amazonaws.com/Cafe1.webp',
      name: 'Jokers The Club',
      designation: 'Malviya Nagar, Jaipur',
      quote:
        'WorkLeisure transformed our venue into a thriving workspace hub. The bookings have increased by 40% since we partnered with them.',
    },
    {
      src: 'https://workleisure-restaurant-fe.s3.ap-south-1.amazonaws.com/Cafe2.webp',
      name: 'Douse Cafe',
      designation: 'Malviya Nagar, Jaipur',
      quote:
        'The platform is incredibly user-friendly and has helped us maximize our space utilization during off-peak hours.',
    },
    {
      src: 'https://workleisure-restaurant-fe.s3.ap-south-1.amazonaws.com/Cafe3.webp',
      name: 'Kehwa Restaurant',
      designation: 'Bajaj Nagar, Jaipur',
      quote:
        "WorkLeisure's innovative approach to workspace booking has revolutionized how we think about restaurant space management.",
    },
    {
      src: 'https://workleisure-restaurant-fe.s3.ap-south-1.amazonaws.com/Cafe4.webp',
      name: 'Just Chill Cafe',
      designation: 'Sunny Trade Center, Mansarover',
      quote:
        "Our customers love the flexibility of booking workspaces, and it's created a whole new revenue stream for us.",
    },
    {
      src: 'https://workleisure-restaurant-fe.s3.ap-south-1.amazonaws.com/Cafe5.webp',
      name: 'Tamsa Cafe',
      designation: 'Rajapark, Jaipur',
      quote:
        'The integration was seamless and the support team is always there to help. Highly recommended for any venue owner.',
    },
  ];

  const workspaceImages = [
    // {
    //   image:
    //     "https://assets.architecturaldigest.in/photos/6385cf3311f0276636badfb6/16:9/w_1920,c_limit/DSC_8367-Edit-W.png",
    //   title: "Game Zone",
    //   description:
    //     "Entertainment space packed with exciting games and immersive experiences",
    // },
    {
      image: 'https://workleisure-restaurant-fe.s3.ap-south-1.amazonaws.com/Coworkingspace.png',
      title: 'Meeting Room',
      description: 'Collaborative environment designed for productivity and networking',
    },
    {
      image: 'https://workleisure-restaurant-fe.s3.ap-south-1.amazonaws.com/new+cafe.jpg',
      title: 'Cafe Workspace',
      description: 'Enjoy gourmet coffee while you work in a relaxed atmosphere',
    },
    {
      image: 'https://workleisure-restaurant-fe.s3.ap-south-1.amazonaws.com/Barr.jpg',
      title: 'Bar Workspace',
      description: 'A creative corner for solo tasks, casual meetings, and downtime drinks',
    },
    {
      image: 'https://workleisure-restaurant-fe.s3.ap-south-1.amazonaws.com/Live+Music.jpg',
      title: 'Live Music Workspace',
      description: 'Energize your workflow with live tunes and a vibrant atmosphere',
    },
    {
      image: 'https://workleisure-restaurant-fe.s3.ap-south-1.amazonaws.com/live+sports+bar.jpg',
      title: 'Live Sports Workspace',
      description: 'A high-energy space where work and matchday excitement collide',
    },
    {
      image: 'https://workleisure-restaurant-fe.s3.ap-south-1.amazonaws.com/Nature.png',
      title: 'Nature Friendly Workspace',
      description: 'Work surrounded by greenery, fresh air, and calm energy',
    },
    {
      image: 'https://workleisure-restaurant-fe.s3.ap-south-1.amazonaws.com/Pet1.png',
      title: 'Pet Friendly Workspace',
      description: 'No need to leave your buddy behind—work together, stay together',
    },
    {
      image: 'https://workleisure-restaurant-fe.s3.ap-south-1.amazonaws.com/Hotel.jpg',
      title: 'Hotel Workspace',
      description: 'A private, focused space designed for deep work and comfort',
    },
    {
      image: 'https://workleisure-restaurant-fe.s3.ap-south-1.amazonaws.com/Game-Zone2.jpg',
      title: 'Game Zone Workspace',
      description: 'Balance productivity and play in one vibrant space.',
    },
    // {
    //   image:
    //     "https://images.unsplash.com/photo-1577412647305-991150c7d163?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1740&q=80",
    //   title: "Conference Room",
    //   description:
    //     "Professional meeting spaces equipped with the latest technology",
    // },
  ];

  const benefits = [
    {
      icon: 'https://dev-workleisure-fe.s3.ap-south-1.amazonaws.com/Complimentary Refreshments.webp',
      title: 'Complimentary Refreshments',
      description: 'Enjoy coffee, tea, and snacks while you work',
    },
    {
      icon: 'https://dev-workleisure-fe.s3.ap-south-1.amazonaws.com/Networking Opportunities.webp',
      title: 'Networking Opportunities',
      description: 'Connect with like-minded professionals and grow your network',
    },
    {
      icon: 'https://dev-workleisure-fe.s3.ap-south-1.amazonaws.com/Business Services.webp',
      title: 'Business Services',
      description: 'Access to printing, scanning, and other business essentials',
    },
    {
      icon: 'https://dev-workleisure-fe.s3.ap-south-1.amazonaws.com/Prime Locations.webp',
      title: 'Prime Locations',
      description: 'Work from convenient locations across the city',
    },
  ];

  return (
    <div className="font-outfit bg-white w-full overflow-x-hidden">
      <SEO
        title="WorkLeisure | Redefining Remote Work Experience"
        description="WorkLeisure transforms cafes & spaces into work-friendly venues. High-speed Wi-Fi, comfort & community for remote professionals in Jaipur."
        keywords="coworking Jaipur, cafe workspace, WorkLeisure, remote work cafes, work from cafe Jaipur"
        canonical="https://workleisure.in/"
      />
      <Navbar />

      {/* Hero Section with parallax effect */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img
            src="https://images.unsplash.com/photo-1497215842964-222b430dc094?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1770&q=80"
            alt="Background"
            className="w-full h-full object-cover opacity-20"
          />
        </div>
        <div className="relative z-10">
          <Hero
            title="WorkLeisure Redefining the remote work experience"
            description="Partner with us to turn your cafe or entity into a sought-after workspace for remote professionals. Attract a new crowd seeking high-speed internet, comfort, and great dining. Connect with freelancers and small businesses through our innovative app and grow your business effortlessly."
            imageUrl="https://assets.architecturaldigest.in/photos/6385cf3311f0276636badfb6/16:9/w_1920,c_limit/DSC_8367-Edit-W.png"
            ctaText="JOIN NOW"
            ctaLink="/signin"
          />
        </div>
      </div>
      {/* Stats Section */}
      <section className="py-16 px-4 bg-gradient-to-r from-teal-500 to-teal-700 text-white">
        <div className="container mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            <div className="fade-in transform transition-all duration-500 hover:scale-105">
              <p className="text-2xl font-medium xl:text-4xl xl:font-bold mb-2">500+</p>
              <p className="text-teal-100">Happy Clients</p>
            </div>
            <div className="fade-in transform transition-all duration-500 hover:scale-105">
              <p className="text-2xl font-medium xl:text-4xl xl:font-bold mb-2">50+</p>
              <p className="text-teal-100">Partner Venues</p>
            </div>
            <div className="fade-in transform transition-all duration-500 hover:scale-105">
              <p className="text-2xl font-medium xl:text-4xl xl:font-bold mb-2">10K+</p>
              <p className="text-teal-100">Work Hours</p>
            </div>
            <div className="fade-in transform transition-all duration-500 hover:scale-105">
              <p className="text-2xl font-medium xl:text-4xl xl:font-bold mb-2">4.9/5</p>
              <p className="text-teal-100">Client Rating</p>
            </div>
          </div>
        </div>
      </section>
      {/* Why Choose Us Section */}
      <section className="py-10 px-4 bg-white">
        <div className="container mx-auto">
          <h2 className="text-lg md:text-xl lg:text-2xl xl:text-3xl font-bold text-center mb-4 fade-in">
            WHY CHOOSE US
          </h2>
          <div className="w-full max-w-3xl mx-auto h-px bg-teal-600 mb-12 fade-in"></div>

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
      </section>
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
          <div className="w-full max-w-3xl mx-auto h-px bg-teal-600 mb-12 fade-in"></div>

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
      <section className="py-10 px-4 bg-gradient-to-b from-teal-50 to-white">
        <div className="container mx-auto">
          <h2 className="text-lg md:text-xl lg:text-2xl xl:text-3xl font-bold text-center mb-4 fade-in">
            EXCLUSIVE BENEFITS
          </h2>
          <div className="w-full max-w-3xl mx-auto h-px bg-teal-600 mb-12 fade-in"></div>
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
      <section
        className="py-10 px-4 bg-gray-50"
        data-aos="fade-up"
        data-aos-duration="1000"
        data-aos-easing="ease-in-out"
      >
        <div className="container mx-auto">
          <h2 className="text-lg md:text-xl lg:text-2xl xl:text-3xl font-bold text-center mb-4 fade-in">
            OUR WORKPLACE OFFERING
          </h2>
          <div className="w-full max-w-3xl mx-auto h-px bg-teal-600 mb-12 fade-in"></div>

          <Carousel className="w-full max-w-5xl mx-auto fade-in">
            <CarouselContent>
              {workspaceImages.map((workspace, index) => (
                <CarouselItem key={index} className="md:basis-1/2 lg:basis-1/1">
                  <div className="p-2">
                    <div className="overflow-hidden border-none rounded-lg border bg-card text-card-foreground shadow-sm">
                      <div className="p-0 relative group">
                        <img
                          src={workspace.image}
                          alt={workspace.title}
                          className="w-full h-[300px] object-cover transition-transform duration-500 group-hover:scale-110"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-teal-900/80 to-transparent flex flex-col justify-end p-6 text-white">
                          <h3 className="text-lg xl:text-2xl font-bold mb-2">{workspace.title}</h3>
                          <p className="text-white/90 text-sm lg:text-base">
                            {workspace.description}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </CarouselItem>
              ))}
            </CarouselContent>
            <div className="flex justify-center mt-6 gap-2">
              <CarouselPrevious className="relative static transform-none mx-2 bg-teal-600 text-white hover:bg-teal-700" />
              <CarouselNext className="relative static transform-none mx-2 bg-teal-600 text-white hover:bg-teal-700" />
            </div>
          </Carousel>
        </div>
      </section>

      {/* Featured Workspace */}
      <section
        className="py-10 px-4"
        data-aos="fade-up"
        data-aos-duration="1000"
        data-aos-easing="ease-in-out"
      >
        <div className="container mx-auto">
          <div className="bg-teal-700 rounded-xl overflow-hidden shadow-2xl fade-in">
            <div className="flex flex-col md:flex-row">
              <div className="md:w-1/2 relative overflow-hidden">
                <img
                  src="https://images.unsplash.com/photo-1522071820081-009f0129c71c?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1740&q=80"
                  alt="Collaborative Workspace"
                  className="w-full h-full object-cover transition-transform duration-700 hover:scale-110"
                />
                <div className="absolute top-4 left-4 bg-teal-600 text-white px-4 py-2 rounded-full text-sm lg:text-base lg:font-bold">
                  FEATURED
                </div>
              </div>
              <div className="md:w-1/2 p-8 text-white flex flex-col justify-center">
                <h3 className="text-lg md:text-xl lg:text-2xl font-bold mb-4">
                  Premium Workspace Experience
                </h3>
                <p className="mb-6 text-teal-100">
                  Experience a new level of productivity in our premium workspaces designed for
                  focus and collaboration. Enjoy ergonomic furniture, high-speed internet, and a
                  vibrant community of professionals.
                </p>
                <div className="flex space-x-4">
                  <Link to="/signin">
                    <div className="inline-flex items-center justify-center gap-2 whitespace-nowrap bg-white hover:bg-gray-100 text-teal-700 rounded-full px-6 py-2 flex ">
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
      <section className="py-10 px-4">
        <div className="container mx-auto">
          <h2 className="text-lg md:text-xl lg:text-2xl xl:text-3xl font-bold text-center mb-4 fade-in">
            Our Venue Partner
          </h2>
          <div className="w-full max-w-3xl mx-auto h-px bg-teal-600 mb-12 fade-in"></div>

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
      </section>
      {/* Animated Testimonials Section */}
      <section className="py-16 px-4 bg-gradient-to-b from-gray-50 to-white">
        <div className="container mx-auto">
          <h2 className="text-lg md:text-xl lg:text-2xl xl:text-3xl font-bold text-center mb-4 fade-in">
            What Our Partners Say
          </h2>
          <div className="w-full max-w-3xl mx-auto h-px bg-teal-600 mb-12 fade-in"></div>
          <AnimatedTestimonials testimonials={animatedTestimonials} autoplay={true} />
        </div>
      </section>
      {/* ==FAQ======== */}

      <div>
        <FAQ />
      </div>

      {/* Call To Action */}
      <section className="py-16 px-4 bg-gradient-to-r from-teal-600 to-teal-800 text-white">
        {/* <div className="container mx-auto text-center fade-in">
          <h2 className="text-3xl md:text-4xl font-bold mb-6">
            Ready to Transform Your Venue?
          </h2>
          <p className="text-lg mb-8 max-w-2xl mx-auto">
            Join WorkLeisure today and turn your space into a thriving hub for
            remote professionals.
          </p>
          <Link href="/contact">
            <div className="inline-flex items-center justify-center gap-2 whitespace-nowrap bg-white hover:bg-gray-100 text-teal-700 rounded-full px-8 py-6 text-lg font-bold transition-transform hover:scale-105 h-10 px-4 py-2">
              Get Started Today
              <IoArrowForwardSharp className="h-5 w-5 ml-2" />
            </div>
          </Link>
        </div> */}
        <CTA />
      </section>
      <div id="footer">
        <Footer />
      </div>
    </div>
  );
};

export default Home;
