import React, { useState, useEffect } from 'react';
import Navbar from '../../components/Navbar';
import { Link } from 'react-router-dom';
import ReferralCard from '../../components/ref partner/ReferralCard';
import { useDispatch } from 'react-redux';
import { addRole } from '../../store/slices/currentUserSlice';
// import { getIconUrl } from '@deotech-solutions/icon-library'; // Removed eager import
import { entityCards } from '../../../public/content';
import SEO from './SEO';
import EO from '/public/EO.webp';

const EntityHome = () => {
  const dispatch = useDispatch();
  const [backgroundImageUrl, setBackgroundImageUrl] = useState('');

  useEffect(() => {
    let mounted = true;
    const fetchImage = async () => {
      try {
        const { getIconUrl } = await import('@deotech-solutions/icon-library');
        if (mounted) {
          const url = await getIconUrl('EntityOwner');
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
    <div className="bg-white">
      <SEO
        title="Hospitality Venues | List Your Cafe, Lounge or Hotel as a Work-Friendly Space in India & UAE"
        description="descriptions: Want to boost off-peak revenue and increase occupancy? Partner with WorkLeisure to turn your café, lounge or hotel into a premium work-friendly venue for remote professionals and entrepreneurs across India. "
        keywords="hospitality workspace India,
list venue India,
off-peak venue India,
work friendly venues,
cafe workspace India,
lounge workspace India,
hotel workspace India,
venue booking India,
remote work venue,
work friendly lounge booking India,
remote professional workspace India,
venue booking India"
        canonical="https://workleisure.in/entity"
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
          lg:-mb-[174px]          
          lg:bottom-[174px]       
          xl:-mb-[174px]         
          xl:bottom-[174px] 
          min-h-[28rem]          
          lg:min-h-[calc(65rem-15rem)]
          bg-center
        `}
        style={{
          backgroundImage: `url(${EO})`,
        }}
      >
        <div className="absolute inset-0 bg-black/45" />

        <div className="relative z-10 w-full">
          <div className="px-0 md:px-0 lg:px-0">
            <div className="w-full md:bg-black/40 rounded md:rounded-[10px] px-2 py-2 md:px-2 md:py-4 lg:p-8 black-bg mt-44 md:mt-60 lg:mt-0">
              <h1
                className={`
                  white-text font-semibold md:font-bold leading-tight
                  text-2xl md:text-3xl lg:text-[40px]
                  text-center lg:text-left
                  ml-0 mr-0 md:mr-[67px] lg:ml-9  xl:ml-28
                `}
              >
                Turn your space into a productivity hub
              </h1>

              <p
                className={`
                  white-text mt-3 md:mt-4 leading-relaxed
                  text-sm md:text-base lg:text-lg
                  text-center md:text-left lg:text-left
                  ml-0 md:ml-16 lg:ml-9 xl:ml-28
                `}
              >
                Join WorkLeisure and open your doors to a community of freelancers, entrepreneurs,
                and remote <br className="hidden lg:block" />
                workers looking for inspiring places to work, meet, and relax. Transform your café,
                restaurant, or <br className="hidden lg:block" />
                hotel into a flexible workspace destination.
              </p>

              <div className="flex justify-center md:justify-start md:ml-[70px] lg:ml-0 xl:ml-0 lg:justify-start">
                <Link to="/register" onClick={() => dispatch(addRole('entity_manager'))}>
                  <button
                    className={`
                      bg-primary white-text font-semibold
                      px-6 md:px-8 py-1 md:py-2 rounded-[20px]
                      focus:outline-none focus:ring-2 focus:ring-[var(--focus-color)] tracking-wider text-lg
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
            grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 ml-0 lg:ml-0 xl:ml-24 gap-8 justify-items-center
          `}
        >
          {entityCards.map((card, index) => (
            <ReferralCard
              key={index}
              number={index + 1}
              title={card.title}
              description={card.description}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default EntityHome;
