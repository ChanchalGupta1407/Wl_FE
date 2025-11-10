import React, { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { LiaChevronCircleLeftSolid, LiaChevronCircleRightSolid } from 'react-icons/lia';
// import ConfirmationModal from './ConfirmationModal';
import { IoHome, IoWalletOutline, IoRestaurant, IoCalendarSharp } from 'react-icons/io5';
import { BiSolidCool, BiSolidSelectMultiple } from 'react-icons/bi';
import { TbSpaces } from 'react-icons/tb';
import { FaCircleUser, FaPeopleGroup, FaUserGroup } from 'react-icons/fa6';
// import { CiLogout } from 'react-icons/ci';
// import { GrDocumentVerified } from 'react-icons/gr';
import { SiTablecheck } from 'react-icons/si';
import { PiListStarBold } from 'react-icons/pi';
import { AiOutlineAudit } from 'react-icons/ai';
import { VscFeedback } from 'react-icons/vsc';
import { useNavigate } from 'react-router-dom';
import DashboardIcon from 'src/assets/Dashboard.webp';
import ProfileIcon from 'src/assets/Profile.webp';
import BookingIcon from 'src/assets/MyBookings.webp';
import CreditsIcon from 'src/assets/MyCreditss.webp';
import SubscriptionIcon from 'src/assets/MySubscription.webp';
import Dashboard from 'src/assets/Entity/Dashboard.webp';
import Profile from 'src/assets/Entity/Profile.webp';
import Table from 'src/assets/Entity/Tables.webp';
import Amenity from 'src/assets/Entity/Amenities.webp';
import Space from 'src/assets/Entity/Space Type.webp';
import Audit from 'src/assets/Entity/Audit.webp';
import Booking from 'src/assets/Entity/Bookings.webp';
import Subscription from 'src/assets/Entity/Subscription.webp';
import Feedback from 'src/assets/Entity/Feedback.webp';
import dashboardImg from 'src/assets/Organisation/Dashboard.webp';
import profileImg from 'src/assets/Organisation/Profile.webp';
import organisationImg from 'src/assets/Organisation/My Organization.webp';
import employeeImg from 'src/assets/Organisation/Employee Management.webp';
import subscriptionImg from 'src/assets/Organisation/Subscription.webp';
import AdminDashboard from 'src/assets/Admin/Dashboard.webp';
import Entiti from 'src/assets/Admin/Entities.webp';
import Organisation from 'src/assets/Admin/Organization.webp';
import User from 'src/assets/Admin/Users.webp';
import MasterData from 'src/assets/Admin/Master Data.webp';
import Visitor from 'src/assets/Admin/Visitors.webp';
import Referral from 'src/assets/Admin/Referals.webp';
import Plan from 'src/assets/Admin/Plans.webp';

// import useHandleLogout from '../hooks/useHandleLogout';

const Sidebar = () => {
  const [collapsed, setCollapsed] = useState(true);
  const location = useLocation();
  const user = useSelector((store) => store.auth.user);
  // Detect role from user, with fallbacks based on path
  const role =
    user?.role?.toLowerCase() ||
    (location.pathname.startsWith('/organisation')
      ? 'organisation'
      : location.pathname.startsWith('/booking')
        ? 'booking'
        : null);

  // const role = user?.role; // Use optional chaining
  // const [isModalOpen, setIsModalOpen] = useState(false);
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const dispatch = useDispatch();
  // const handleLogout = useHandleLogout();
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const navigate = useNavigate(); // Add useNavigate

  const toggleSidebar = () => {
    setCollapsed(!collapsed);
  };

  // const handleLogoutClick = async () => {
  //   setIsModalOpen(true);
  // };

  // const handleConfirmLogout = async () => {
  //   setIsModalOpen(false);
  //   await handleLogout();
  // };

  // const handleLogoutClose = () => {
  //   setIsModalOpen(false);
  // };

  const commonClass = 'flex items-center py-3 px-4 transition-all';
  const activeClass = 'bg-white/20 border-r-4 border-white';
  const hoverClass = 'hover:bg-emerald-500/50';

  const renderMenu = (menus) =>
    menus.map(({ title, icon, path }, index) => (
      <li key={index}>
        <NavLink
          to={path}
          end
          className={({ isActive }) =>
            `${commonClass} ${isActive ? activeClass : hoverClass} ${
              collapsed ? 'justify-center ' : ''
            }`
          }
        >
          <span className="text-lg">{icon}</span>
          {!collapsed && <span className="ml-4">{title}</span>}
        </NavLink>
      </li>
    ));

  const entityManagerMenus = [
    {
      title: 'Dashboard',
      icon: <img src={Dashboard} alt="Dashboard" className="w-8 h-8 " />,
      path: '/entity-manager',
    },
    {
      title: 'Profile',
      icon: <img src={Profile} alt="Dashboard" className="w-8 h-8 rounded" />,

      path: '/entity-manager/profile',
    },
    {
      title: 'Tables',
      icon: <img src={Table} alt="Dashboard" className="w-8 h-8 rounded" />,

      path: '/entity-manager/table-management',
    },
    {
      title: 'Amenities',
      icon: <img src={Amenity} alt="Dashboard" className="w-8 h-8 rounded" />,

      path: '/entity-manager/amenity',
    },
    {
      title: 'Space Type',
      icon: <img src={Space} alt="Dashboard" className="w-8 h-8 rounded" />,
      path: '/entity-manager/space',
    },
    {
      title: 'Audit',
      icon: <img src={Audit} alt="Dashboard" className="w-8 h-8 rounded" />,
      path: '/entity-manager/audit',
    },
    {
      title: 'Bookings',
      icon: <img src={Booking} alt="Dashboard" className="w-8 h-8 rounded" />,

      path: '/entity-manager/all-bookings',
    },
    {
      title: 'My Subscription',
      icon: <img src={Subscription} alt="Dashboard" className="w-8 h-8 rounded" />,

      path: '/entity-manager/subscriptions',
    },
    {
      title: 'Feedbacks',
      icon: <img src={Feedback} alt="Dashboard" className="w-8 h-8 rounded" />,

      path: '/entity-manager/feedbacks',
    },
  ];

  const referralPartnerMenus = [
    { title: 'Dashboard', icon: <IoHome />, path: '/referral-partner' },
    {
      title: 'My Referrals',
      icon: <PiListStarBold />,
      path: '/referral-partner/referrals',
    },
    // {
    //   title: "My Subscription",
    //   icon: <BiSolidSelectMultiple />,
    //   path: "/referral-partner/subscriptions",
    // },
    {
      title: 'Wallet',
      icon: <IoWalletOutline />,
      path: '/referral-partner/wallet',
    },
  ];

  const adminMenus = [
    {
      title: 'Dashboard',
      icon: <img src={AdminDashboard} alt="Dashboard" className="w-9 h-9 " />,
      path: '/admin/dashboard',
    },
    {
      title: 'Entities',
      icon: <img src={Entiti} alt="Dashboard" className="w-9 h-9 " />,
      path: '/admin/entities',
    },
    {
      title: 'Organisations',
      icon: <img src={Organisation} alt="Dashboard" className="w-9 h-9 " />,

      path: '/admin/organisations',
    },
    {
      title: 'Users',
      icon: <img src={User} alt="Dashboard" className="w-9 h-9 " />,
      path: '/admin/users-management',
    },
    {
      title: 'Master Data',
      icon: <img src={MasterData} alt="Dashboard" className="w-9 h-9 " />,
      path: '/admin/master-data',
    },
    {
      title: 'Visitors',
      icon: <img src={Visitor} alt="Dashboard" className="w-9 h-9 " />,
      path: '/admin/visitors',
    },
    {
      title: 'Referrals',
      icon: <img src={Referral} alt="Dashboard" className="w-9 h-9 " />,

      path: '/admin/referral-management',
    },
    {
      title: 'Plans', // New menu item
      icon: <img src={Plan} alt="Dashboard" className="w-9 h-9 " />,
      // Using an existing icon, can be changed if a more suitable one is available
      path: '/admin/plans',
    },

    // {
    //   title: "Bookings",
    //   icon: <IoCalendarSharp />,
    //   path: "/admin/Reservations",
    // },
  ];

  const organisationMenus = [
    {
      title: 'Dashboard',
      icon: <img src={dashboardImg} alt="Dashboard" className="w-10 h-10 " />,
      path: '/org/dashboard',
    },
    {
      title: 'Profile',
      icon: <img src={profileImg} alt="Dashboard" className="w-10 h-10 " />,
      path: '/org/profile',
    },
    {
      title: 'My Organisation',
      icon: <img src={organisationImg} alt="Dashboard" className="w-10 h-10 " />,
      path: '/org/my-organisation',
    },
    {
      title: 'Employee Management',
      icon: <img src={employeeImg} alt="Dashboard" className="w-10 h-10 " />,
      path: '/org/employee',
    },
    {
      title: 'Subscription',
      icon: <img src={subscriptionImg} alt="Dashboard" className="w-10 h-10 " />,
      path: '/org/subscription',
    },
  ];

  const bookingMenus = [
    {
      title: 'Dashboard',
      icon: <img src={DashboardIcon} alt="Dashboard" className="w-8 h-8 rounded" />,
      path: '/booking/dashboard',
    },
    {
      title: 'Profile',
      icon: <img src={ProfileIcon} alt="Profile" className="w-8 h-8 rounded" />,
      path: '/booking/profile',
    },
    {
      title: 'My Booking',
      icon: <img src={BookingIcon} alt="My Booking" className="w-8 h-8 rounded" />,
      path: '/booking/my-bookings',
    },
    {
      title: 'My Credits',
      icon: <img src={CreditsIcon} alt="My Credits" className="w-8 h-8 rounded" />,
      path: '/booking/credits',
    },
    {
      title: 'My Subscription',
      icon: <img src={SubscriptionIcon} alt="My Subscription" className="w-8 h-8 rounded" />,
      path: '/booking/subscription',
    },
  ];

  // const logoutMenu = [{ title: 'Logout', icon: <CiLogout />, action: handleLogoutClick }];

  return (
    <div
      className={`z-20 bg-gradient-to-b from-emerald-600 to-emerald-700 text-white h-screen flex flex-col justify-between transition-all duration-300 relative ${
        collapsed ? 'w-16' : 'w-52 md:w-64'
      }`}
    >
      <div>
        <div className="flex items-center p-4">
          {!collapsed && <p className="text-xl font-bold whitespace-nowrap">WorkLeisure</p>}
          <button
            onClick={toggleSidebar}
            className="w-8 h-8 rounded-full bg-emerald-500 hover:bg-emerald-400 flex items-center justify-center ml-auto"
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? (
              <LiaChevronCircleRightSolid size={18} />
            ) : (
              <LiaChevronCircleLeftSolid size={18} />
            )}
          </button>
        </div>

        <nav className="mt-6">
          <ul className="space-y-1">
            {role === 'entity_manager' && renderMenu(entityManagerMenus)}
            {role === 'referral_partner' && renderMenu(referralPartnerMenus)}
            {role === 'admin' && renderMenu(adminMenus)}
            {role === 'organisation' && renderMenu(organisationMenus)}
            {role === 'professional' && renderMenu(bookingMenus)}
          </ul>
        </nav>
      </div>

      <div className="py-0">
        {/* <ul>
          {logoutMenu.map((item, index) => (
            <li key={index}>
              <button
                onClick={item.action}
                className={`${commonClass} ${hoverClass} w-full text-left ${
                  collapsed ? 'justify-center' : ''
                }`}
              >
                <span className="text-lg">{item.icon}</span>
                {!collapsed && <span className="ml-4">{item.title}</span>}
              </button>
            </li>
          ))}
        </ul> */}
      </div>

      {/* {isModalOpen && (
        <ConfirmationModal
          text={'Are you sure you want to log out?'}
          isOpen={isModalOpen}
          onClose={handleLogoutClose}
          onConfirm={handleConfirmLogout}
          title="Logout"
        />
      )} */}
    </div>
  );
};

export default Sidebar;
