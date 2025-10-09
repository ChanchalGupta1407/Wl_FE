import Navbar from '../../components/Navbar';
import { Link } from 'react-router-dom';
import ReferralCard from '../../components/ref partner/ReferralCard';
import { useDispatch } from 'react-redux';
import { addRole } from '../../store/slices/currentUserSlice';
import EO from '/public/EO.png';

const EntityHome = () => {
  const dispatch = useDispatch();

  const referralCards = [
    {
      title: 'Venue Registration',
      description:
        'Sign up on WorkLeisure Partner Portal, submit venue details (location, seating capacity, amenities, images, and F&B menu).',
    },
    {
      title: 'Admin Verification & Setup',
      description:
        'WorkLeisure verifies your venue, activates it on the platform, and helps set pricing and available slots.',
    },
    {
      title: 'Receive Bookings',
      description:
        'Users and corporates discover and book your venue for hourly or monthly workspace access.',
    },
    {
      title: 'Host Professionals',
      description:
        'On booking confirmation, your staff verifies check-ins via the Partner App dashboard.',
    },
    {
      title: 'Redeem Credits & Process Orders',
      description:
        'Users redeem credits on food & drinks, increasing your F&B sales during work hours.',
    },
    {
      title: 'Track Analytics & Earnings',
      description:
        'Monitor bookings, peak hours, revenue, and customer feedback through your Partner Dashboard.',
    },
    {
      title: 'Promotions & Loyalty Programs',
      description:
        'Get featured on premium listings, run offers, and host sponsored networking events through WorkLeisure.',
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
        className="relative flex items-end -mb-[174px] w-full"
        style={{
          minHeight: 'calc(65rem - 15rem)',
          backgroundImage: `url(${EO})`,
          // backgroundSize: 'cover',
          backgroundPosition: 'center',
          bottom: '174px',
        }}
      >
        <div className="absolute inset-0 bg-black/45" />

        <div className="relative z-10 w-full ">
          <div className=" px-4 md:px-0">
            <div className=" w-full bg-black/45 md:bg-black/40 rounded md:rounded-[10px] p-4 md:p-6 lg:p-8  bg-[#00000080]">
              <h1 className="text-white text-2xl md:text-3xl lg:text-[40px] font-semibold md:font-bold leading-tight ml-28">
                Turn your space into a productivity hub
              </h1>
              <p className="text-white/90 mt-3 md:mt-4 text-sm md:text-base lg:text-lg leading-relaxed ml-28">
                Join WorkLeisure and open your doors to a community of freelancers, entrepreneurs,
                and remote <br></br>workers looking for inspiring places to work, meet, and relax.
                Transform your café, restaurant, or <br></br> hotel into a flexible workspace
                destination.
              </p>

              <div className="flex space-x-3 justify-center md:justify-start">
                <Link to="/register" onClick={() => dispatch(addRole('entity_manager'))}>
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
        <div className="flex items-center justify-center mb-8">
          <div className="border-t-2 border-black flex-grow mx-4"></div>
          <h2 className="text-2xl md:text-3xl font-bold text-center">How it works</h2>
          <div className="border-t-2 border-black flex-grow mx-4"></div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 justify-center items-center ml-6">
          {referralCards.map((card, index) => (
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
