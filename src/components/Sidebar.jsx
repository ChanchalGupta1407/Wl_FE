import React, { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { LiaChevronCircleLeftSolid, LiaChevronCircleRightSolid } from 'react-icons/lia';
// import ConfirmationModal from './ConfirmationModal';
import { IoHome, IoWalletOutline } from 'react-icons/io5';
// import { CiLogout } from 'react-icons/ci';
// import { GrDocumentVerified } from 'react-icons/gr';
import { PiListStarBold } from 'react-icons/pi';
import {
  MdRestaurantMenu,
  MdDeliveryDining,
  MdKeyboardArrowDown,
  MdKeyboardArrowUp,
} from 'react-icons/md';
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

  const [openSubmenu, setOpenSubmenu] = useState(null);

  const toggleSubmenu = (title) => {
    setOpenSubmenu(openSubmenu === title ? null : title);
  };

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
  const getTourLabel = (title) => title.toLowerCase().replace(/\s+/g, '-');

  const isPathActive = (path) =>
    location.pathname === path || location.pathname.startsWith(path + '/');

  const renderMenu = (menus) =>
    menus.map(({ title, icon, path, exact, subMenus, activePaths }, index) => {
      const tourIdMap = {
        'My Booking': 'tour-sidebar-bookings',
        'My Credits': 'tour-sidebar-credits',
        Entities: 'tour-sidebar-entities',
        Organisations: 'tour-sidebar-organisations',
        Dashboard: 'tour-sidebar-dashboard',
      };
      const tourId = tourIdMap[title];
      const isCustomActive = activePaths?.some((p) => isPathActive(p));
      const isSubmenuOpen =
        openSubmenu === title || subMenus?.some((sub) => isPathActive(sub.path));
      const isSubmenuActive = subMenus?.some((sub) => isPathActive(sub.path)) || isCustomActive;

      if (subMenus) {
        return (
          <li key={title} id={tourId} data-tour-label={getTourLabel(title)}>
            <button
              onClick={() => toggleSubmenu(title)}
              className={`${commonClass} ${isSubmenuActive ? activeClass : hoverClass} w-full text-left ${
                collapsed ? 'justify-center ' : 'justify-between'
              }`}
            >
              <div className="flex items-center">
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
              </div>
              {!collapsed && (
                <span>
                  {isSubmenuOpen ? (
                    <MdKeyboardArrowUp size={20} />
                  ) : (
                    <MdKeyboardArrowDown size={20} />
                  )}
                </span>
              )}
            </button>
            {isSubmenuOpen && !collapsed && (
              <ul className="bg-black/10 mt-1 rounded-sm overflow-hidden">
                {subMenus.map((sub, subIndex) => (
                  <li key={sub.path}>
                    <NavLink
                      to={sub.path}
                      end={sub.exact}
                      className={({ isActive }) =>
                        `flex items-center py-2 px-12 transition-all ${isActive ? 'text-white font-medium bg-white/10' : 'text-gray-300 hover:text-white hover:bg-[var(--color-secondary)]'}`
                      }
                    >
                      {sub.title}
                    </NavLink>
                  </li>
                ))}
              </ul>
            )}
          </li>
        );
      }

      return (
        <li key={title} id={tourId} data-tour-label={getTourLabel(title)}>
          <NavLink
            to={path}
            end={exact}
            className={({ isActive }) => {
              const finalActive = isActive || isCustomActive;

              return `${commonClass} ${
                finalActive ? activeClass : hoverClass
              } ${collapsed ? 'justify-center ' : ''}`;
            }}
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
      );
    });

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
      activePaths: [
        '/entity-manager/entity-events',
        '/entity-manager/events/detail',
        '/entity-manager/events/create',
        '/entity-manager/events/edit',
      ],
    },
    {
      title: 'Profile',
      icon: <Icon name="ProfileWhite" className="w-10 h-10 rounded" />,
      path: '/entity-manager/profile',
    },
    {
      title: 'Operating Hours',
      icon: <Icon name="Bookings" className="w-10 h-10 rounded" />,
      path: '/entity-manager/operating-hours',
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
      icon: <Icon name="WalletWhite" className="w-10 h-10 rounded" />,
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

  // Mock marketing permission check specifically for the Email Campaigns requirement
  const hasMarketingPermission = user?.permissions?.includes('marketing') ?? true; // Fallback to true so it's visible by default during testing

  const crmSubMenus = [{ title: 'Lead Management', path: '/admin/leads' }];
  if (hasMarketingPermission) {
    crmSubMenus.push({ title: 'Email Campaigns', path: '/admin/email-campaigns' });
  }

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
      title: 'Event Management',
      icon: <Icon name="UsersWhite" className="w-10 h-10 " />,
      subMenus: [
        { title: 'Event Approvals', path: '/admin/event-approvals' },
        { title: 'All Events', path: '/admin/all-events' },
        { title: 'Change Requests', path: '/admin/change-requests' },
      ],
    },
    {
      title: 'CRM Management',
      icon: <Icon name="Entities" className="w-10 h-10 " />,
      subMenus: crmSubMenus,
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
      icon: <Icon name="WalletWhite" className="w-10 h-10" />,
      path: '/admin/transactions',
    },
    {
      title: 'Cashout Requests',
      icon: <Icon name="WalletWhite" className="w-10 h-10" />,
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
    {
      title: 'Community',
      icon: <Icon name="UsersWhite" className="w-10 h-10" />,
      path: '/admin/community-moderation',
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
      title: 'Networking Hub',
      icon: <Icon name="UsersWhite" alt="Networking" className="w-10 h-10 rounded" />,
      path: '/booking/networking',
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
      title: 'My Orders',
      icon: <Icon name="FoodOrdersWebp" alt="My Orders" className="w-10 h-10 rounded" />,
      path: '/booking/food-orders',
    },
    {
      title: 'My Events',
      icon: <Icon name="MyCreditsWhite" alt="My Credits" className="w-10 h-10 rounded" />,
      path: '/booking/my-events',
      activePaths: [
        '/booking/my-events',
        '/booking/events/detail',
        '/booking/events/create',
        '/booking/events/edit',
      ],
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
      className={`wl-tour-sidebar-shell z-20 bg-[#0d9488] text-white h-screen flex flex-col justify-between transition-all duration-300 relative ${
        collapsed ? 'w-16' : 'w-56 md:w-64'
      }`}
    >
      <div>
        <div className="flex items-center p-4">
          {!collapsed && <p className="text-xl font-bold whitespace-nowrap mx-2">WorkLeisure</p>}
          <button
            onClick={toggleSidebar}
            className="w-8 h-8 rounded-full bg-[#0d9488] border flex items-center justify-center ml-auto"
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? (
              <LiaChevronCircleRightSolid size={18} />
            ) : (
              <LiaChevronCircleLeftSolid size={18} />
            )}
          </button>
        </div>

        <nav className="mt-0 overflow-y-auto h-[calc(100vh-80px)]" id="tour-sidebar">
          <ul className="space-y-0" id="tour-sidebar-list">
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
