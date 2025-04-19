import React from "react";
import Navbar from "../components/Navbar";
import { LuMail, LuMapPin, LuPhone } from "react-icons/lu";
import Footer from "../components/Footer";

const ContactUs = () => {
  return (
    <div className="min-h-screen bg-white">
      <Navbar />

      <section className="py-16 px-4 md:py-24">
        <div className="container mx-auto max-w-6xl">
          {/* <h1 className="text-4xl md:text-5xl font-bold text-teal-600 text-center mb-16">
            CONTACT US
          </h1> */}

          <div className="grid md:grid-cols-2 gap-12">
            <div className="bg-white rounded-xl shadow-lg p-8">
              <h2 className="text-2xl font-bold mb-6">Get in Touch</h2>

              <form className="space-y-6">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="firstName"
                      className="block text-sm font-medium text-gray-700 mb-1"
                    >
                      First Name
                    </label>
                    <input
                      type="text"
                      id="firstName"
                      className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-teal-500 focus:border-teal-500"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="lastName"
                      className="block text-sm font-medium text-gray-700 mb-1"
                    >
                      Last Name
                    </label>
                    <input
                      type="text"
                      id="lastName"
                      className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-teal-500 focus:border-teal-500"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="email"
                    className="block text-sm font-medium text-gray-700 mb-1"
                  >
                    Email
                  </label>
                  <input
                    type="email"
                    id="email"
                    className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-teal-500 focus:border-teal-500"
                  />
                </div>

                <div>
                  <label
                    htmlFor="phone"
                    className="block text-sm font-medium text-gray-700 mb-1"
                  >
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    id="phone"
                    className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-teal-500 focus:border-teal-500"
                  />
                </div>

                <div>
                  <label
                    htmlFor="message"
                    className="block text-sm font-medium text-gray-700 mb-1"
                  >
                    Message
                  </label>
                  <textarea
                    id="message"
                    rows={4}
                    className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-teal-500 focus:border-teal-500"
                  ></textarea>
                </div>

                <div className="py-2 rounded-md text-white inline-flex items-center justify-center whitespace-nowrap w-full bg-teal-600 hover:bg-teal-700">
                  Send Message
                </div>
              </form>
            </div>

            <div className="flex flex-col justify-between gap-8">
              <div className="bg-white rounded-xl shadow-lg p-8">
                <h2 className="text-2xl font-bold mb-6">Contact Information</h2>

                <div className="space-y-4">
                  <div className="flex items-start">
                    <LuMapPin className="h-6 w-6 text-teal-600 mr-4 mt-1" />
                    <p className="text-gray-700">
                      Bhamashah Techno Hub, Sansthan Path,
                      <br />
                      Jhalana Gram, Malviya Nagar,
                      <br />
                      Jaipur, Rajasthan 302017
                    </p>
                  </div>

                  <div className="flex items-center">
                    <LuPhone className="h-6 w-6 text-teal-600 mr-4" />
                    <a href="tel:+917877537410" className="text-gray-700">+91 7877537410</a>
                  </div>

                  <div className="flex items-center">
                    <LuMail className="h-6 w-6 text-teal-600 mr-4" />
                    <a href="mailto:info@workleisure.in" className="text-gray-700">info@workleisure.in</a>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-xl shadow-lg p-4 flex-grow">
                  <iframe
                    src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3559.122731571858!2d75.81574347548037!3d26.867841476673956!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x396db7b51669dee9%3A0x3708a6ae96453829!2sBhamashah%20Techno%20Hub!5e0!3m2!1sen!2sin!4v1743888858130!5m2!1sen!2sin"
                  width="100%"
                  height="100%"
                    loading="lazy"
                    referrerpolicy="no-referrer-when-downgrade"
                  ></iframe>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default ContactUs;
