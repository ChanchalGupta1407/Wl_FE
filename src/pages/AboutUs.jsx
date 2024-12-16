import React from "react";

function AboutUs() {
  return (
    <div
      id="about"
      className="w-full h-auto py-8 md:py-10 px-4  md:px-10 flex flex-col md:flex-row items-center justify-center gap-8"
    >
      <div className="w-full md:w-1/2 flex items-center justify-center">
        <div className="w-full max-w-md bg-white p-4 rounded-lg shadow-lg overflow-hidden relative transform transition-transform duration-300 ease-in-out hover:scale-105 hover:shadow-2xl">
          <div className="absolute inset-0 bg-gradient-to-r from-teal-400 via-blue-500 to-purple-600 opacity-20 rounded-lg"></div>
          <img
            className="relative w-full h-auto rounded-lg object-cover transition-transform duration-300 ease-in-out hover:scale-110"
            src="https://s3-alpha-sig.figma.com/img/2c6d/56ca/5187787ac6dbfe728507859c665b7686?Expires=1734912000&Key-Pair-Id=APKAQ4GOSFWCVNEHN3O4&Signature=N9M34U-Fr-GSILm66cQ4Z6c8AslxagZu-BAbN1JaFSGx-Nd1FYYrLXi0LJd~W5AM1wbuzKPZQWS9jbs1Dxpl7MW5YME1ibvik584NPKI0je8wNqyUiNa4tdltab7z6SltnXEo9TQMzdl9FYonlIW1AtwrjI4fM27aC3pUMz9a278ZCVkSN~P8ZBx-Lr0ApmiOBQvDHJSfBwo4WbL~362Xh2dsWdfj2yNl4rxiWX7oRm8uffTBYYx8V0lUa9yLsEjLUIAg~W~IyAcdn6QzzoGdm7EZrZkhcyFQ3gNOXnRwtSZOSBRGipu9squ5n0Byo4JMDZfL9qO5Ic5EhYR-PQABw__"
            alt="About Us"
          />
        </div>
      </div>

      <div className="w-full md:w-1/2 flex flex-col items-center md:items-center">
        <h1 className="text-3xl md:text-5xl font-serif font-medium text-color mb-6 text-center md:text-center tracking-wide">
          ABOUT US
        </h1>
        <div>
          <p className="text-base md:text-lg leading-7 mb-6 text-justify">
            WorkLeisure addresses the demand for versatile workspaces by
            providing a platform where users can locate and book venues suitable
            for work, meetings, and social gatherings. Our app not only enhances
            productivity but also enriches work life balance by integrating
            dining.
          </p>
          <p className="text-base md:text-lg leading-7 mb-6 text-justify">
            While existing apps offer similar functionalities, WorkLeisure
            stands out with its emphasis on quality venues, integrated user
            experience, and comprehensive service offerings. Market research
            indicates a growing demand for flexible workspace solutions,
            underscoring the scalability and profitability of our business
            model.
          </p>
          <p className="text-base md:text-lg leading-7 text-justify">
            WorkLeisure is poised to capitalize on the growing demand for
            flexible remote workspaces by offering a unique blend of
            functionality, convenience, and customer-centric services. With a
            scalable business model, diverse revenue streams, and a compelling
            value proposition, WorkLeisure is well-positioned for rapid
            expansion and market leadership.
          </p>
        </div>
      </div>
    </div>
  );
}

export default AboutUs;
