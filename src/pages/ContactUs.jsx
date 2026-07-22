import React, { useState } from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { FaMapPin, FaPhone } from 'react-icons/fa6';
import { FiMail } from 'react-icons/fi';
import { useSendEnquiryMutation } from '../store/services/enquiryApi';
import toastService from '../utils/toastService';
import SEO from '../components/common/SEO';

const ContactUs = () => {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    message: '',
  });

  const [sendEnquiry, { isLoading, isError, error, isSuccess }] = useSendEnquiryMutation();

  const handleChange = (e) => {
    const { id, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [id]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await sendEnquiry({
        firstName: formData.firstName,
        lastName: formData.lastName,
        email: formData.email,
        phoneNumber: formData.phone,
        message: formData.message,
      }).unwrap();

      toastService.success('Your enquiry has been sent successfully.');

      setFormData({
        firstName: '',
        lastName: '',
        email: '',
        phone: '',
        message: '',
      });
    } catch (err) {
      const msg =
        err?.data?.message || err?.error || 'Failed to send enquiry. Please try again later.';
      toastService.error(msg);
    }
  };

  return (
    <div className="min-h-screen ">
      <SEO
        title="Contact Us | Premium Work-Friendly Hospitality Venues in India & UAE"
        description="Get in touch with WorkLeisure to list your café, lounge or hotel as a flexible workspace venue across India, or to book premium work-friendly spaces for remote professionals and entrepreneurs. Let’s boost venue occupancy together."
        keywords="WorkLeisure contact, contact us, support, partner with us, Jaipur workspaces"
        canonical="https://workleisure.in/contact-us"
      />
      <Navbar />
      <div className="bg-gradient-to-r from-[#0d9488] to-[#134e4a] text-white pb-8 pt-44 lg:pt-44">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="text-3xl md:text-4xl font-bold mb-2">Get in Touch</h1>
            <p className="text-md md:text-xl text-[#ccfbf1]">
              We'd love to hear from you. Send us a message and we'll respond as soon as possible.
            </p>
          </div>
        </div>
      </div>
      <section className="py-10 px-4">
        <div className="container mx-auto max-w-6xl">
          <div className="grid md:grid-cols-2 gap-6">
            <div className="bg-white rounded-xl shadow-lg p-6 border border-[#d1fae5]">
              <h2 className="text-2xl font-bold mb-6">Send us a Message</h2>

              <form className="space-y-6" onSubmit={handleSubmit}>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="firstName" className="block text-sm font-medium text-gray-600 mb-1">
                      First Name
                    </label>
                    <input
                      type="text"
                      id="firstName"
                      value={formData.firstName}
                      onChange={handleChange}
                      className="w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-md focus:ring-[var(--focus-color)] focus:border-[var(--focus-color)] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="lastName" className="block text-sm font-medium text-gray-600 mb-1">
                      Last Name
                    </label>
                    <input
                      type="text"
                      id="lastName"
                      value={formData.lastName}
                      onChange={handleChange}
                      className="w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-md focus:ring-[var(--focus-color)] focus:border-[var(--focus-color)] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-gray-600 mb-1">
                    Email
                  </label>
                  <input
                    type="email"
                    id="email"
                    value={formData.email}
                    onChange={handleChange}
                    className="w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-md focus:ring-[var(--focus-color)] focus:border-[var(--focus-color)] focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="phone" className="block text-sm font-medium text-gray-600 mb-1">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    id="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    className="w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-md focus:ring-[var(--focus-color)] focus:border-[var(--focus-color)] focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="message" className="block text-sm font-medium text-gray-600 mb-1">
                    Message
                  </label>
                  <textarea
                    id="message"
                    rows={4}
                    value={formData.message}
                    onChange={handleChange}
                    className="w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-md focus:ring-[var(--focus-color)] focus:border-[var(--focus-color)] focus:outline-none"
                  ></textarea>
                </div>

                <button
                  type="submit"
                  className="py-2 rounded-md text-white inline-flex items-center justify-center whitespace-nowrap w-full bg-[#134e4a] transition-colors duration-200 hover:bg-[#0d9488]"
                  disabled={isLoading}
                >
                  {isLoading ? 'Sending...' : 'Send Message'}
                </button>

                {isError && (
                  <p className="text-red-500 text-sm">
                    {error?.data?.message || 'Failed to send message'}
                  </p>
                )}
                {isSuccess && <p className="text-green-500 text-sm">Message sent successfully!</p>}
              </form>
            </div>

            <div className="flex flex-col justify-between gap-8">
              <div className="bg-white rounded-xl shadow-lg p-6 border border-[#d1fae5]">
                <h2 className="text-2xl font-bold text-gray-600 mb-6">Contact Information</h2>

                <div className="space-y-6">
                  <div className="flex items-start gap-4">
                    <div className="bg-[#ccfbf1] p-3 rounded-lg">
                      <FaMapPin className="text-[#0d9488]" size={24} />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-600 mb-1">Address</h3>
                      <p className="text-gray-600 leading-relaxed">
                        Bhamashah Techno Hub, Sansthan Path,
                        <br />
                        Jhalana Gram, Malviya Nagar,
                        <br />
                        Jaipur, Rajasthan 302017
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-4">
                    <div className="bg-[#ccfbf1] p-3 rounded-lg">
                      <FaPhone className="text-[#0d9488]" size={24} />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-600 mb-1">Phone</h3>
                      <p className="text-gray-600">+91 7877531410</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-4">
                    <div className="bg-[#ccfbf1] p-3 rounded-lg">
                      <FiMail className="text-[#0d9488]" size={24} />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-600 mb-1">Email</h3>
                      <p className="text-gray-600">info@workleisure.in</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-xl shadow-lg p-4 flex-grow border border-[#d1fae5]">
                <iframe
                  src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3559.122731571858!2d75.81574347548037!3d26.867841476673956!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x396db7b51669dee9%3A0x3708a6ae96453829!2sBhamashah%20Techno%20Hub!5e0!3m2!1sen!2sin!4v1743888858130!5m2!1sen!2sin"
                  width="100%"
                  height="100%"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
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
