// import React, { useEffect } from "react";
// import { LuCheckCircle, LuTarget } from "react-icons/lu";
// import AOS from 'aos';
// import 'aos/dist/aos.css';

// const Mission = () => {
//   useEffect(() => {
//     const observer = new IntersectionObserver((entries) => {
//       entries.forEach((entry) => {
//         if (entry.isIntersecting) {
//           entry.target.classList.add('animate-fade-in');
//           entry.target.style.opacity = 1;
//         }
//       });
//     }, { threshold: 0.1 });

//     const hiddenElements = document.querySelectorAll('.mission-fade');
//     hiddenElements.forEach((el) => {
//       el.style.opacity = 0;
//       observer.observe(el);
//     });

//     return () => {
//       hiddenElements.forEach((el) => observer.unobserve(el));
//     };
//   }, []);
//   useEffect(() => {
//       AOS.init();
//     }, [])

//   return (
//     <section className="py-10 px-4 bg-teal-700">
//       <div className="container mx-auto">
//         <div className="text-center mb-16 mission-fade">
//           <div className="inline-block p-4 bg-white rounded-full mb-6">
//             <LuTarget className="h-12 w-12 text-teal-600" />
//           </div>
//           <h2 className="text-4xl font-bold mb-6 text-white">Our Mission</h2>
//           <div className="w-24 h-1 bg-teal-400 mx-auto mb-8"></div>
//           <p className="text-xl text-teal-100 max-w-3xl mx-auto">
//             To create a network of inspiring workspaces that empower professionals to work efficiently
//             while enhancing their wellbeing through thoughtful amenities and community connections.
//           </p>
//         </div>

//         <div className="grid md:grid-cols-3 gap-8">
//           <div className="bg-white/10 backdrop-blur-sm rounded-lg p-8 text-white border border-white/20 shadow-xl transform transition-all duration-500 hover:-translate-y-2 mission-fade"  data-aos="fade-up" data-aos-duration="1000" data-aos-easing="ease-in-out">
//             <h3 className="text-2xl font-bold mb-4 flex items-center">
//               <LuCheckCircle className="mr-2 text-teal-300" /> Empowerment
//             </h3>
//             <p className="text-teal-100">
//               We empower businesses and professionals by providing inspiring spaces that foster creativity,
//               productivity and connection, helping them achieve their goals.
//             </p>
//           </div>

//           <div className="bg-white/10 backdrop-blur-sm rounded-lg p-8 text-white border border-white/20 shadow-xl transform transition-all duration-500 hover:-translate-y-2 mission-fade" style={{transitionDelay: '100ms'}}  data-aos="fade-up" data-aos-duration="1000" data-aos-easing="ease-in-out">
//             <h3 className="text-2xl font-bold mb-4 flex items-center">
//               <LuCheckCircle className="mr-2 text-teal-300" /> Networking
//             </h3>
//             <p className="text-teal-100">
//               We build meaningful relationships between venues, professionals, and communities,
//               creating an ecosystem where everyone benefits from shared resources and knowledge.
//             </p>
//           </div>

//           <div className="bg-white/10 backdrop-blur-sm rounded-lg p-8 text-white border border-white/20 shadow-xl transform transition-all duration-500 hover:-translate-y-2 mission-fade" style={{transitionDelay: '200ms'}}  data-aos="fade-up" data-aos-duration="1000" data-aos-easing="ease-in-out">
//             <h3 className="text-2xl font-bold mb-4 flex items-center">
//               <LuCheckCircle className="mr-2 text-teal-300" /> Innovation
//             </h3>
//             <p className="text-teal-100">
//               We continuously innovate to provide cutting-edge solutions that meet the evolving needs of
//               remote workers and venue owners, staying ahead in the dynamic workspace industry.
//             </p>
//           </div>
//         </div>
//       </div>
//     </section>
//   );
// };

// export default Mission;

import React, { useEffect } from 'react';
import { AiFillCheckCircle } from 'react-icons/ai';
import { LuTarget } from 'react-icons/lu';
import { getS3url } from '../utils/Constant';
const S3Url = getS3url();

