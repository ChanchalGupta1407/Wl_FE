import React from 'react';
import Icon from './Icon/Icon';
const AboutUsSection = () => {
  const milestones = [
    { year: 'Oct 2025', event: 'WorkLeisure concept conceived' },
    { year: 'Dec 2025', event: 'MVP created and market validation ' },
    { year: 'Jan 2026', event: 'First pilot program launched with 5 cafes' },
    { year: 'Jan 2026', event: 'Introduced premium subscription model' },
  ];

  return (
    <section id="about" className="py-10 px-4 bg-gray-50 overflow-hidden">
      <div className="container mx-auto">
        <div className="text-center mb-16 fade-in">
          <h2 className="text-lg md:text-xl lg:text-2xl xl:text-3xl font-bold mb-4 text-[#0d9488]">
            About Us
          </h2>
          <div className="w-32 h-1 bg-[#0d9488] mx-auto mb-8"></div>
          <p className="text-lg lg:text-xl text-gray-600 max-w-3xl mx-auto">
            WorkLeisure was born from a vision to transform how professionals experience work,
            blending productivity with comfort in inspiring environments.
          </p>
        </div>

        <div className="flex flex-col lg:flex-row gap-12">
          <div className="lg:w-1/2">
            <div className="bg-white shadow-xl rounded-xl p-8 h-full">
              <div className="flex items-center justify-between">
                <h3 className="text-xl lg:text-2xl font-bold text-[#0d9488]">Our Story</h3>
                <Icon
                  name="OurStory"
                  alt="Globe"
                  className="h-16 w-16 lg:h-20 lg:w-20 object-contain"
                />
              </div>
              <p className="text-gray-600 mb-4">
                WorkLeisure began when our founder noticed a gap in the market: professionals needed
                flexible workspaces that weren't just functional but also enjoyable. Starting with
                just five partner cafes, we've grown into a network spanning dozens of locations.
              </p>
              <p className="text-gray-600 mb-4">
                Our mission is to create perfect work environments for remote professionals while
                helping venue owners maximize their space usage and revenue potential.
              </p>
              <p className="text-gray-600 mb-8">
                Today, we're proud to connect thousands of professionals with perfect workspaces
                that enhance their productivity and well-being.
              </p>
              {/* <Link to="/about" className="inline-flex items-center text-teal-600 font-medium hover:text-[#0d9488] transition-colors">
                Read our full story <LuArrowUpRight className="ml-2 h-4 w-4" />
              </Link> */}
            </div>
          </div>

          <div className="lg:w-1/2">
            <div className="bg-[#0d9488] shadow-xl rounded-xl p-8  h-full">
              <div className="flex items-center justify-between">
                <h3 className="text-xl lg:text-2xl font-bold text-white">Our Growth Journey</h3>
                <Icon
                  name="GrowthJourneyWhite"
                  alt="Growth"
                  className="h-16 w-16 lg:h-20 lg:w-20 object-contain"
                />
              </div>
              <div className="space-y-6">
                {milestones.map((milestone, index) => (
                  <div
                    key={index}
                    className="flex md:items-start items-center transition-all duration-300 hover:translate-x-2"
                  >
                    <div className="bg-[#134e4a] text-[#ccfbf1] font-medium lg:font-bold py-1 px-3 rounded mr-4 text-sm">
                      {milestone.year}
                    </div>
                    <div className="text-white">{milestone.event}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* <div>
          <h3 className="text-2xl font-bold text-center mb-10 text-[#0d9488]">Meet Our Team</h3>
          <div className="grid md:grid-cols-3 gap-8">
            {teamMembers.map((member, index) => (
              <div key={index} className="bg-white rounded-xl overflow-hidden shadow-lg transform transition-all duration-500 hover:-translate-y-2 group">
                <div className="h-64 overflow-hidden">
                  <img 
                    src={member.image} 
                    alt={member.name} 
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
                <div className="p-6">
                  <h4 className="text-xl font-bold mb-1 text-[#0d9488]">{member.name}</h4>
                  <p className="text-teal-600">{member.position}</p>
                </div>
                <div className="bg-gradient-to-r from-teal-500 to-teal-700 h-1 transform scale-x-0 group-hover:scale-x-100 transition-transform duration-500 origin-left"></div>
              </div>
            ))}
          </div>
        </div> */}
      </div>
    </section>
  );
};

export default AboutUsSection;
