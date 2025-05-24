// import React, { useEffect } from "react";
// import { Link } from "react-router-dom";
// import { IoArrowForwardSharp } from "react-icons/io5";
// import AOS from 'aos';
// import 'aos/dist/aos.css';

// const Hero = ({ title, description, imageUrl, ctaText, ctaLink }) => {
//     useEffect(() => {
//       AOS.init();
//     }, [])
//   return (
//     <section className="py-16 px-4 md:py-24 bg-gradient-to-r from-teal-50 to-teal-100">
//       <div className="container mx-auto">
//         <div className="flex flex-col md:flex-row items-center justify-between">
//           <div className="md:w-1/2 mb-10 md:mb-0 md:pr-12" >
//             <h1 className="text-3xl md:text-4xl font-bold text-teal-800 mb-6">
//               {title}
//             </h1>
//             <p className="text-gray-700 mb-8 text-lg">
//               {description}
//             </p>
//             <Link to={ctaLink}>
//               <div className="inline-flex items-center justify-center gap-2 whitespace-nowrap bg-teal-600 hover:bg-teal-700 text-white px-8 py-3 rounded-md transition-colors font-medium text-lg">
//                 {ctaText}
//                 <IoArrowForwardSharp className="ml-2 h-5 w-5" />
//               </div>
//             </Link>
//           </div>
//           <div className="md:w-1/2" >
//             <div className="relative">
//               <div className="absolute inset-0 bg-teal-600 rounded-lg transform translate-x-4 translate-y-4 opacity-20"></div>
//               <img
//                 src={imageUrl}
//                 alt="WorkLeisure Space"
//                 className="relative z-10 rounded-lg shadow-xl w-full"
//               />
//             </div>
//           </div>
//         </div>
//       </div>
//     </section>
//   );
// };

// export default Hero;



import React, { useState, useEffect } from "react";
import { FaArrowRight, FaChevronLeft, FaChevronRight } from "react-icons/fa";


