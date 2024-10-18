import React from "react";

function AboutUs() {
  return (
    <div
      id="about"
      className="w-full h-auto py-12 md:py-24 px-4 md:px-10 flex flex-col md:flex-row items-center justify-center gap-8"
    >
      {/* Image Section */}
      <div className="w-full md:w-1/2 flex items-center justify-center">
        <div className="w-full max-w-md bg-white p-4 rounded-lg shadow-lg overflow-hidden relative transform transition-transform duration-300 ease-in-out hover:scale-105 hover:shadow-2xl">
          <div className="absolute inset-0 bg-gradient-to-r from-teal-400 via-blue-500 to-purple-600 opacity-20 rounded-lg"></div>
          <img
            className="relative w-full h-auto rounded-lg object-cover transition-transform duration-300 ease-in-out hover:scale-110"
            src="https://res.cloudinary.com/dqsqywrrk/image/upload/v1722534219/uploadFolder/quydnhp4teuz5v5ho2kx.png"
            alt="About Us"
          />
        </div>
      </div>

      {/* Text Section */}
      <div className="w-full md:w-1/2 flex flex-col items-center md:items-start">
        <h1 className="text-3xl md:text-5xl font-extrabold text-gray-900 mb-6 text-center md:text-left">
          About Us
        </h1>
        <p className="text-base md:text-lg leading-7 tracking-wide font-medium text-gray-700 mb-6 text-justify">
          WorkLeisure addresses the demand for versatile workspaces by providing
          a platform where users can locate and book venues suitable for work,
          meetings, and social gatherings. Our app not only enhances
          productivity but also enriches work life balance by integrating
          dining.
        </p>
        <p className="text-base md:text-lg leading-7 tracking-wide font-medium text-gray-700 mb-6 text-justify">
          While existing apps offer similar functionalities, WorkLeisure stands
          out with its emphasis on quality venues, integrated user experience,
          and comprehensive service offerings. Market research indicates a
          growing demand for flexible workspace solutions, underscoring the
          scalability and profitability of our business model.
        </p>
        <p className="text-base md:text-lg leading-7 tracking-wide font-medium text-gray-700 text-justify">
          WorkLeisure is poised to capitalize on the growing demand for flexible
          remote workspaces by offering a unique blend of functionality,
          convenience, and customer-centric services. With a scalable business
          model, diverse revenue streams, and a compelling value proposition,
          WorkLeisure is well-positioned for rapid expansion and market
          leadership.
        </p>
      </div>
    </div>
  );
}

export default AboutUs;
