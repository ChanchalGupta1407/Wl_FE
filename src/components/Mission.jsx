import React, { useEffect } from "react";
import { LuCheckCircle, LuTarget } from "react-icons/lu";
import AOS from 'aos';
import 'aos/dist/aos.css';


const Mission = () => {
  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('animate-fade-in');
          entry.target.style.opacity = 1;
        }
      });
    }, { threshold: 0.1 });

    const hiddenElements = document.querySelectorAll('.mission-fade');
    hiddenElements.forEach((el) => {
      el.style.opacity = 0;
      observer.observe(el);
    });

    return () => {
      hiddenElements.forEach((el) => observer.unobserve(el));
    };
  }, []);
  useEffect(() => {
      AOS.init();
    }, [])

  return (
    <section className="py-20 px-4 bg-teal-700">
      <div className="container mx-auto">
        <div className="text-center mb-16 mission-fade">
          <div className="inline-block p-4 bg-white rounded-full mb-6">
            <LuTarget className="h-12 w-12 text-teal-600" />
          </div>
          <h2 className="text-4xl font-bold mb-6 text-white">Our Mission</h2>
          <div className="w-24 h-1 bg-teal-400 mx-auto mb-8"></div>
          <p className="text-xl text-teal-100 max-w-3xl mx-auto">
            To create a network of inspiring workspaces that empower professionals to work efficiently
            while enhancing their wellbeing through thoughtful amenities and community connections.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          <div className="bg-white/10 backdrop-blur-sm rounded-lg p-8 text-white border border-white/20 shadow-xl transform transition-all duration-500 hover:-translate-y-2 mission-fade"  data-aos="fade-up" data-aos-duration="1000" data-aos-easing="ease-in-out">
            <h3 className="text-2xl font-bold mb-4 flex items-center">
              <LuCheckCircle className="mr-2 text-teal-300" /> Empowerment
            </h3>
            <p className="text-teal-100">
              We empower businesses and professionals by providing inspiring spaces that foster creativity, 
              productivity and connection, helping them achieve their goals.
            </p>
          </div>
          
          <div className="bg-white/10 backdrop-blur-sm rounded-lg p-8 text-white border border-white/20 shadow-xl transform transition-all duration-500 hover:-translate-y-2 mission-fade" style={{transitionDelay: '100ms'}}  data-aos="fade-up" data-aos-duration="1000" data-aos-easing="ease-in-out">
            <h3 className="text-2xl font-bold mb-4 flex items-center">
              <LuCheckCircle className="mr-2 text-teal-300" /> Connection
            </h3>
            <p className="text-teal-100">
              We build meaningful relationships between venues, professionals, and communities, 
              creating an ecosystem where everyone benefits from shared resources and knowledge.
            </p>
          </div>
          
          <div className="bg-white/10 backdrop-blur-sm rounded-lg p-8 text-white border border-white/20 shadow-xl transform transition-all duration-500 hover:-translate-y-2 mission-fade" style={{transitionDelay: '200ms'}}  data-aos="fade-up" data-aos-duration="1000" data-aos-easing="ease-in-out">
            <h3 className="text-2xl font-bold mb-4 flex items-center">
              <LuCheckCircle className="mr-2 text-teal-300" /> Innovation
            </h3>
            <p className="text-teal-100">
              We continuously innovate to provide cutting-edge solutions that meet the evolving needs of 
              remote workers and venue owners, staying ahead in the dynamic workspace industry.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Mission;