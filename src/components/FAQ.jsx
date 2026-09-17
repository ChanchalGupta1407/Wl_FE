import React, { useState } from 'react';
import { LuMinus, LuPlus } from 'react-icons/lu';
import Button from './common/Button';

const FAQ = () => {
  const [openIndex, setOpenIndex] = useState(null);

  const toggleFAQ = (index) => {
    setOpenIndex((prevIndex) => (prevIndex === index ? null : index));
  };

  const faqs = [
    {
      question: 'What is WorkLeisure?',
      answer:
        'WorkLeisure is a platform that connects remote workers with cafes, hotels, and other venues that offer comfortable workspaces with all the necessary amenities for productive work sessions.',
    },
    {
      question: 'How does WorkLeisure benefit venue owners?',
      answer:
        'Venue owners can generate additional revenue by optimizing their space usage during off-peak hours, attract a consistent customer base of professionals, and enhance their brand as a modern, work-friendly establishment.',
    },
    {
      question: 'What amenities can professionals expect?',
      answer:
        'Professionals can expect high-speed Wi-Fi, comfortable seating, power outlets, access to refreshments, meeting rooms, networking opportunities, and a pleasant work environment conducive to productivity.',
    },
    {
      question: 'Is there a membership fee for professionals?',
      answer:
        'We offer flexible options including pay-as-you-go, day passes, and monthly memberships. The pricing varies based on location and included amenities. Visit our pricing page for more details.',
    },
    {
      question: 'How can my venue become a WorkLeisure partner?',
      answer:
        'To become a partner, simply fill out the partner application form on our website. Our team will review your submission and contact you to discuss the partnership opportunity and process.',
    },
    {
      question: 'What makes WorkLeisure different from traditional co-working spaces?',
      answer:
        'WorkLeisure integrates work and leisure seamlessly, offering professionals more flexibility in terms of location, ambiance, and cost compared to traditional co-working spaces. We focus on creating a community-driven atmosphere that enhances both productivity and well-being.',
    },
     {
      question: 'Do I need a membership to book a workspace on WorkLeisure?',
      answer:
        'No. WorkLeisure works on a pay-per-use model — book by the hour or day, with no long-term commitment required.',
    },
     {
      question: ' Why should I book instead of just walking into a cafe?',
      answer:
        'Many premium venues either do not allow casual walk-ins or require a high minimum spend. Booking guarantees your seat in advance, at verified work-friendly venues, without the uncertainty of walking in and hoping for the best.',
    }, 
    {
      question: 'How does WorkLeisure work for companies?',
      answer:
        'Companies allocate monthly credits to employees, who redeem them at verified partner venues. HR gets full, real-time visibility into usage — no manual tracking or reimbursement chaos.',
    }, 
    {
      question: 'How do I list my café or hotel on WorkLeisure?',
      answer:
        'Reach out through our partner page — we will walk you through pricing tiers, onboarding, and how to start monetizing your idle hours.',
    },
  ];

  return (
    <section className="py-16 px-4 bg-gray-50 border-t border-gray-200">
      <div className="container mx-auto max-w-4xl">
        <div className="text-center mb-16 fade-in">
          <h2 className="text-lg md:text-xl lg:text-2xl xl:text-3xl font-bold mb-4 text-[#0d9488]">
            Frequently Asked Questions
          </h2>
          <div className="w-24 h-1 bg-[#0d9488] mx-auto mb-8"></div>
          <p className="lg:text-xl text-gray-600 max-w-3xl mx-auto">
            Find answers to common questions about WorkLeisure's services and partnerships.
          </p>
        </div>

        <div className="space-y-6">
          {faqs.map((faq, index) => {
            const isOpen = openIndex === index;

            return (
              <div key={index} className="fade-in" style={{ transitionDelay: `${index * 100}ms` }}>
                <div className="border border-gray-200 rounded-2xl overflow-hidden bg-white shadow-sm hover:shadow-md hover:border-teal-500/30 transition-all">
                  <Button
                    className="flex items-center justify-between w-full p-6 text-left focus:outline-none"
                    onClick={() => toggleFAQ(index)}
                  >
                    <span className="text-base lg:text-lg font-semibold text-gray-900 transition-colors duration-200 hover:text-teal-600">
                      {faq.question}
                    </span>
                    <div className="transition-all">
                      {isOpen ? (
                        <LuMinus className="h-5 w-5 text-[#0d9488]" />
                      ) : (
                        <LuPlus className="h-5 w-5 text-[#0d9488]" />
                      )}
                    </div>
                  </Button>
                  <div
                    className={`grid transition-all duration-300 ease-in-out ${
                      isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                    }`}
                  >
                    <div className="overflow-hidden">
                      <div className="px-6 pb-6 pt-0 text-gray-600">
                        <p>{faq.answer}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className=" text-center py-6">
          <p className="text-gray-600 mb-4">Still have questions?</p>
          <a
            href="/contact-us"
            className="inline-flex items-center justify-center bg-teal-600 text-white hover:bg-teal-700 py-1.5 px-4 lg:py-3 lg:px-6 rounded-lg font-medium transition-colors"
          >
            Contact Us
          </a>
        </div>
      </div>
    </section>
  );
};

export default FAQ;
