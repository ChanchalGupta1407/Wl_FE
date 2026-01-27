import React, { useState, useEffect } from 'react';
import Navbar from '../../components/Navbar';
import { Link } from 'react-router-dom';
import ReferralCard from '../../components/ref partner/ReferralCard';
import { useDispatch } from 'react-redux';
import { addRole } from '../../store/slices/currentUserSlice';
// import { getIconUrl } from '@deotech-solutions/icon-library'; // Removed eager import
import { organisationCards } from '../../../public/content';
import SEO from './SEO';
import SU from '/public/SU.webp';

const OrganisationHome = () => {
  const dispatch = useDispatch();
  const [backgroundImageUrl, setBackgroundImageUrl] = useState('');

  useEffect(() => {
    let mounted = true;
    const fetchImage = async () => {
      try {
        const { getIconUrl } = await import('@deotech-solutions/icon-library');
        if (mounted) {
          const url = await getIconUrl('OrganisationStartup');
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
        title="Organisations | Flexible Premium Work-Friendly Venues in India & UAE"
        description="descriptions: Organisations in India enable your teams to work from premium cafés, lounges & hotel spaces during off-peak hours via WorkLeisure. Flexible venue booking, enhanced productivity, inspiring environments."
        keywords="team workspace India,
work-friendly venue India,
hospitality venue India,
lounge workspace India,
hotel workspace India,
flexible venue India,
remote team venue India,
off-peak venue India"
        canonical="https://workleisure.in/organisation"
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
          lg:-mb-[110px]               
          lg:bottom-[110px]          
          min-h-[28rem]               
          lg:min-h-[calc(65rem-19rem)] 
          bg-center
        `}
        style={{
          backgroundImage: `url(${SU})`,
        }}
      >
        <div className="absolute inset-0 bg-black/45" />

        <div className="relative z-10 w-full">
          <div className="px-0 md:px-0 lg:px-0">
            <div className="w-full  md:bg-black/40 rounded md:rounded-[10px] px-2 py-2 md:px-2 md:py-4 lg:p-8 black-bg mt-44 md:mt-64 lg:mt-0">
              <h1
                className={`
                  white-text font-semibold md:font-bold leading-tight
                  text-2xl md:text-3xl lg:text-[40px]
                  text-center lg:text-left
                  ml-0  mr-0 md:mr-40 lg:ml-9 xl:ml-28
                `}
              >
                Smart spaces for growing teams
              </h1>

              <p
                className={`
                  white-text mt-3 md:mt-4 leading-relaxed
                  text-sm md:text-base lg:text-lg
                  text-center md:text-left lg:text-left
                  ml-0 md:ml-[70px] lg:ml-9 xl:ml-28
                `}
              >
                WorkLeisure helps organisations access creative, cost-effective spaces for work and
                collaboration.
                <br className="hidden lg:block" />
                Plan meetings, conduct team sessions, or work remotely with complete flexibility.
              </p>

              <div className="flex justify-center md:justify-start lg:justify-start md:ml-[70px] lg:ml-0 xl:ml-0 xl:justify-start">
                <Link to="/register" onClick={() => dispatch(addRole('organisation'))}>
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
            grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 ml-0 lg:ml-0 xl:ml-20 gap-8 justify-items-center
          `}
        >
          {organisationCards.map((card, index) => (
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

export default OrganisationHome;
