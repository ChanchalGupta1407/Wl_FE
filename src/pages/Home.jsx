import React, { useEffect } from "react";
import Navbar from "../components/Navbar";
import AboutUs from "./AboutUs";
import Footer from "./Footer";
import "./Home.css";
import home from "../assets/home.jpeg";
import Partners from "../components/Partners";
import {
  addRole,
  removeRole,
} from "../services/Entity Manager/Entity/entitySlice";
import { useDispatch } from "react-redux";
import Process from "../components/Process";
import Offering from "../components/Offering";
import BrandPartner from "../components/BrandPartner";
import { Link, useNavigate } from "react-router-dom";
import { IoArrowForwardSharp } from "react-icons/io5";
import ProcessCard from "../components/ProcessCard";
import FeatureCard from "../components/FeatureCard";
import TestimonialCard from "../components/TestimonialCard";
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "../components/CarouselComponent";
import Hero from "../components/Hero";
import { FiBriefcase, FiClock, FiCoffee, FiMapPin, FiUsers } from "react-icons/fi";
import { LuAccessibility, LuBuilding, LuDroplets, LuMonitorSmartphone } from "react-icons/lu";
import { FaCarSide, FaWifi } from "react-icons/fa";
import { PiBathtub } from "react-icons/pi";

const Home = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleClick = () => {
    dispatch(addRole("entity_manager"));
    window.localStorage.setItem("role", "entity_manager");
    navigate("/register");
  };

  useEffect(() => {
    dispatch(removeRole());
  }, []);


// =========================== Data ==========================

const features = [
  { 
    icon: <FaCarSide className="h-8 w-8 text-teal-600" />, 
    title: "Parking", 
    description: "Convenient parking options available" 
  },
  { 
    icon: <FaWifi className="h-8 w-8 text-teal-600" />, 
    title: "High Speed Wi-Fi", 
    description: "Ultra-fast internet for productivity" 
  },
  { 
    icon: <LuMonitorSmartphone className="h-8 w-8 text-teal-600" />, 
    title: "Charging Plugs", 
    description: "Plenty of charging stations available" 
  },
  { 
    icon: <FiMapPin className="h-8 w-8 text-teal-600" />, 
    title: "Meeting Rooms", 
    description: "Professional spaces for collaboration" 
  },
  { 
    icon: <FiClock className="h-8 w-8 text-teal-600" />, 
    title: "24/7 Access", 
    description: "Work whenever inspiration strikes" 
  },
  { 
    icon: <LuAccessibility className="h-8 w-8 text-teal-600" />, 
    title: "Wheel Chair Accessibility", 
    description: "Inclusive spaces for everyone" 
  },
  { 
    icon: <PiBathtub className="h-8 w-8 text-teal-600" />, 
    title: "Restrooms", 
    description: "Clean and well-maintained facilities" 
  },
  { 
    icon: <LuDroplets className="h-8 w-8 text-teal-600" />, 
    title: "Mineral Water", 
    description: "Stay hydrated while you work" 
  }
];

const process = [
  {
    icon: "https://assets.architecturaldigest.in/photos/6385cf3311f0276636badfb6/16:9/w_1920,c_limit/DSC_8367-Edit-W.png",
    title: "Working Professional",
    description: "Workleisure is your go-to platform for seamless work-life integration. Discover a range of curated venues and leisure activities tailored to your needs"
  },
  {
    icon: "https://assets.architecturaldigest.in/photos/6385cf3311f0276636badfb6/16:9/w_1920,c_limit/DSC_8367-Edit-W.png",
    title: "Entity Owner",
    subtitle: "(Cafe, Entity, Hotel)",
    description: "Workleisure, led by a visionary, transforms your entity into a vibrant workspace hub, blending work and leisure to attract professionals and boost revenue."
  },
  {
    icon: "https://assets.architecturaldigest.in/photos/6385cf3311f0276636badfb6/16:9/w_1920,c_limit/DSC_8367-Edit-W.png",
    title: "Referral Partner",
    description: "Join Workleisure's referral partner program to connect your business with remote professionals and boost your venue's visibility."
  }
];

