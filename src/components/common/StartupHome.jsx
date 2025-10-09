import Navbar from '../../components/Navbar';
import { Link } from 'react-router-dom';
import ReferralCard from '../../components/ref partner/ReferralCard';
import { useDispatch } from 'react-redux';
import { addRole } from '../../store/slices/currentUserSlice';
import SU from '/public/SU.png';

const StartupHome = () => {
  const dispatch = useDispatch();

  const referralCards = [
    {
      title: 'Corporate Onboarding',
      description:
        'Register your organization on WorkLeisure’s business dashboard. Add employee list or invite team members via email.',
    },
    {
      title: 'Allocate Credits or Subscriptions',
      description:
        'Assign workspace credits, passes, or budgets to employees (hourly, daily, or monthly).',
    },
    {
      title: 'Team Booking & Workspace Access',
      description:
        'Employees use their WorkLeisure app to book nearby partner venues for individual or team sessions.',
    },
    {
      title: 'Monitor Usage & Productivity',
      description:
        'The organization dashboard provides reports on bookings, hours worked, venue preferences, and engagement.',
    },
    {
      title: 'Centralized Billing & Insights',
      description:
        'Get consolidated monthly invoices, cost breakdown, and insights into workspace utilization vs office rent savings.',
    },
    {
      title: 'Employee Wellness & Perks',
      description:
        'Offer employees flexible workspaces + dining perks, boosting morale and work-life balance.',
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
        className="relative flex items-end -mb-[110px] w-full"
        style={{
          minHeight: 'calc(65rem - 19rem)',
          backgroundImage: `url(${SU})`,
          // backgroundSize: 'cover',
          backgroundPosition: 'center',
          bottom: '110px',
        }}
      >
        <div className="absolute inset-0 bg-black/45" />

        <div className="relative z-10 w-full">
          <div className=" px-4 md:px-0">
            <div className=" w-full bg-black/45 md:bg-black/40 rounded md:rounded-[10px] p-4 md:p-6 lg:p-8  bg-[#00000080]">
              <h1 className="text-white text-2xl md:text-3xl lg:text-[40px] font-semibold md:font-bold leading-tight ml-28">
                Smart spaces for growing teams
              </h1>
              <p className="text-white/90 mt-3 md:mt-4 text-sm md:text-base lg:text-lg leading-relaxed ml-28">
                WorkLeisure helps startups access creative, cost-effective spaces for work and
                collaboration.<br></br> Plan meetings, conduct team sessions, or work remotely with
                complete flexibility.
              </p>

              <div className="flex space-x-3 justify-center md:justify-start">
                <Link to="/register" onClick={() => dispatch(addRole('startup'))}>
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
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 justify-center items-center ml-24">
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

export default StartupHome;
