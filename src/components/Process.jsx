import React from "react";

const Process = () => {
  const cards = [
    {
      title: "Working Professional",
      description:
        "Workleisure is your go-to platform for seamless work-life integration. Discover a range of professional services and leisure activities tailored to your needs.",
      icon: "https://s3-alpha-sig.figma.com/img/444c/f679/8d1afeae26816addbd2db9f7e1fd3001?Expires=1736121600&Key-Pair-Id=APKAQ4GOSFWCVNEHN3O4&Signature=GG3DD-x58qECc6tzpXr9f7egF509YXlSB0P09YbXNUpchQkCbPyPEmEjXsFD9W7qj1t2iM1kilRfQse5h14EJ2nLZt5DSs8OV4sZW2tAfJy1muyVBDzAU2wEek2qFlNt8qdH-jBX37cXBDHIyD5XFBlSCaSVi72hXdVI2NUwiokKDtJH1JYvgjBmjSjs2rN99uDftAFURuJTGIJ4DZVAgd50rts2BccbOhwhBBjVG0~H~V4qByhx9rJM~G5vnbvdvQb8uCD2cslxSuEYlHYkePoWdZG-AuIupglJkn6j0YsrEKfrS91T-M92MuM7wpEvIweUOi2Ld2LcG1D2EFQeIA__",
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
        "Workleisure, led by a visionary owner, seamlessly integrates top-notch workspaces with leisure activities for a balanced lifestyle.",
      icon: "https://s3-alpha-sig.figma.com/img/79b1/e9f2/810d1e754ce9a8e3fb9bb26ad444bf35?Expires=1736121600&Key-Pair-Id=APKAQ4GOSFWCVNEHN3O4&Signature=peIpuQn4JTpro1iymLaUc5pQNDtVdPmw7kWj-EyXZLeivGALYq1oHyovnCnuEWbqIKerKA4-bE1QzWf5AV396i0wEn0XkSlBgWwntfcQ4-eXesgDLotmMuE7pTGP-HxOLM9~fAJzflFa6CST9UDHEsoVq4uwQ7ryt6l-uyx7fNFaGmMDvAE6ukDqnxRxvKG~3uYu9aEiKaDIWNdW9CXxLkLtNWIGYQng2ai0lJVANtvagVUpAOsQMAhoxSiftLYKEauHuviKGV~YlFddN3yJVALa5koRhVoPHBLobX5V9e-31nshG60f5doUQiOkXMuWz8h4j9Jx5tO4bWgo8jgZ-w__",
      backSteps: [
        "Step 1: Create an Account",
        "Step 2: Fill the Profile Details",
        "Step 3: Add Amenity / Space",
        "Step 4: Get Verified",
        "Step 5: Manage Booking/Reservation",
      ],
      frontDetails: ["(Cafe", "Restaurant", "Hotel)"],
    },
    {
      title: "Referral Partner",
      description:
        "Join Workleisure's referral partner program to connect your business with remote professionals and boost your venue's visibility.",
      icon: "https://s3-alpha-sig.figma.com/img/77e2/dfa3/0c72c9f7a87f86e747358a0cfd36b50c?Expires=1736121600&Key-Pair-Id=APKAQ4GOSFWCVNEHN3O4&Signature=hVKbMrFos~~aO6dN4a2CQYZ2anwoGKXSy7WWy2ykf1RIBFYM2JpocWkifUZAlZ1wJmsxlIgTvJOtiCKBnwZu8j8yAgZzMru8Vnbs7mQtJF4aELENTfUu6Ogv3EmkUAWWCxllplthTRX5D0vuL1sZbWWh9PaooWI84Tx70c3W3kEQkLWWIO-rNZUidz~sONKwPBHhmeRB2qh-EG9nJL3xm69ryQgGCJ6B-p4ryedPJRp~mF2JaI9DQhq9nVelCILqDj2vf7ofyAPNnoHfsqOQXfeYD0eJiAkZ9ycFMkXy64b8goqyErN4w9kgXH77tW9IT72pGtHB8T0KiLM9zUlTJw__",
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
      <div className="container mx-auto text-center mb-8">
        <div className="flex items-center justify-center mb-10">
          <div className="border-t-2 border-teal-700 flex-grow mx-4"></div>
          <h2 className="text-2xl sm:text-3xl md:text-3xl font-semibold text-teal-700">
            OUR PROCESS
          </h2>
          <div className="border-t-2 border-teal-700 flex-grow mx-4"></div>
        </div>

        <div className="flex flex-wrap justify-evenly gap-8 cursor-pointer">
          {cards.map((card, index) => (
            <div key={index} className="group h-72 w-72 [perspective:1000px]">
              <div className="relative h-full w-full rounded-xl shadow-lg transition-transform duration-500 [transform-style:preserve-3d] group-hover:[transform:rotateY(180deg)]">
                <div className="absolute inset-0 bg-white border border-teal-200 rounded-xl flex flex-col items-center justify-center [backface-visibility:hidden] overflow-hidden">
                  <div className="w-20 h-20 rounded-full flex items-center justify-center mb-4">
                    <img
                      src={card.icon}
                      alt={card.title}
                      className="w-16 h-16"
                    />
                  </div>
                  <h3 className="text-xl font-bold mb-2">{card.title}</h3>
                  {card.title === "Entity Owner" && (
                    <div className="">
                      <p className="text-sm text-center  ">
                        {card.frontDetails.join(", ")}
                      </p>
                    </div>
                  )}
                  <p className="text-sm text-center font-medium leading-6 p-2">
                    {card.description}
                  </p>
                </div>

                <div className="absolute inset-0 text-color bg-white border-4 shadow-2xl border-teal-400 rounded-xl px-4 py-6 [transform:rotateY(180deg)] [backface-visibility:hidden] flex justify-center">
                  <div
                    className="overflow-y-auto flex-grow max-h-full"
                    style={{
                      scrollbarWidth: "none",
                      scrollbarColor: "#38b2ac",
                    }}
                  >
                    <h3 className="text-lg font-bold mb-4 text-center text-black">
                      {card.title}
                    </h3>
                    <div
                      className="flex flex-col space-y-4 justify-items-start"
                      style={{ width: "max-content" }}
                    >
                      {card.backSteps.map((step, i) => (
                        <div
                          key={i}
                          className="flex items-center text-sm font-medium gap-3  "
                        >
                          <span className=" text-lg w-6 h-6">➦</span>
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
    </div>
  );
};

export default Process;
