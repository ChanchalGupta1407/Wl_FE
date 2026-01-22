import React, { useState, useEffect } from 'react';
import Navbar from '../../components/Navbar';
import { Link } from 'react-router-dom';
import ReferralCard from '../../components/ref partner/ReferralCard';
import { useDispatch } from 'react-redux';
import { addRole } from '../../store/slices/currentUserSlice';
// import { getIconUrl } from '@deotech-solutions/icon-library'; // Removed eager import
import WP from '/public/WorkingProfessional.webp';

import { workingCards } from '../../../public/content';
import SEO from './SEO';

const WPHome = () => {
  const dispatch = useDispatch();
  const [backgroundImageUrl, setBackgroundImageUrl] = useState('');

  useEffect(() => {
    let mounted = true;
    const fetchImage = async () => {
      try {
        const { getIconUrl } = await import('@deotech-solutions/icon-library');
        if (mounted) {
          const url = await getIconUrl('WorkingProfessional');
          setBackgroundImageUrl(url);
        }
      } catch (error) {
        console.error('Failed to load background image', error);
      }
    };

    fetchImage();
    return () => {
      mounted = false;
    };
  }, []);

  return (
    <div className="white-bg">
      <SEO
        title="Remote Professionals | Book Premium Hospitality Venues as Workspaces in India & UAE"
        description="Remote professionals & entrepreneurs in India: discover how WorkLeisure offers premium cafés, lounges & hotel spaces as productive work-friendly venues during off-peak hours. Boost your focus, change your scenery, maximise productivity."
        keywords="work friendly cafe India,
book workspace in cafe India,
remote work venues India,
flexible workspace booking India,
premium hospitality workspace India,
lounge for remote professionals India,
day-use hotel workspace India,
flexible work venues for freelancers India,
work leisure venues"
        canonical="https://workleisure.in/working-professional"
      />
      <Navbar
        showAboutUs={false}
        showContactUs={false}
        showReferralPartner={false}
        showHome={true}
        showSignIn={false}
        showSignINRP={true}
      />

      <section
        className={`
          relative flex w-full
          items-center           
          lg:items-end           
          lg:-mb-[255px]         
          lg:bottom-[255px]       
          min-h-[28rem]          
          lg:min-h-[calc(65rem-10rem)] 
          bg-center 
        `}
        style={{
          backgroundImage: `url(${WP})`,
        }}
      >
        <div className="absolute inset-0 bg-black/45" />

        <div className="relative z-10 w-full">
          <div className="px-4 md:px-0 lg:px-0">
            <div className="w-full md:bg-black/40 rounded md:rounded-[10px] px-2 py-2 md:px-2 md:py-4 lg:p-8 black-bg mt-44 md:mt-60 lg:mt-0">
              <h1
                className={`
                  white-text font-semibold md:font-bold leading-tight
                  text-2xl md:text-3xl lg:text-[40px]
                  text-center lg:text-left
                  ml-0 mr-0 md:mr-[10px] lg:ml-12  xl:ml-28
                `}
              >
                Work. Connect. Unwind — all in one place.
              </h1>

              <p
                className={`
                  white-text mt-3 md:mt-4 leading-relaxed
                  text-sm md:text-base lg:text-lg
                  text-center md:text-left lg:text-left
                  ml-0 md:ml-[72px] lg:ml-[54px] xl:ml-28
                `}
              >
                WorkLeisure helps freelancers, remote workers, and entrepreneurs find the perfect
                balance between <br className="hidden lg:block" />
                productivity and comfort. Discover inspiring cafés, premium lounges, and peaceful
                corners to get your <br className="hidden lg:block" />
                work done — anywhere, anytime.
              </p>

              <div
                className={`
                  flex justify-center md:justify-start md:ml-[70px] lg:ml-0 lg:justify-start
                `}
              >
                <Link to="/register" onClick={() => dispatch(addRole('professional'))}>
                  <button
                    className={`
                      bg-primary white-text font-semibold
                      px-6 md:px-8 py-1 md:py-2 rounded-[20px]
                      focus:outline-none focus:ring-2 focus:ring-[var(--focus-color)] tracking-wider lg:text-lg
                      mt-4
                      ml-0 lg:ml-[52px] xl:ml-28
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

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 ml-0 lg:ml-5 xl:ml-20  gap-8 justify-items-center">
          {workingCards.map((card, index) => {
            const isLast = index === workingCards.length - 1;

            if (!isLast) {
              return (
                <ReferralCard
                  key={index}
                  number={index + 1}
                  title={card.title}
                  description={card.description}
                />
              );
            }

            return (
              <div key={index} className="relative ">
                <ReferralCard
                  number={index + 1}
                  title={card.title}
                  description={card.description}
                />

                <div className="absolute inset-0 flex items-center justify-center mt-14">
                  <Link
                    to="/register"
                    onClick={() => dispatch(addRole('professional'))}
                    className="pointer-events-auto"
                  >
                    <button className="bg-primary white-text font-semibold px-6 py-1 rounded-[20px] focus:outline-none focus:ring-2 focus:ring-[var(--focus-color)] tracking-wider lg:text-lg">
                      Register Now
                    </button>
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default WPHome;
