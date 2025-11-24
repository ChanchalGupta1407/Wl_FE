import Navbar from '../../components/Navbar';
import { Link } from 'react-router-dom';
import ReferralCard from '../../components/ref partner/ReferralCard';
import { useDispatch } from 'react-redux';
import { addRole } from '../../store/slices/currentUserSlice';
import RP from '/public/Refer-and-Earn-image.webp';
import { referralCards } from '../../../public/content';
import SEO from '../../components/common/SEO';

const RPHome = () => {
  const dispatch = useDispatch();

  return (
    <div className="bg-white">
      <SEO
        title="WorkLeisure Referral Partner Program | Earn Money by Referring Users & Venues"
        description="Join the WorkLeisure Referral Partner Program and earn passive income by referring remote workers, professionals, cafes, hotels, and lounges. No investment, no experience required — start earning today!"
        keywords="WorkLeisure referral program, refer and earn India UAE, passive income, remote work referral, hospitality referral program, earn money online, affiliate opportunity, partnership program, zero investment income, make money by referring venues"
        canonical="https://workleisure.in/referral-partner-home"
      />
      <Navbar
        showAboutUs={false}
        showContactUs={false}
        showReferralPartner={false}
        showHome={true}
        showSignIn={true}
        showSignINRP={true}
      />

      <section
        className={`
          relative flex w-full
          items-center           
          lg:items-end            
          lg:-mb-[174px]          
          lg:bottom-[174px]       
          xl:-mb-[20px]         
          xl:bottom-[20px] 
          min-h-[28rem]          
          lg:min-h-[calc(45rem-5rem)]
          bg-center
        `}
        style={{
          backgroundImage: `url(${RP})`,
        }}
      >
        <div className="absolute inset-0 bg-black/45" />

        <div className="relative z-10 w-full">
          <div className="px-0 md:px-0 lg:px-0">
            <div className="w-full md:bg-black/40 rounded md:rounded-[10px] px-2 py-2 md:px-2 md:py-4 lg:p-8 bg-[#00000080] mt-44 md:mt-60 lg:mt-0">
              <h1
                className={`
                  text-white font-semibold md:font-bold leading-tight
                  text-2xl md:text-3xl lg:text-[40px]
                  text-center lg:text-left
                  ml-0 mr-0 md:mr-[67px] lg:ml-9 xl:ml-28
                `}
              >
                Become a WorkLeisure Referral Partner & Start Earning
              </h1>

              <p
                className={`
                  text-white/90 mt-3 md:mt-4 leading-relaxed
                  text-sm md:text-base lg:text-lg
                  text-center md:text-left lg:text-left
                  ml-0 md:ml-16 lg:ml-9 xl:ml-28
                `}
              >
                Turn every venue connection into passive income. Refer cafes, restaurants, and
                hotels to WorkLeisure and earn 10-15% commission per onboarding—unlimited earnings,
                zero investment, no sales pressure.
              </p>

              <div className="flex justify-center md:justify-start md:ml-[70px] lg:ml-0 xl:ml-0 lg:justify-start">
                <Link to="/register" onClick={() => dispatch(addRole('referral_partner'))}>
                  <button
                    className={`
                      bg-[#20B08EB2] hover:bg-[#20B08E] text-white font-semibold
                      px-6 md:px-8 py-1 md:py-2 rounded-[20px]
                      focus:outline-none focus:ring-2 focus:ring-teal-300 tracking-wider text-lg
                      mt-4
                      ml-0 lg:ml-8 xl:ml-28
                    `}
                  >
                    Register Now
                  </button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="container mx-auto py-8 px-4">
        <div className="flex items-center justify-center mb-8">
          <div className="border-t-2 border-black flex-grow mx-4"></div>
          <h2 className="text-2xl md:text-3xl font-bold text-center">How it works</h2>
          <div className="border-t-2 border-black flex-grow mx-4"></div>
        </div>

        <div
          className={`
            grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 ml-0 lg:ml-0 xl:ml-0 gap-8 justify-items-center
          `}
        >
          {referralCards.map((card, index) => (
            <ReferralCard
              key={index}
              number={index + 1}
              title={card.title}
              description={card.description}
              containerClass="h-60 p-6"
              descriptionClass=""
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default RPHome;