const Mission = () => {
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('animate-fade-in');
            entry.target.style.opacity = 1;
          }
        });
      },
      { threshold: 0.1 },
    );

    const hiddenElements = document.querySelectorAll('.mission-fade');
    hiddenElements.forEach((el) => {
      el.style.opacity = 0;
      observer.observe(el);
    });

    return () => {
      hiddenElements.forEach((el) => observer.unobserve(el));
    };
  }, []);

  return (
    <section className="py-20 px-4 bg-teal-700 relative overflow-hidden">
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-0 left-0 w-full h-full bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI2MCIgaGVpZ2h0PSI2MCIgdmlld0JveD0iMCAwIDYwIDYwIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmZmZmYiIGZpbGwtb3BhY2l0eT0iMC40Ij48cGF0aCBkPSJNMzYgMzRjMC0yLjIgMS44LTQgNC00czQgMS44IDQgNC0xLjggNC00IDQtNC0xLjgtNC00bTAtMTZjMC0yLjIgMS44LTQgNC00czQgMS44IDQgNC0xLjggNC00IDQtNC0xLjgtNC00bTE2IDE2YzAtMi4yIDEuOC00IDQtNHM0IDEuOCA0IDQtMS44IDQtNCA0LTQtMS44LTQtNG0tMTYgMTZjMC0yLjIgMS44LTQgNC00czQgMS44IDQgNC0xLjggNC00IDQtNC0xLjgtNC00bTE2IDE2YzAtMi4yIDEuOC00IDQtNHM0IDEuOCA0IDQtMS44IDQtNCA0LTQtMS44LTQtNG0tMzItMzJjMC0yLjIgMS44LTQgNC00czQgMS44IDQgNC0xLjggNC00IDQtNC0xLjgtNC00bTE2LTE2YzAtMi4yIDEuOC00IDQtNHM0IDEuOCA0IDQtMS44IDQtNCA0LTQtMS44LTQtNG0tMTYgMzJjMC0yLjIgMS44LTQgNC00czQgMS44IDQgNC0xLjggNC00IDQtNC0xLjgtNC00TTIwIDE4YzAtMi4yIDEuOC00IDQtNHM0IDEuOCA0IDQtMS44IDQtNCA0LTQtMS44LTQtNG0wIDMyYzAtMi4yIDEuOC00IDQtNHM0IDEuOCA0IDQtMS44IDQtNCA0LTQtMS44LTQtNG0tMTYtMTZjMC0yLjIgMS44LTQgNC00czQgMS44IDQgNC0xLjggNC00IDQtNC0xLjgtNC00bTE2IDE2YzAtMi4yIDEuOC00IDQtNHM0IDEuOCA0IDQtMS44IDQtNCA0LTQtMS44LTQtNG0tMTYgMTZjMC0yLjIgMS44LTQgNC00czQgMS44IDQgNC0xLjggNC00IDQtNC0xLjgtNC00Ij48L3BhdGg+PC9nPjwvZz48L3N2Zz4=')]"></div>
      </div>

      <div className="container mx-auto">
        <div className="flex flex-col lg:flex-row lg:items-center">
          {/* Left side: Mission text */}
          <div className="lg:w-1/2 mb-10 lg:mb-0 mission-fade pr-0 lg:pr-12">
            <div className="inline-block p-2 lg:p-1 bg-white rounded-full mb-6">
              <img
                src={`https://${S3Url}.s3.ap-south-1.amazonaws.com/ourMission.webp`}
                alt="Target"
                className="h-8 w-8 xl:h-20 xl:w-20 object-contain"
              />
            </div>
            <h2 className="text-lg md:text-xl lg:text-2xl xl:text-3xl font-bold mb-6 text-white">
              Our Mission
            </h2>
            <div className="w-24 h-1 bg-teal-400 mb-8"></div>
            <p className="text-base md:text-lg lg:text-xl text-teal-100 mb-8">
              To create a network of inspiring workspaces that empower professionals to work
              efficiently while enhancing their wellbeing through thoughtful amenities and community
              connections.
            </p>
            {/* <button className="bg-white hover:bg-teal-50 text-teal-700 font-semibold py-3 px-6 rounded-lg transition-all duration-300 transform hover:-translate-y-1 hover:shadow-lg">
              Learn More
            </button> */}
          </div>

          {/* Right side: Cards */}
          <div className="lg:w-1/2 grid md:grid-cols-1 lg:grid-cols-1 gap-6">
            <div className="bg-white/10 backdrop-blur-sm rounded-lg p-8 text-white border border-white/20 shadow-xl transform transition-all duration-500 hover:-translate-y-2 mission-fade">
              <h3 className="text-base md:text-lg xl:text-2xl font-medium lg:font-bold mb-4 flex items-center">
                <AiFillCheckCircle className="mr-2 text-teal-300" />
                Empowerment
              </h3>
              <p className="text-teal-100">
                We empower businesses and professionals by providing inspiring spaces that foster
                creativity, productivity and connection, helping them achieve their goals.
              </p>
            </div>

            <div
              className="bg-white/10 backdrop-blur-sm rounded-lg p-8 text-white border border-white/20 shadow-xl transform transition-all duration-500 hover:-translate-y-2 mission-fade"
              style={{ transitionDelay: '100ms' }}
            >
              <h3 className="text-base md:text-lg xl:text-2xl font-medium lg:font-bold mb-4 flex items-center">
                <AiFillCheckCircle className="mr-2 text-teal-300" /> Connection
              </h3>
              <p className="text-teal-100">
                We build meaningful relationships between venues, professionals, and communities,
                creating an ecosystem where everyone benefits from shared resources and knowledge.
              </p>
            </div>

            <div
              className="bg-white/10 backdrop-blur-sm rounded-lg p-8 text-white border border-white/20 shadow-xl transform transition-all duration-500 hover:-translate-y-2 mission-fade"
              style={{ transitionDelay: '200ms' }}
            >
              <h3 className="text-base md:text-lg xl:text-2xl font-medium lg:font-bold mb-4 flex items-center">
                <AiFillCheckCircle className="mr-2 text-teal-300" /> Innovation
              </h3>
              <p className="text-teal-100">
                We continuously innovate to provide cutting-edge solutions that meet the evolving
                needs of remote workers and venue owners, staying ahead in the dynamic workspace
                industry.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Mission;
