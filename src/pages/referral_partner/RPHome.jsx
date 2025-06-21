import React from "react";
import { PiShareFatLight } from "react-icons/pi";
import { IoTrophyOutline } from "react-icons/io5";
import { ImGift } from "react-icons/im";
import Ref from "../../assets/ref.png";
import Navbar from "../../components/Navbar";
import { Link, Navigate } from "react-router-dom";
import ReferralCard from "../../components/ref partner/ReferralCard";

const RefHome = () => {
  const referralCards = [
    {
      Icon: PiShareFatLight,
      title: "SHARE WITH FRIENDS",
      description:
        "Share your unique referral code with anyone you can post it in Facebook groups, send emails, text, or WhatsApp.",
    },
    {
      Icon: IoTrophyOutline,
      title: "YOU EARN REWARDS",
      description:
        "For every sign-up on WorkLeisure from your link, you'll get a $10 credit on your account.",
    },
    {
      Icon: ImGift,
      title: "THEY GET REWARDS TOO",
      description:
        "As a welcome gift, the new user you referred also gets $10 credit for a free upgrade of their account. Thank you!",
    },
  ];

  return (
    <div className="bg-white">
      <Navbar
        showAboutUs={false}
        showContactUs={false}
        showReferralPartner={false}
        showHome={true}
        showSignIn={false}
        showSignINRP={true}
      />

      <div className="sidebar-background text-white py-8 px-4 md:px-8 md:py-24">
        <div className="container mx-auto flex flex-col lg:flex-row items-center lg:space-x-10">
          <div className="lg:w-1/2 mt-10 lg:mt-0 flex justify-center">
            <div className="relative top-4">
              <img
                src={Ref}
                className="w-full max-w-sm md:max-w-md lg:max-w-lg"
              />
            </div>
          </div>

          <div className="lg:w-1/2  ">
            <div className="text-center lg:text-left  ">
              <h2 className="text-4xl font-bold mb-4 text-teal-800">
                {" "}
                Partner With Us And Grow Together
              </h2>
              <div className="w-24 h-1 bg-teal-600 mx-auto mb-8"></div>
            </div>
            <div className="text-center fade-in"></div>
            <div className="text-center lg:text-left mb-4 ">
              <p className="text-lg leading-relaxed font-semibold text-primary">
                REFER, REWARD, REPEAT
              </p>
            </div>
            <div className="text-center lg:text-left mb-4 ">
              <p className="text-base md:text-lg leading-relaxed text-secondary">
                Join the WorkLeisure Referral Partner Program and earn rewards
                by connecting businesses to our innovative workspace booking
                platform. Help your network streamline their entities (cafes,
                entities, bars, clubs, hotels) needs while enjoying exclusive
                benefits!
              </p>
            </div>
            <div className="flex space-x-4 justify-center">
              <Link to="/register">
                <button className="bg-primary text-center lg:text-center text-color px-8 py-2 rounded-md font-semibold hover:bg-teal-400 hover:text-white mt-10">
                  Register Now
                </button>
              </Link>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto py-8 px-4">
        <div className="flex items-center justify-center mb-12">
          <div className="border-t-2 border-black flex-grow mx-4"></div>
          <h2 className="text-2xl md:text-3xl font-bold text-center">
            How it works
          </h2>
          <div className="border-t-2 border-black flex-grow mx-4"></div>
        </div>
        <div className="flex flex-col md:flex-row items-center justify-evenly gap-8 flex-wrap">
          {referralCards.map((card, index) => (
            <ReferralCard
              key={index}
              Icon={card.Icon}
              title={card.title}
              description={card.description}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default RefHome;