const Hero = () => {
  const [currentSlide, setCurrentSlide] = useState(0);

  const slides = [
    {
      title: "WorkLeisure: Redefining the remote work experience",
      description: "Partner with us to turn your cafe or entity into a sought-after workspace for remote professionals. Attract a new crowd seeking high-speed internet, comfort, and great dining. Connect with freelancers and small businesses through our innovative app and grow your business effortlessly.",
      imageUrl: " /people-having-fun-their-break-time.webp",
      ctaText: "JOIN NOW",
      ctaLink: "/join"
    },
    {
      title: "What is Lorem Ipsum?",
      description: "Lorem Ipsum is simply dummy text of the printing and typesetting industry.",
      imageUrl: "/group-four-south-asian-men-s-posed-business-meeting-cafe-indians-work-with-laptops-together-using-various-gadgets-having-conversation.webp",
      ctaText: "GET STARTED",
      ctaLink: "/start"
    },
    {
      title: "Premium Workspaces for Modern Professionals",
      description: "Join a network of curated spaces designed for productivity. From cozy cafes to dedicated co-working areas, find your perfect work environment. Access high-speed internet, comfortable seating, and a community of like-minded professionals.",
      imageUrl: "/cheerful-entrepreneur-greeting-new-business-partner.webp",
      ctaText: "EXPLORE SPACES",
      ctaLink: "/explore"
    }
  ];

  // Auto-advance slides
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 5000);

    return () => clearInterval(timer);
  }, [slides.length]);

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % slides.length);
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const goToSlide = (index) => {
    setCurrentSlide(index);
  };

  const currentSlideData = slides[currentSlide];

  return (
    <section className="relative py-16 px-2 md:px-10 md:py-24 bg-gradient-to-br from-teal-50 via-emerald-50 to-cyan-50 overflow-hidden">
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-5">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_80%,_rgba(120,219,226,0.3)_0%,_transparent_50%)]"></div>
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_20%,_rgba(16,185,129,0.3)_0%,_transparent_50%)]"></div>
      </div>

      <div className="container mx-auto">
        <div className="flex flex-col md:flex-row items-center justify-between min-h-[600px]">
          {/* Content Section */}
          <div className="md:w-1/2 mb-10 md:mb-0 md:pr-12">
            <div className="space-y-6">
              <h1 
                key={`title-${currentSlide}`}
                className="text-3xl md:text-4xl font-bold text-teal-800 mb-6 leading-tight animate-fade-in"
              >
                {currentSlideData.title}
              </h1>
              
              <p 
                key={`desc-${currentSlide}`}
                className="text-gray-700 mb-8 text-lg animate-fade-in"
                style={{ animationDelay: '0.2s' }}
              >
                {currentSlideData.description}
              </p>
              
              <div 
                key={`cta-${currentSlide}`}
                className="animate-fade-in"
                style={{ animationDelay: '0.4s' }}
              >
                <div className="inline-flex items-center justify-center gap-2 whitespace-nowrap bg-teal-600 hover:bg-teal-700 text-white px-8 py-3 rounded-md font-medium text-lg transition-all duration-300 hover:shadow-xl hover:scale-105 group">
                  {currentSlideData.ctaText}
                  <FaArrowRight className="ml-2 h-5 w-5 transition-transform group-hover:translate-x-1" />
                </div>
              </div>
            </div>

            {/* Navigation Dots */}
            <div className="flex space-x-3 mt-12">
              {slides.map((_, index) => (
                <button
                  key={index}
                  onClick={() => goToSlide(index)}
                  className={`w-3 h-3 rounded-full transition-all duration-300 ${
                    index === currentSlide 
                      ? 'bg-teal-600 w-8' 
                      : 'bg-teal-300 hover:bg-teal-400'
                  }`}
                  aria-label={`Go to slide ${index + 1}`}
                />
              ))}
            </div>
          </div>

          {/* Image Section */}
          <div className="md:w-1/2 relative">
            <div className="relative group">
              {/* Shadow Effect */}
              <div className="absolute inset-0 bg-gradient-to-br from-teal-600 to-emerald-600 rounded-2xl transform translate-x-6 translate-y-6 opacity-20 transition-transform group-hover:translate-x-4 group-hover:translate-y-4"></div>
              
              {/* Main Image Container */}
              <div className="relative z-10 overflow-hidden rounded-2xl shadow-2xl">
                <img
                  key={`image-${currentSlide}`}
                  src={currentSlideData.imageUrl}
                  alt="WorkLeisure Space"
                  className="w-full h-[400px] md:h-[500px] object-cover transition-all duration-700 ease-in-out hover:scale-105"
                />
                
                {/* Image Overlay */}
                {/* <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent"></div> */}
              </div>

              {/* Navigation Arrows */}
              <button
                onClick={prevSlide}
                className="absolute left-4 top-1/2 transform -translate-y-1/2 z-20 bg-white/90 hover:bg-white text-teal-600 p-3 rounded-full shadow-lg transition-all duration-300 hover:scale-110 group/arrow"
                aria-label="Previous slide"
              >
                <FaChevronLeft className="h-6 w-6 transition-transform group-hover/arrow:-translate-x-0.5" />
              </button>
              
              <button
                onClick={nextSlide}
                className="absolute right-4 top-1/2 transform -translate-y-1/2 z-20 bg-white/90 hover:bg-white text-teal-600 p-3 rounded-full shadow-lg transition-all duration-300 hover:scale-110 group/arrow"
                aria-label="Next slide"
              >
                <FaChevronRight className="h-6 w-6 transition-transform group-hover/arrow:translate-x-0.5" />
              </button>
            </div>

            {/* Slide Counter */}
            <div className="absolute top-4 right-4 z-20 bg-black/50 text-white px-3 py-1 rounded-full text-sm font-medium">
              {currentSlide + 1} / {slides.length}
            </div>
          </div>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="absolute bottom-0 left-0 w-full h-1 bg-teal-200">
        <div 
          className="h-full bg-teal-600 transition-all duration-300 ease-out"
          style={{ 
            width: `${((currentSlide + 1) / slides.length) * 100}%`
          }}
        ></div>
      </div>
    </section>
  );
};

export default Hero;