const testimonials = [
  {
    image: "https://assets.architecturaldigest.in/photos/6385cf3311f0276636badfb6/16:9/w_1920,c_limit/DSC_8367-Edit-W.png",
    name: "On the Go Joe",
    review: "It was great working with workleisure, very professional at working.",
    location: "Mahesh Nagar, Jaipur"
  },
  {
    image: "https://assets.architecturaldigest.in/photos/6385cf3311f0276636badfb6/16:9/w_1920,c_limit/DSC_8367-Edit-W.png",
    name: "Pop-Up Perk",
    review: "Workleisure helped me attract more customers. Highly recommend!",
    location: "Gopalpura Road, Jaipur"
  },
  {
    image: "https://assets.architecturaldigest.in/photos/6385cf3311f0276636badfb6/16:9/w_1920,c_limit/DSC_8367-Edit-W.png",
    name: "The Traveling Bean",
    review: "Great experience! Professional and seamless collaboration. Highly recommend!",
    location: "Malviya Nagar, Jaipur"
  }
];

const workspaceImages = [
  {
    image: "https://assets.architecturaldigest.in/photos/6385cf3311f0276636badfb6/16:9/w_1920,c_limit/DSC_8367-Edit-W.png",
    title: "Game Zone",
    description: "Entertainment space packed with exciting games and immersive experiences"
  },
  {
    image: "https://images.unsplash.com/photo-1497366754035-f200968a6e72?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1740&q=80",
    title: "Co-working Space",
    description: "Collaborative environment designed for productivity and networking"
  },
  {
    image: "https://images.unsplash.com/photo-1517502884422-41eaead166d4?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1925&q=80",
    title: "Cafe Workspace",
    description: "Enjoy gourmet coffee while you work in a relaxed atmosphere"
  },
  {
    image: "https://images.unsplash.com/photo-1577412647305-991150c7d163?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1740&q=80",
    title: "Conference Room",
    description: "Professional meeting spaces equipped with the latest technology"
  }
];

