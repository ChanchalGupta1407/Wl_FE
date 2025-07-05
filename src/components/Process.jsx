import React, { useEffect } from "react";
import AOS from "aos";
import "aos/dist/aos.css";

const Process = () => {
  useEffect(() => {
    AOS.init();
  }, []);
  const cards = [
    {
      title: "Working Professional",
      description:
        "Workleisure is your go-to platform for seamless work-life integration. Discover a range of curated venues and leisure activities tailored to your needs",
      icon: "https://workleisure-restaurant-fe.s3.ap-south-1.amazonaws.com/crisis-management+(1)+1.png",
      backSteps: [
        "Step 1: Create an Account",
        "Step 2: Select the WorkSpace",
        "Step 3: Select the TimeSlot",
        "Step 4: Select the No.of Person",
        "Step 5: Click on Book Now",
      ],
    },
    {
      title: "Entity Owner",
      description:
        "WorkLeisure, led by a visionary, transforms your entity into a vibrant workspace hub, blending work and leisure to attract professionals and boost revenue.",
      icon: "https://workleisure-restaurant-fe.s3.ap-south-1.amazonaws.com/key-person+1.png",
      backSteps: [
        "Step 1: Create an Account",
        "Step 2: Fill the Profile Details",
        "Step 3: Add Amenity / Space",
        "Step 4: Get Verified",
        "Step 5: Manage Booking/Booking",
      ],
      frontDetails: ["(Cafe", "Entity", "Hotel)"],
    },
    {
      title: "Referral Partner",
      description:
        "Join Workleisure's referral partner program to connect your business with remote professionals and boost your venue's visibility.",
      icon: "https://workleisure-restaurant-fe.s3.ap-south-1.amazonaws.com/handshake+1.png",
      backSteps: [
        "Step 1: Create an Account",
        "Step 2: Add Entity",
        "Step 3: See all Referred Entity",
        "Step 4: Earn Rewards ",
        "Step 5: Withdrawal of Money",
      ],
    },
  ];

  return (
    <div className="py-5">
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
        {cards.map((card, index) => (
          <div
            key={index}
            className="group h-72 [perspective:1000px] flex flex-col justify-between items-center"
            data-aos="fade-up"
            data-aos-duration="1000"
            data-aos-easing="ease-in-out"
          >
            <div className="relative h-full w-full rounded-xl shadow-lg transition-transform duration-500 [transform-style:preserve-3d] group-hover:[transform:rotateY(180deg)]">
              <div className="absolute inset-0 bg-white border border-teal-200 rounded-xl flex flex-col items-center justify-center [backface-visibility:hidden] overflow-hidden px-4 py-6">
                <div className="w-20 h-20 rounded-full flex items-center justify-center mb-4">
                  <img
                    src={card.icon}
                    alt={card.title}
                    className="w-12 h-12 lg:w-16 lg:h-16 object-cover"
                  />
                </div>
                <h3 className="text-base lg:text-xl font-medium lg:font-bold mb-2 text-center">
                  {card.title}
                </h3>
                {card.title === "Entity Owner" && (
                  <p className="text-sm text-center">
                    {card.frontDetails.join(", ")}
                  </p>
                )}
                <p className="text-sm text-center lg:font-medium leading-6 p-2">
                  {card.description}
                </p>
              </div>

              <div className="absolute inset-0 text-color bg-white border-4 shadow-2xl border-teal-400 rounded-xl px-4 py-6 [transform:rotateY(180deg)] [backface-visibility:hidden] flex justify-center items-center">
                <div
                  className="overflow-y-auto flex-grow max-h-full w-full flex flex-col justify-center items-center"
                  style={{
                    scrollbarWidth: "none",
                    scrollbarColor: "#38b2ac",
                  }}
                >
                  <h3 className="text-lg font-bold mb-4 text-center text-black">
                    {card.title}
                  </h3>
                  <div
                    className="flex flex-col space-y-4"
                    style={{ width: "max-content" }}
                  >
                    {card.backSteps.map((step, i) => (
                      <div
                        key={i}
                        className="flex items-center text-sm font-medium gap-3"
                      >
                        <span className="text-lg w-6 h-6">➦</span>
                        <span className="border-b-2 leading-5 font-bold border-teal-300">
                          {step}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Process;
