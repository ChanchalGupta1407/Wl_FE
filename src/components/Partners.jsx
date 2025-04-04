import React from "react";

const Partners = () => {
  const features = [
    {
      title: "Parking",
      icon: "https://workleisure-restaurant-fe.s3.ap-south-1.amazonaws.com/parking-area.png",
    },
    {
      title: "High Speed Wi-Fi",
      icon: "https://workleisure-restaurant-fe.s3.ap-south-1.amazonaws.com/wifi.png",
    },
    {
      title: "Charging Plugs",
      icon: "https://workleisure-restaurant-fe.s3.ap-south-1.amazonaws.com/power-plug.png",
    },
    {
      title: "Meeting Rooms",
      icon: "https://workleisure-restaurant-fe.s3.ap-south-1.amazonaws.com/meeting.png",
    },
    {
      title: "24/7 Access",
      icon: "https://workleisure-restaurant-fe.s3.ap-south-1.amazonaws.com/24-7.png",
    },
    {
      title: "Wheel Chair Accessibility",
      icon: "https://workleisure-erestaurant-fe.s3.ap-south-1.amazonaws.com/patient.png",
    },
    {
      title: "Restrooms",
      icon: "https://workleisure-restaurant-fe.s3.ap-south-1.amazonaws.com/restroom.png",
    },
    {
      title: "Mineral Water",
      icon: "https://workleisure-restaurant-fe.s3.ap-south-1.amazonaws.com/water.png",
    },
  ];

  return (
    <div className="py-5">
      <div className="container mx-auto text-center mb-8">
        <div className="flex items-center justify-center mb-10">
          <div className="border-t-2 border-teal-700 flex-grow mx-4"></div>
          <h2 className="text-2xl sm:text-3xl md:text-3xl font-semibold text-teal-700">
            WHY CHOOSE US
          </h2>
          <div className="border-t-2 border-teal-700 flex-grow mx-4"></div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {features.map((feature, index) => (
            <div
              key={index}
              className="flex flex-col items-center justify-center p-6 m-2 border border-gray-200 hover:shadow-lg transition-all duration-300"
            >
              <img
                src={feature.icon}
                alt={feature.title}
                className="w-12 h-12 mb-4"
              />
              <p className="text-sm md:text-base font-semibold text-gray-700">
                {feature.title}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Partners;
