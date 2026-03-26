import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { LiaChevronCircleLeftSolid, LiaChevronCircleRightSolid } from 'react-icons/lia';
// import ConfirmationModal from './ConfirmationModal';
import { IoHome, IoWalletOutline } from 'react-icons/io5';
// import { CiLogout } from 'react-icons/ci';
// import { GrDocumentVerified } from 'react-icons/gr';
import { PiListStarBold } from 'react-icons/pi';
import { MdRestaurantMenu, MdDeliveryDining } from 'react-icons/md';
import { useNavigate } from 'react-router-dom';
import Icon from './Icon/Icon';

// import useHandleLogout from '../hooks/useHandleLogout';

const Sidebar = ({ collapsed, setCollapsed }) => {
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

  const commonClass = 'flex items-center py-1 px-4 transition-all';
  const activeClass = 'bg-white/20 border-r-4 border-white';
  const hoverClass = 'hover:bg-[var(--color-secondary)]';

  const renderMenu = (menus) =>
    menus.map(({ title, icon, path, exact }, index) => (
      <li key={index}>
        <NavLink
          to={path}
          end={exact}
          className={({ isActive }) =>
            `${commonClass} ${isActive ? activeClass : hoverClass} ${
              collapsed ? 'justify-center ' : ''
            }`
          }
        >
          {/* Fix icon stretch when collapsed */}
          <span
            className={
              collapsed
                ? 'flex items-center justify-center w-11 h-11 min-w-[44px] min-h-[44px]'
                : 'flex items-center justify-center w-10 h-10'
            }
          >
            {React.cloneElement(icon, {
              className: collapsed ? 'w-10 h-10' : icon.props.className || 'w-10 h-10',
            })}
          </span>
          {!collapsed && <span className="ml-4">{title}</span>}
        </NavLink>
      </li>
    ));

  const entityManagerMenus = [
    {
      title: 'Dashboard',
      icon: <Icon name="Dashboard" className="w-10 h-10 " />,
      path: '/entity-manager',
      exact: true,
    },
    {
      title: 'My Events',
      icon: <Icon name="MyCreditsWhite" alt="My Credits" className="w-10 h-10 rounded" />,
      path: '/entity-manager/entity-events',
    },
    {
      title: 'Profile',
      icon: <Icon name="ProfileWhite" className="w-10 h-10 rounded" />,
      path: '/entity-manager/profile',
    },
    {
      title: 'Tables',
      icon: <Icon name="Tables" className="w-10 h-10 rounded" />,
      path: '/entity-manager/table-management',
    },
    {
      title: 'Menu',
      icon: <Icon name="MenuManagementWebp" className="w-10 h-10 rounded" />,
      path: '/entity-manager/menu',
    },
    {
      title: 'Food Orders',
      icon: <Icon name="FoodOrdersWebp" className="w-10 h-10 rounded" />,
      path: '/entity-manager/food-orders',
    },
    {
      title: 'Amenities',
      icon: <Icon name="Amenities" className="w-10 h-10 rounded" />,
      path: '/entity-manager/amenity',
    },
    {
      title: 'Space Type',
      icon: <Icon name="SpaceType" className="w-10 h-10 rounded" />,
      path: '/entity-manager/space',
    },
    {
      title: 'Audit',
      icon: <Icon name="Audit" className="w-10 h-10 rounded" />,
      path: '/entity-manager/audit',
    },
    {
      title: 'Bookings',
      icon: <Icon name="Bookings" className="w-10 h-10 rounded" />,
      path: '/entity-manager/all-bookings',
    },
    {
      title: 'My Subscription',
      icon: <Icon name="Subscription" className="w-10 h-10 rounded" />,
      path: '/entity-manager/subscriptions',
    },
    {
      title: 'Wallet',
      icon: <Icon name="WalletWhite_2" className="w-10 h-10 rounded" />,
      path: '/entity-manager/wallet',
    },
    {
      title: 'Feedbacks',
      icon: <Icon name="Feedback" className="w-10 h-10 rounded" />,
      path: '/entity-manager/feedbacks',
    },
    {
      title: 'Help & Support',
      icon: <Icon name="QuestionMark" className="w-10 h-10 rounded" />,
      path: '/entity-manager/support',
    },
  ];

  const referralPartnerMenus = [
    {
      title: 'Dashboard',
      icon: <IoHome />,
      path: '/referral-partner/dashboard',
      exact: true,
    },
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
      icon: <Icon name="Dashboard" className="w-10 h-10  " />,
      path: '/admin/dashboard',
      exact: true,
    },
    {
      title: 'Entities',
      icon: <Icon name="Entities" className="w-10 h-10 " />,
      path: '/admin/entities',
    },
    {
      title: 'Organisations',
      icon: <Icon name="Organization" className="w-10 h-10 " />,
      path: '/admin/organisations',
    },
    {
      title: 'Users',
      icon: <Icon name="UsersWhite" className="w-10 h-10 " />,
      path: '/admin/users-management',
    },
    {
      title: 'Event Approvals',
      icon: <Icon name="UsersWhite" className="w-10 h-10 " />,
      path: '/admin/event-approvals',
    },
    {
      title: 'Menu Management',
      icon: <Icon name="MenuManagementWebp" className="w-10 h-10" />,
      path: '/admin/menu-management',
    },
    {
      title: 'Food Orders',
      icon: <Icon name="FoodOrdersWebp" className="w-10 h-10" />,
      path: '/admin/food-orders',
    },
    {
      title: 'Master Data',
      icon: <Icon name="MasterData" className="w-10 h-10 " />,
      path: '/admin/master-data',
    },

    // {
    //   title: 'Visitors',
    //   icon: <Icon name="Visitors" className="w-10 h-10 " />,
    //   path: '/admin/visitors',
    // },
    {
      title: 'Referrals',
      icon: <Icon name="Referrals" className="w-10 h-10 " />,
      path: '/admin/referral-management',
    },
    {
      title: 'Plans',
      icon: <Icon name="Plans" className="w-10 h-10 " />,
      path: '/admin/plans',
    },
    {
      title: 'Promo-Codes',
      icon: <Icon name="Bookings" className="w-10 h-10 " />,
      path: '/admin/promo-codes',
    },
    {
      title: 'Subscriptions',
      icon: <Icon name="Subscription" className="w-10 h-10" />,
      path: '/admin/subscriptions',
    },
    {
      title: 'Bookings',
      icon: <Icon name="Bookings" className="w-10 h-10" />,
      path: '/admin/bookings',
    },
    // {
    //   title: 'Booking Overview',
    //   icon: <Icon name="Bookings" className="w-10 h-10" />,
    //   path: '/admin/bookings-overview',
    // },
    {
      title: 'Transactions',
      icon: <Icon name="WalletWhite_2" className="w-10 h-10" />,
      path: '/admin/transactions',
    },
    {
      title: 'Cashout Requests',
      icon: <Icon name="WalletWhite_2" className="w-10 h-10" />,
      path: '/admin/cashout-requests',
    },
    {
      title: 'Help & Support',
      icon: <Icon name="QuestionMark" className="w-10 h-10" />,
      path: '/admin/support-tickets',
    },
    {
      title: 'Cron Jobs',
      icon: <Icon name="MousePointerWhite" className="w-10 h-10" />,
      path: '/admin/cron-management',
    },
  ];

  const organisationMenus = [
    {
      title: 'Dashboard',
      icon: <Icon name="Dashboard" alt="Dashboard" className="w-10 h-10 " />,
      path: '/org/dashboard',
      exact: true,
    },
    {
      title: 'Profile',
      icon: <Icon name="ProfileWhite" alt="Dashboard" className="w-10 h-10 " />,
      path: '/org/profile',
    },
    {
      title: 'My Organisation',
      icon: <Icon name="MyOrganization" alt="Dashboard" className="w-10 h-10 " />,
      path: '/org/my-organisation',
    },
    {
      title: 'Employee Management',
      icon: <Icon name="EmployeeManagement" alt="Dashboard" className="w-10 h-10 " />,
      path: '/org/employee',
    },
    {
      title: 'Subscription',
      icon: <Icon name="Subscription" alt="Dashboard" className="w-10 h-10 " />,
      path: '/org/subscription',
    },
  ];

  const bookingMenus = [
    {
      title: 'Dashboard',
      icon: <Icon name="Dashboard" alt="Dashboard" className="w-10 h-10 rounded" />,
      path: '/booking/dashboard',
      exact: true,
    },
    {
      title: 'Profile',
      icon: <Icon name="ProfileWhite" alt="Profile" className="w-10 h-10 rounded" />,
      path: '/booking/profile',
    },
    {
      title: 'My Booking',
      icon: <Icon name="MyBookings" alt="My Booking" className="w-10 h-10 rounded" />,
      path: '/booking/my-bookings',
    },
    {
      title: 'My Credits',
      icon: <Icon name="MyCreditsWhite" alt="My Credits" className="w-10 h-10 rounded" />,
      path: '/booking/credits',
    },
    {
      title: 'My Subscription',
      icon: <Icon name="MySubscription" alt="My Subscription" className="w-10 h-10 rounded" />,
      path: '/booking/subscription',
    },
    {
      title: 'My Events',
      icon: <Icon name="MyCreditsWhite" alt="My Credits" className="w-10 h-10 rounded" />,
      path: '/booking/my-events',
    },
    {
      title: 'Gift Vouchers',
      icon: <Icon name="GiftWhite" alt="Gift" className="w-10 h-10 rounded" />,
      path: '/booking/gift',
    },
    {
      title: 'Help & Support',
      icon: <Icon name="QuestionMark" alt="Help" className="w-10 h-10 rounded" />,
      path: '/booking/support',
    },
  ];

  // const logoutMenu = [{ title: 'Logout', icon: <CiLogout />, action: handleLogoutClick }];

  return (
    <div
      className={`z-20 bg-teal-primary white-text h-screen flex flex-col justify-between transition-all duration-300 relative ${
        collapsed ? 'w-16' : 'w-56 md:w-64'
      }`}
    >
      <div>
        <div className="flex items-center p-4">
          {!collapsed && <p className="text-xl font-bold whitespace-nowrap mx-2">WorkLeisure</p>}
          <button
            onClick={toggleSidebar}
            className="w-8 h-8 rounded-full bg-primary border flex items-center justify-center ml-auto"
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? (
              <LiaChevronCircleRightSolid size={18} />
            ) : (
              <LiaChevronCircleLeftSolid size={18} />
            )}
          </button>
        </div>

        <nav className="mt-0 overflow-y-auto h-[calc(100vh-80px)]">
          <ul className="space-y-0">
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
