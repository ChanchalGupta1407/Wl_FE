import React, { useEffect } from "react";
import { LuArrowRight, LuCheck } from "react-icons/lu";
import { Link } from "react-router-dom";
// import { Button } from "@/components/ui/button";
// import { ArrowRight, CheckCircle2 } from "lucide-react";

const CTA = () => {
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("animate-fade-in");
            entry.target.style.opacity = 1;
          }
        });
      },
      { threshold: 0.1 }
    );

    const hiddenElements = document.querySelectorAll(".cta-animate");
    hiddenElements.forEach((el) => {
      el.style.opacity = 0;
      observer.observe(el);
    });

    return () => {
      hiddenElements.forEach((el) => observer.unobserve(el));
    };
  }, []);

  return (
    <section className="py-10 px-4 bg-gradient-to-r from-teal-600 to-teal-800 text-white relative overflow-hidden">
      {/* Background decorative elements */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0">
        <div className="absolute top-10 left-10 w-64 h-64 rounded-full bg-white opacity-10"></div>
        <div className="absolute bottom-10 right-10 w-80 h-80 rounded-full bg-white opacity-10"></div>
        <div className="absolute top-1/4 right-1/4 w-40 h-40 rounded-full bg-white opacity-5"></div>
      </div>

      <div className="container mx-auto relative z-10">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-12 cta-animate">
            <h2 className="text-xl md:text-2xl  xl:text-4xl font-bold mb-6">
              Ready to Transform Your Space?
            </h2>
            <p className="text-base lg:text-lg xl:text-xl text-teal-100 mb-8">
              Join WorkLeisure today and become part of the revolution changing
              how professionals work and how venues thrive.
            </p>

            <div className="flex flex-col sm:flex-row justify-center gap-4 mb-12">
              <Link to="/contact">
                <div className="inline-flex items-center justify-center whitespace-nowrap bg-white hover:bg-gray-100 text-teal-700 py-1.5 px-4 lg:py-3 lg:px-6 lg:text-lg font-semibold rounded-full transition-all hover:shadow-xl hover:scale-105">
                  Partner With Us{" "}
                  <LuArrowRight className="ml-2 lg:h-5 lg:w-5" />
                </div>
              </Link>
              {/* <Link to="/contact">
                <div variant="outline" className="inline-flex items-center justify-center whitespace-nowrap bg-transparent hover:bg-white/10 text-white border-white px-8 py-3 text-lg font-semibold rounded-full transition-all hover:shadow-xl border">
                  Book a Demo
                </div>
              </Link> */}
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            <div className="bg-white/10 backdrop-blur-sm p-8 rounded-xl border border-white/20 shadow-lg cta-animate">
              <h3 className="text-lg xl:text-2xl font-bold mb-6 text-center md:text-start">
                For Venue Owners
              </h3>
              <ul className="space-y-4">
                <li className="flex items-start">
                  <LuCheck className="h-5 w-5 text-teal-300 mt-1 mr-3 flex-shrink-0" />
                  <span>Increase revenue during off-peak hours</span>
                </li>
                <li className="flex items-start">
                  <LuCheck className="h-5 w-5 text-teal-300 mt-1 mr-3 flex-shrink-0" />
                  <span>Attract a steady stream of professionals</span>
                </li>
                <li className="flex items-start">
                  <LuCheck className="h-5 w-5 text-teal-300 mt-1 mr-3 flex-shrink-0" />
                  <span>Enhance your brand reputation</span>
                </li>
                <li className="flex items-start">
                  <LuCheck className="h-5 w-5 text-teal-300 mt-1 mr-3 flex-shrink-0" />
                  <span>Access our growing network of professionals</span>
                </li>
                <li className="flex items-start">
                  <LuCheck className="h-5 w-5 text-teal-300 mt-1 mr-3 flex-shrink-0" />
                  <span>Marketing support and visibility</span>
                </li>
              </ul>
            </div>

            <div className="bg-white/10 backdrop-blur-sm p-8 rounded-xl border border-white/20 shadow-lg cta-animate">
              <h3 className="text-lg xl:text-2xl font-bold mb-6 text-center md:text-start">
                For Professionals
              </h3>
              <ul className="space-y-4">
                <li className="flex items-start">
                  <LuCheck className="h-5 w-5 text-teal-300 mt-1 mr-3 flex-shrink-0" />
                  <span>Access to comfortable, productive spaces</span>
                </li>
                <li className="flex items-start">
                  <LuCheck className="h-5 w-5 text-teal-300 mt-1 mr-3 flex-shrink-0" />
                  <span>High-speed internet and essential amenities</span>
                </li>
                <li className="flex items-start">
                  <LuCheck className="h-5 w-5 text-teal-300 mt-1 mr-3 flex-shrink-0" />
                  <span>Flexible working options and locations</span>
                </li>
                <li className="flex items-start">
                  <LuCheck className="h-5 w-5 text-teal-300 mt-1 mr-3 flex-shrink-0" />
                  <span>Networking opportunities with other professionals</span>
                </li>
                <li className="flex items-start">
                  <LuCheck className="h-5 w-5 text-teal-300 mt-1 mr-3 flex-shrink-0" />
                  <span>Work in inspiring environments</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default CTA;
