import { Typography } from "@material-ui/core";
import React from "react";

const BrandPartner = () => {
  const partners = [
    {
      name: "On the Go Joe",
      description:
        "It was great working with workleisure, very professional at working.",
      image:
        "https://img.freepik.com/free-vector/cafe-terrace-with-welcome-message_23-2147503932.jpg?t=st=1734781859~exp=1734785459~hmac=879c3d2868b1f9f33d59d16db82d08ff556fd929c1210ddfacbea261be208540&w=740",
      location: " Mahesh Nagar, Jaipur",
    },
    {
      name: "Pop-Up Perk",
      title: "RESTAURANT OWNER",
      description:
        "Workleisure helped me attract more customers. Highly recommend!",
      image:
        "https://img.freepik.com/free-vector/man-woman-work-laptops-sitting-cafe_107791-13677.jpg?t=st=1734781979~exp=1734785579~hmac=92ea3ea9ff874bddc2c56a7b0eaeb9c464aee22c33dc1c52903800ff86770e35&w=900",
      location: "Gopalpura Road, Jaipur",
    },
    {
      name: "The Traveling Bean",
      title: "RESTAURANT OWNER",
      description:
        "Great experience! Professional and seamless collaboration.Highly recommend!",
      image:
        "https://img.freepik.com/free-vector/people-cafe-concept-illustration_114360-23008.jpg?t=st=1734782006~exp=1734785606~hmac=9a6b55934ed614290ae708de5efe6d1e9b722dacec853d45a7d7023ac68c22df&w=740",
      location: "Malviya Nagar, Jaipur",
    },
  ];

  return (
    <div className="py-5">
      <div className="container mx-auto text-center mb-8 h-auto">
        <div className="flex items-center justify-center mb-10">
          <div className="border-t-2 border-teal-700 flex-grow mx-4"></div>
          <h2 className="text-2xl sm:text-3xl md:text-3xl font-semibold text-teal-700">
            OUR BRANDING PARTNER
          </h2>
          <div className="border-t-2 border-teal-700 flex-grow mx-4"></div>
        </div>

        <div className="flex flex-wrap justify-evenly gap-6">
          {partners.map((partner) => (
            <div className="w-[300px] h-[400px] shadow-lg  border border-teal-200 hover:shadow-teal-600 transition-all duration-300 p-6 text-center rounded-2xl flex flex-col justify-between">
              <div className="w-60 h-32 mx-auto mb-6 ">
                <img
                  src={partner.image}
                  alt={partner.name}
                  className="w-full h-full object-cover  "
                />
              </div>

              <div>
                <h3 className="text-xl font-Montserrat, sans-serif font-medium mb-6 ">
                  {partner.name}
                </h3>
              </div>

              <div>
                <p className="text-base mb-6  ">{partner.description}</p>
              </div>

              <div>
                <p className="text-lg font-Montserrat, sans-serif text-center mt-7 button  border-t-2 rounded-t-2xl p-1 border-gray-300 text-white  h-auto">
                  📍 {partner.location}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default BrandPartner;
