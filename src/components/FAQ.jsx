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
  ];

  return (
    <section className="py-0 md:py-0 lg:py-0 px-4 bg-white-to-teal-50">
      <div className="container mx-auto max-w-4xl">
        <div className="text-center mb-16 fade-in">
          <h2 className="text-lg md:text-xl lg:text-2xl xl:text-3xl font-bold mb-4 text-teal-primary">
            Frequently Asked Questions
          </h2>
          <div className="w-24 h-1 bg-teal-primary mx-auto mb-8"></div>
          <p className="lg:text-xl text-gray max-w-3xl mx-auto">
            Find answers to common questions about WorkLeisure's services and partnerships.
          </p>
        </div>

        <div className="space-y-6">
          {faqs.map((faq, index) => {
            const isOpen = openIndex === index;

            return (
              <div key={index} className="fade-in" style={{ transitionDelay: `${index * 100}ms` }}>
                <div className="border border-gray rounded-lg overflow-hidden white-bg shadow-md hover:shadow-lg transition-all">
                  <Button
                    className="flex items-center justify-between w-full p-6 text-left focus:outline-none"
                    onClick={() => toggleFAQ(index)}
                  >
                    <span className="text-base lg:text-lg font-semibold text-teal-hover-600">
                      {faq.question}
                    </span>
                    <div className="transition-all">
                      {isOpen ? (
                        <LuMinus className="h-5 w-5 text-teal-primary" />
                      ) : (
                        <LuPlus className="h-5 w-5 text-teal-primary" />
                      )}
                    </div>
                  </Button>
                  {isOpen && (
                    <div className="px-6 pb-6 pt-0 text-gray animate-accordion-down">
                      <p>{faq.answer}</p>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <div className=" text-center py-6">
          <p className="text-gray mb-4">Still have questions?</p>
          <a
            href="/contact-us"
            className="inline-flex items-center justify-center bg-primary hover:bg-primary/90 py-1.5 px-4 lg:py-3 lg:px-6 rounded-lg font-medium transition-colors"
          >
            Contact Us
          </a>
        </div>
      </div>
    </section>
  );
};

export default FAQ;