const benefits = [
  {
    icon: <FiCoffee className="h-12 w-12 text-teal-600" />,
    title: "Complimentary Refreshments",
    description: "Enjoy free coffee, tea, and snacks while you work",
  },
  {
    icon: <FiUsers className="h-12 w-12 text-teal-600" />,
    title: "Networking Opportunities",
    description: "Connect with like-minded professionals and grow your network",
  },
  {
    icon: <FiBriefcase className="h-12 w-12 text-teal-600" />,
    title: "Business Services",
    description: "Access to printing, scanning, and other business essentials",
  },
  {
    icon: <LuBuilding className="h-12 w-12 text-teal-600" />,
    title: "Prime Locations",
    description: "Work from convenient locations across the city",
  }
];

  return (
    <div className="font-outfit bg-white w-full overflow-x-hidden">
      <Navbar />

      {/* <div className="w-full bg-white container max-w-full flex flex-col-reverse lg:flex-row items-center py-5 px-4 lg:px-8">
        <div className="lg:w-1/2 w-full text-center lg:text-center mt-0 sm:mt-4 md:mt-0">
          <div>
            <h1 className="text-2xl sm:text-3xl lg:text-2xl font-serif text-color font-extrabold leading-tight">
              Partner With WorkLeisure – Elevate Your Venue
            </h1>
          </div>
          <div>
            <p className="mt-7 text-sm sm:text-base lg:text-lg text-gray-600 font-Montserrat, sans-serif leading-relaxed">
              Partner with us to turn your cafe or entity into a sought-after
              workspace for remote professionals. Attract a new crowd seeking
              high-speed internet, comfort, and great dining. Connect with
              freelancers and small businesses through our innovative app and
              grow your business effortlessly.
            </p>
          </div>
          <div>
            <button
              className="mt-12 button text-white text-sm sm:text-base px-6 py-3 rounded-lg shadow-lg transition duration-300 ease-in-out"
              onClick={handleClick}
            >
              JOIN NOW
            </button>
          </div>
        </div>

        <div className="lg:w-1/2 w-full flex justify-center lg:justify-end mb-8 lg:mb-0">
          <img
            src={home}
            alt="WorkLeisure Coffee Shop Illustration"
            className="w-full max-w-sm sm:max-w-md lg:max-w-xl md:max-w-2xl h-auto"
          />
        </div>
      </div> */}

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
            title="Partner With WorkLeisure – Elevate Your Venue"
            description="Partner with us to turn your cafe or entity into a sought-after workspace for remote professionals. Attract a new crowd seeking high-speed internet, comfort, and great dining. Connect with freelancers and small businesses through our innovative app and grow your business effortlessly."
            imageUrl="https://assets.architecturaldigest.in/photos/6385cf3311f0276636badfb6/16:9/w_1920,c_limit/DSC_8367-Edit-W.png"
            ctaText="JOIN NOW"
            ctaLink="/contact"
          />
        </div>
      </div>
{/* Stats Section */}
<section className="py-16 px-4 bg-gradient-to-r from-teal-500 to-teal-700 text-white">
        <div className="container mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            <div className="fade-in transform transition-all duration-500 hover:scale-105">
              <h3 className="text-4xl font-bold mb-2">500+</h3>
              <p className="text-teal-100">Happy Clients</p>
            </div>
            <div className="fade-in transform transition-all duration-500 hover:scale-105">
              <h3 className="text-4xl font-bold mb-2">50+</h3>
              <p className="text-teal-100">Partner Venues</p>
            </div>
            <div className="fade-in transform transition-all duration-500 hover:scale-105">
              <h3 className="text-4xl font-bold mb-2">10K+</h3>
              <p className="text-teal-100">Work Hours</p>
            </div>
            <div className="fade-in transform transition-all duration-500 hover:scale-105">
              <h3 className="text-4xl font-bold mb-2">4.9/5</h3>
              <p className="text-teal-100">Client Rating</p>
            </div>
          </div>
        </div>
      </section>

       {/* Our Process Section */}
       <section className="py-20 px-4 bg-gray-50">
        <div className="container mx-auto">
          <h2 className="text-3xl font-bold text-center mb-4 fade-in">OUR PROCESS</h2>
          <div className="w-full max-w-3xl mx-auto h-px bg-teal-600 mb-12 fade-in"></div>
          
          <div className="grid md:grid-cols-3 gap-8">
            {process.map((item, index) => (
              <div key={index} className="fade-in transform transition-all duration-500 hover:-translate-y-2">
                <ProcessCard 
                  icon={item.icon}
                  title={item.title}
                  subtitle={item.subtitle}
                  description={item.description}
                />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Why Choose Us Section */}
      <section className="py-20 px-4 bg-white">
        <div className="container mx-auto">
          <h2 className="text-3xl font-bold text-center mb-4 fade-in">WHY CHOOSE US</h2>
          <div className="w-full max-w-3xl mx-auto h-px bg-teal-600 mb-12 fade-in"></div>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {features.map((feature, index) => (
              <div key={index} className="fade-in" style={{ transitionDelay: `${index * 100}ms` }}>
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

        {/* Additional Benefits Section */}
        <section className="py-20 px-4 bg-gradient-to-b from-teal-50 to-white">
        <div className="container mx-auto">
          <h2 className="text-3xl font-bold text-center mb-4 fade-in">EXCLUSIVE BENEFITS</h2>
          <div className="w-full max-w-3xl mx-auto h-px bg-teal-600 mb-12 fade-in"></div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {benefits.map((benefit, index) => (
              <div key={index} className="bg-white p-8 rounded-xl shadow-lg text-center fade-in transform transition-all duration-500 hover:-translate-y-2">
                <div className="bg-teal-50 w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-6">
                  {benefit.icon}
                </div>
                <h3 className="text-xl font-bold mb-3 text-teal-800">{benefit.title}</h3>
                <p className="text-gray-600">{benefit.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

       {/* Workspace Offering Carousel */}
       <section className="py-20 px-4 bg-gray-50">
        <div className="container mx-auto">
          <h2 className="text-3xl font-bold text-center mb-4 fade-in">OUR WORKPLACE OFFERING</h2>
          <div className="w-full max-w-3xl mx-auto h-px bg-teal-600 mb-12 fade-in"></div>
          
          <Carousel className="w-full max-w-5xl mx-auto fade-in">
            <CarouselContent>
              {workspaceImages.map((workspace, index) => (
                <CarouselItem key={index} className="md:basis-1/2 lg:basis-1/1">
                  <div className="p-2">
                    <div className="overflow-hidden border-none shadow-xl rounded-lg border bg-card text-card-foreground shadow-sm">
                      <div className="p-0 relative group">
                        <img 
                          src={workspace.image} 
                          alt={workspace.title} 
                          className="w-full h-[300px] object-cover transition-transform duration-500 group-hover:scale-110"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-teal-900/80 to-transparent flex flex-col justify-end p-6 text-white">
                          <h3 className="text-2xl font-bold mb-2">{workspace.title}</h3>
                          <p className="text-white/90">{workspace.description}</p>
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
      <section className="py-20 px-4">
        <div className="container mx-auto">
          <div className="bg-teal-700 rounded-xl overflow-hidden shadow-2xl fade-in">
            <div className="flex flex-col md:flex-row">
              <div className="md:w-1/2 relative overflow-hidden">
                <img
                  src="https://images.unsplash.com/photo-1522071820081-009f0129c71c?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1740&q=80"
                  alt="Collaborative Workspace"
                  className="w-full h-full object-cover transition-transform duration-700 hover:scale-110"
                />
                <div className="absolute top-4 left-4 bg-teal-600 text-white px-4 py-2 rounded-full text-sm font-bold">
                  FEATURED
                </div>
              </div>
              <div className="md:w-1/2 p-8 text-white flex flex-col justify-center">
                <h3 className="text-2xl font-bold mb-4">Premium Workspace Experience</h3>
                <p className="mb-6 text-teal-100">
                  Experience a new level of productivity in our premium workspaces designed for focus and collaboration. Enjoy ergonomic furniture, high-speed internet, and a vibrant community of professionals.
                </p>
                <div className="flex space-x-4">
                  <Link href="/contact">
                    <div className="inline-flex items-center justify-center gap-2 whitespace-nowrap bg-white hover:bg-gray-100 text-teal-700 rounded-full px-6 py-2 flex items-center">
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
       <section className="py-20 px-4">
        <div className="container mx-auto">
          <h2 className="text-3xl font-bold text-center mb-4 fade-in">OUR BRANDING PARTNER</h2>
          <div className="w-full max-w-3xl mx-auto h-px bg-teal-600 mb-12 fade-in"></div>
          
          <div className="grid md:grid-cols-3 gap-8">
            {testimonials.map((testimonial, index) => (
              <div key={index} className="fade-in" style={{ transitionDelay: `${index * 150}ms` }}>
                <TestimonialCard 
                  image={testimonial.image}
                  name={testimonial.name}
                  review={testimonial.review}
                  location={testimonial.location}
                />
              </div>
            ))}
          </div>
        </div>
      </section>
      {/* <div id="about" className="mt-2">
        <AboutUs />
      </div>
      <div id="Offering" className="mt-2">
        <Process />
      </div>
      <div id="Partners" className="mt-2">
        <Partners />
      </div>
      <div id="Partners" className="mt-2">
        <Offering />
      </div>
      <div id="Partners" className="mt-2">
        <BrandPartner />
      </div> */}
      {/* Call To Action */}
      <section className="py-16 px-4 bg-gradient-to-r from-teal-600 to-teal-800 text-white">
        <div className="container mx-auto text-center fade-in">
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
        </div>
      </section>
      <div id="footer">
        <Footer />
      </div>
    </div>
  );
};

export default Home;
