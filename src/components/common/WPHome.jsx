import React from 'react';
import { PiShareFatLight } from 'react-icons/pi';
import { IoTrophyOutline } from 'react-icons/io5';
import { ImGift } from 'react-icons/im';
import Navbar from '../../components/Navbar';
import { Link } from 'react-router-dom';
import ReferralCard from '../../components/ref partner/ReferralCard';
import { useDispatch } from 'react-redux';
import { addRole } from '../../store/slices/currentUserSlice';
import WP from '/public/Working Professional.jpeg';

const WPHome = () => {
  const dispatch = useDispatch();
  const referralCards = [
    {
      Icon: PiShareFatLight,
      title: 'SHARE WITH FRIENDS',
      description:
        'Share your unique referral code with anyone — post it in Facebook groups, send emails, text, or WhatsApp.',
    },
    {
      Icon: IoTrophyOutline,
      title: 'YOU EARN REWARDS',
      description:
        "For every sign-up on WorkLeisure from your link, you'll get a $10 credit on your account.",
    },
    {
      Icon: ImGift,
      title: 'THEY GET REWARDS TOO',
      description:
        'As a welcome gift, the new user you referred also gets $10 credit for a free upgrade of their account.',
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

      <section
        className="relative flex items-end -mb-[255px] w-full"
        style={{
          minHeight: 'calc(65rem - 10rem)',
          backgroundImage: `url(${WP})`,
          // backgroundSize: 'cover',
          backgroundPosition: 'center',
          bottom: '255px',
        }}
      >
        <div className="absolute inset-0 bg-black/45" />

        <div className="relative z-10 w-full">
          <div className=" px-4 md:px-0">
            <div className=" w-full bga-black/45 md:bg-black/40 rounded md:rounded-[10px] p-4 md:p-6 lg:p-8  bg-[#00000080]">
              <h1 className="text-white text-2xl md:text-3xl lg:text-[40px] font-semibold md:font-bold leading-tight ml-28">
                Work. Connect. Unwind — all in one place.
              </h1>
              <p className="text-white/90 mt-3 md:mt-4 text-sm md:text-base lg:text-lg leading-relaxed ml-28">
                WorkLeisure helps freelancers, remote workers, and entrepreneurs find the perfect
                balance between <br></br> productivity and comfort. Discover inspiring cafés,
                premium lounges, and peaceful corners to get your <br></br> work done — anywhere,
                anytime.
              </p>

              <div className="flex space-x-3 justify-center md:justify-start">
                <Link to="/register" onClick={() => dispatch(addRole('professional'))}>
                  <button className="bg-[#20B08EB2] hover:bg-[#20B08E] text-white font-semibold px-6 md:px-8 py-2.5 md:py-2 rounded-[20px] focus:outline-none focus:ring-2 focus:ring-teal-300 tracking-wider text-lg ml-28 mt-4">
                    Register Now
                  </button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="container mx-auto py-8 px-4">
        <div className="flex items-center justify-center mb-12">
          <div className="border-t-2 border-black flex-grow mx-4"></div>
          <h2 className="text-2xl md:text-3xl font-bold text-center">How it works</h2>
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

export default WPHome;
