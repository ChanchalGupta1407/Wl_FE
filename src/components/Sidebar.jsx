import React, { useState, useMemo } from 'react';
import { NavLink, useLocation, useNavigate, Link } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { LiaChevronCircleLeftSolid, LiaChevronCircleRightSolid } from 'react-icons/lia';
import { IoHome, IoWalletOutline } from 'react-icons/io5';
import { PiListStarBold } from 'react-icons/pi';
import { MdKeyboardArrowDown, MdKeyboardArrowUp } from 'react-icons/md';
import { getS3url } from '../utils/Constant';
import Icon from './Icon/Icon';
import useHandleLogout from '../hooks/useHandleLogout';
import ConfirmationModal from './ConfirmationModal';
import WLLogo from '../assets/WL_Logo.webp';

const Sidebar = ({ collapsed, setCollapsed }) => {
  const location = useLocation();
  const authUser = useSelector((store) => store.auth.user);
  const profileUser = useSelector((store) => store.currentUserData.currentUser);
  
  // Merge profile data with auth data, prioritizing profile data for fields like name and image
  const user = { ...authUser, ...profileUser };
  
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const handleLogout = useHandleLogout();

  const [openSubmenu, setOpenSubmenu] = useState(null);
  const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const role =
    user?.role?.toLowerCase() ||
    (location.pathname.startsWith('/organisation')
      ? 'organisation'
      : location.pathname.startsWith('/booking')
        ? 'booking'
        : null);

  const toggleSubmenu = (title) => {
    if (collapsed) {
      setCollapsed(false);
      setOpenSubmenu(title);
    } else {
      setOpenSubmenu(openSubmenu === title ? null : title);
    }
  };
  const toggleSidebar = () => setCollapsed(!collapsed);

  const handleConfirmLogout = () => {
    if (isLoggingOut) return;
    setIsLoggingOut(true);
    setTimeout(async () => {
      try {
        await handleLogout();
        setIsLogoutModalOpen(false);
        navigate('/signin', { replace: true });
      } catch {
        setIsLoggingOut(false);
      }
    }, 300);
  };

  // Design tokens
  const getCommonClass = (collapsed) => 
    `flex items-center py-1.5 mx-2 rounded-lg transition-all duration-150 ${collapsed ? 'px-0' : 'px-3'}`;
  const activeClass = 'bg-white/20';
  const hoverClass = 'hover:bg-white/10 hover:translate-x-0.5';
  const getTourLabel = (title) => title.toLowerCase().replace(/\s+/g, '-');
  const isPathActive = (path) =>
    location.pathname === path || location.pathname.startsWith(path + '/');

  const renderMenu = (menus) =>
    menus.map(({ title, icon, path, exact, subMenus, activePaths, divider, label }, index) => {
      // Section divider
      if (divider) {
        return (
          <li
            key={`divider-${index}`}
            className={collapsed ? 'px-3 py-3' : 'px-4 pt-5 pb-1'}
            title={collapsed ? label : undefined}
          >
            {collapsed ? (
              <div className="h-px bg-white/15" />
            ) : (
              <span className="text-[9px] uppercase tracking-[0.12em] text-white/40 font-semibold select-none">
                {label}
              </span>
            )}
          </li>
        );
      }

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
              title={collapsed ? title : undefined}
              className={`${getCommonClass(collapsed)} ${isSubmenuActive ? activeClass : hoverClass} w-full text-left ${
                collapsed ? 'justify-center' : 'justify-between'
              }`}
            >
              <div className={`flex items-center ${collapsed ? '' : 'gap-3'}`}>
                <span className="flex items-center justify-center w-8 h-8 flex-shrink-0">
                  {React.cloneElement(icon, { className: icon.props.className || 'w-7 h-7' })}
                </span>
                {!collapsed && <span className="text-sm font-medium">{title}</span>}
              </div>
              {!collapsed && (
                <span className="text-white/50">
                  {isSubmenuOpen ? (
                    <MdKeyboardArrowUp size={18} />
                  ) : (
                    <MdKeyboardArrowDown size={18} />
                  )}
                </span>
              )}
            </button>
            {isSubmenuOpen && !collapsed && (
              <ul className="mt-1 ml-4 mr-2 space-y-0.5 mb-1">
                {subMenus.map((sub) => (
                  <li key={sub.path}>
                    <NavLink
                      to={sub.path}
                      end={sub.exact}
                      className={({ isActive }) =>
                        `flex items-center gap-2 py-1.5 px-3 rounded-lg text-sm transition-all ${
                          isActive
                            ? 'text-white font-medium bg-white/15'
                            : 'text-white/60 hover:text-white hover:bg-white/10'
                        }`
                      }
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-current flex-shrink-0" />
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
            title={collapsed ? title : undefined}
            className={({ isActive }) => {
              const finalActive = isActive || isCustomActive;
              return `${getCommonClass(collapsed)} ${finalActive ? activeClass : hoverClass} w-full ${
                collapsed ? 'justify-center' : 'gap-3'
              }`;
            }}
          >
            <span className="flex items-center justify-center w-8 h-8 flex-shrink-0">
              {React.cloneElement(icon, { className: icon.props.className || 'w-8 h-8' })}
            </span>
            {!collapsed && <span className="text-sm font-medium">{title}</span>}
          </NavLink>
        </li>
      );
    });

  // ─── Menu definitions ───────────────────────────────────────────────────────

  const iconClass = 'w-8 h-8';
  const iconClassRounded = 'w-8 h-8 rounded';

  const entityManagerMenus = [
    { title: 'Dashboard', icon: <Icon name="Dashboard" className={iconClass} />, path: '/entity-manager', exact: true },
    { title: 'My Events', icon: <Icon name="MyCreditsWhite" className={iconClassRounded} />, path: '/entity-manager/entity-events', activePaths: ['/entity-manager/entity-events', '/entity-manager/events/detail', '/entity-manager/events/create', '/entity-manager/events/edit'] },
    { title: 'Profile', icon: <Icon name="ProfileWhite" className={iconClassRounded} />, path: '/entity-manager/profile' },
    {
      title: 'Workspace',
      icon: <Icon name="MyOrganization" className={iconClassRounded} />,
      subMenus: [
        { title: 'Operating Hours', path: '/entity-manager/operating-hours' },
        { title: 'Tables', path: '/entity-manager/table-management' },
        { title: 'Menu', path: '/entity-manager/menu' },
        { title: 'Food Orders', path: '/entity-manager/food-orders' },
        { title: 'Bookings', path: '/entity-manager/all-bookings' },
      ]
    },
    {
      title: 'Configuration',
      icon: <Icon name="MasterData" className={iconClassRounded} />,
      subMenus: [
        { title: 'Amenities', path: '/entity-manager/amenity' },
        { title: 'Space Type', path: '/entity-manager/space' },
        { title: 'Audit', path: '/entity-manager/audit' },
      ]
    },
    {
      title: 'Finance',
      icon: <Icon name="WalletWhite" className={iconClassRounded} />,
      subMenus: [
        { title: 'My Subscription', path: '/entity-manager/subscriptions' },
        { title: 'Wallet', path: '/entity-manager/wallet' },
      ]
    },
    {
      title: 'More',
      icon: <Icon name="QuestionMark" className={iconClassRounded} />,
      subMenus: [
        { title: 'Feedbacks', path: '/entity-manager/feedbacks' },
        { title: 'Help & Support', path: '/entity-manager/support' },
      ]
    }
  ];

  const referralPartnerMenus = [
    { title: 'Dashboard', icon: <IoHome />, path: '/referral-partner/dashboard', exact: true },
    { title: 'My Referrals', icon: <PiListStarBold />, path: '/referral-partner/referrals' },
    { title: 'Wallet', icon: <IoWalletOutline />, path: '/referral-partner/wallet' },
  ];

  const hasMarketingPermission = user?.permissions?.includes('marketing') ?? true;
  const crmSubMenus = [{ title: 'Lead Management', path: '/admin/leads' }];
  if (hasMarketingPermission) {
    crmSubMenus.push({ title: 'Email Campaigns', path: '/admin/email-campaigns' });
  }

  const adminMenus = [
    { title: 'Dashboard', icon: <Icon name="Dashboard" className={iconClass} />, path: '/admin/dashboard', exact: true },
    {
      title: 'Core Data',
      icon: <Icon name="Entities" className={iconClass} />,
      subMenus: [
        { title: 'Entities', path: '/admin/entities' },
        { title: 'Organisations', path: '/admin/organisations' },
        { title: 'Users', path: '/admin/users-management' },
        { title: 'Service Locations', path: '/admin/service-locations' },
      ]
    },
    { title: 'Event Management', icon: <Icon name="UsersWhite" className={iconClass} />, subMenus: [{ title: 'Event Approvals', path: '/admin/event-approvals' }, { title: 'All Events', path: '/admin/all-events' }, { title: 'Change Requests', path: '/admin/change-requests' }] },
    { title: 'CRM Management', icon: <Icon name="Entities" className={iconClass} />, subMenus: crmSubMenus },
    {
      title: 'Food & Menu',
      icon: <Icon name="MenuManagementWebp" className={iconClass} />,
      subMenus: [
        { title: 'Menu Management', path: '/admin/menu-management' },
        { title: 'Food Orders', path: '/admin/food-orders' },
      ]
    },
    {
      title: 'Finance',
      icon: <Icon name="WalletWhite" className={iconClass} />,
      subMenus: [
        { title: 'Promo-Codes', path: '/admin/promo-codes' },
        { title: 'Bookings', path: '/admin/bookings' },
        { title: 'Transactions', path: '/admin/transactions' },
        { title: 'Commission Engine', path: '/admin/commission' },
      ]
    },
    {
      title: 'Admin Tools',
      icon: <Icon name="MasterData" className={iconClass} />,
      subMenus: [
        { title: 'Master Plan', path: '/admin/master-plan' },
        { title: 'Master Data', path: '/admin/master-data' },
        { title: 'Referrals', path: '/admin/referral-management' },
        { title: 'Networking', path: '/admin/networking' },
        { title: 'Background Jobs', path: '/admin/agenda-management' },
        { title: 'Performance Metrics', path: '/admin/performance' },
        { title: 'Help & Support', path: '/admin/support-tickets' },
      ]
    }
  ];

  const organisationMenus = [
    { title: 'Dashboard', icon: <Icon name="Dashboard" className={iconClass} />, path: '/org/dashboard', exact: true },
    { title: 'Profile', icon: <Icon name="ProfileWhite" className={iconClass} />, path: '/org/profile' },
    { title: 'My Organisation', icon: <Icon name="MyOrganization" className={iconClass} />, path: '/org/my-organisation' },
    { title: 'Employee Management', icon: <Icon name="EmployeeManagement" className={iconClass} />, path: '/org/employee' },
    { title: 'Subscription', icon: <Icon name="Subscription" className={iconClass} />, path: '/org/subscription' },
  ];

  const bookingMenus = [
    { title: 'Dashboard', icon: <Icon name="Dashboard" className={iconClassRounded} />, path: '/booking/dashboard', exact: true },
    { title: 'Profile', icon: <Icon name="ProfileWhite" className={iconClassRounded} />, path: '/booking/profile' },
    { title: 'My Booking', icon: <Icon name="MyBookings" className={iconClassRounded} />, path: '/booking/my-bookings' },
    { divider: true, label: 'Community' },
    { title: 'Networking Hub', icon: <Icon name="UsersWhite" className={iconClassRounded} />, path: '/booking/networking' },
    { title: 'My Events', icon: <Icon name="MyCreditsWhite" className={iconClassRounded} />, path: '/booking/my-events', activePaths: ['/booking/my-events', '/booking/events/detail', '/booking/events/create', '/booking/events/edit'] },
    { divider: true, label: 'Finance' },
    { title: 'My Credits', icon: <Icon name="MyCreditsWhite" className={iconClassRounded} />, path: '/booking/credits' },
    { title: 'Wallet', icon: <Icon name="WalletWhite" className={iconClassRounded} />, path: '/booking/wallet' },
    { title: 'My Subscription', icon: <Icon name="MySubscription" className={iconClassRounded} />, path: '/booking/subscription' },
    { title: 'My Orders', icon: <Icon name="FoodOrdersWebp" className={iconClassRounded} />, path: '/booking/food-orders' },
    { title: 'Gift Vouchers', icon: <Icon name="GiftWhite" className={iconClassRounded} />, path: '/booking/gift' },
    { divider: true, label: 'Support' },
    { title: 'Help & Support', icon: <Icon name="QuestionMark" className={iconClassRounded} />, path: '/booking/support' },
  ];

  // ─── Render ──────────────────────────────────────────────────────────────────

  const rawAvatar = 
    user?.profile_img || 
    user?.photoURL || 
    user?.photo_url || 
    user?.profile_image || 
    user?.entity?.images?.[0] || 
    user?.entity_id?.images?.[0];

  const userAvatar = useMemo(() => {
    if (!rawAvatar || typeof rawAvatar !== 'string') return null;
    if (rawAvatar.includes('placeholder')) return null;
    if (rawAvatar.startsWith('http')) return rawAvatar;
    
    const s3Url = getS3url();
    return s3Url ? `${s3Url}/${rawAvatar}` : rawAvatar;
  }, [rawAvatar]);

  return (
    <div
      className={`wl-tour-sidebar-shell z-20 text-white h-screen flex flex-col transition-all duration-300 ${
        collapsed ? 'w-16' : 'w-56 md:w-64'
      }`}
      style={{
        background: 'linear-gradient(180deg, #0d9488 0%, #0b7e74 100%)',
        boxShadow: '4px 0 24px rgba(0,0,0,0.12)',
      }}
    >
      {/* ── Header: logo + toggle ── */}
      <div className="flex items-center px-4 py-4 flex-shrink-0 relative group min-h-[64px]">
        {collapsed ? (
          <div className="w-full flex justify-center items-center">
            {/* Show Logo by default when collapsed */}
            <Link to="/">
              <img 
                src={WLLogo} 
                alt="WL" 
                className="w-10 h-10 rounded-lg shadow-sm transition-all duration-200 group-hover:opacity-0 group-hover:scale-75 cursor-pointer" 
              />
            </Link>
            {/* Show Toggle Button on hover when collapsed */}
            <button
              onClick={toggleSidebar}
              className="absolute inset-0 m-auto w-8 h-8 rounded-full bg-white/10 border border-white/20 flex items-center justify-center transition-all duration-200 opacity-0 scale-75 group-hover:opacity-100 group-hover:scale-100 hover:bg-white/20"
              aria-label="Expand sidebar"
            >
              <LiaChevronCircleRightSolid size={18} />
            </button>
          </div>
        ) : (
          <>
            <Link to="/" className="flex items-center gap-2.5 cursor-pointer">
              <img src={WLLogo} alt="WL" className="w-10 h-10 rounded-lg shadow-sm" />
              <span className="text-xl font-bold whitespace-nowrap tracking-tight">WorkLeisure</span>
            </Link>
            <button
              onClick={toggleSidebar}
              className="w-8 h-8 rounded-full bg-white/10 border border-white/20 flex items-center justify-center transition-colors hover:bg-white/20 flex-shrink-0 ml-auto"
              aria-label="Collapse sidebar"
            >
              <LiaChevronCircleLeftSolid size={18} />
            </button>
          </>
        )}
      </div>

      {/* ── User identity ── */}
      {!collapsed && user && (
        <div className="mx-3 mb-3 px-3 py-2.5 rounded-xl bg-white/10 border border-white/15 flex-shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-11 h-11 rounded-full bg-white flex items-center justify-center flex-shrink-0 shadow-sm overflow-hidden">
              {userAvatar ? (
                <img
                  src={userAvatar}
                  alt={user?.name || 'User Avatar'}
                  className="w-full h-full object-cover"
                />
              ) : (
                <Icon name="Profile" className="w-8 h-8" />
              )}
            </div>
            <div className="overflow-hidden min-w-0">
              <p className="text-sm font-semibold text-white truncate leading-tight">
                {user?.name || 'User'}
              </p>
              <span className="inline-block text-[9px] bg-white/20 rounded-full px-2 py-0.5 text-white/80 font-medium capitalize mt-0.5">
                {user?.role?.replace(/_/g, ' ')}
              </span>
            </div>
          </div>
        </div>
      )}
      {collapsed && user && (
        <div className="flex justify-center mb-3 flex-shrink-0">
          <div className="w-11 h-11 rounded-full bg-white flex items-center justify-center shadow-sm overflow-hidden">
            {userAvatar ? (
              <img
                src={userAvatar}
                alt={user?.name || 'User Avatar'}
                className="w-full h-full object-cover"
              />
            ) : (
              <Icon name="Profile" className="w-8 h-8" />
            )}
          </div>
        </div>
      )}

      {/* ── Book a Space CTA (professional only) ── */}
      {role === 'professional' && (
        <div className={`flex-shrink-0 mb-3 ${collapsed ? 'flex justify-center px-2' : 'px-3'}`}>
          <button
            onClick={() => navigate('/workspace')}
            className={`flex items-center justify-center gap-2 bg-white text-[#0d9488] font-semibold rounded-xl py-2 transition-all hover:bg-white/90 active:scale-95 shadow-md ${
              collapsed ? 'w-11 h-11 rounded-full' : 'w-full px-4'
            }`}
            title="Book a Space"
          >
            <Icon name="Search" className="w-5 h-5 flex-shrink-0" style={{ filter: 'brightness(0) saturate(100%) invert(37%) sepia(98%) saturate(388%) hue-rotate(140deg)' }} />
            {!collapsed && <span className="text-sm">Book a Space</span>}
          </button>
        </div>
      )}

      {/* ── Nav ── */}
      <nav className="flex-1 overflow-y-auto overflow-x-hidden pb-2" id="tour-sidebar">
        <ul className="space-y-0.5" id="tour-sidebar-list">
          {role === 'entity_manager' && renderMenu(entityManagerMenus)}
          {role === 'referral_partner' && renderMenu(referralPartnerMenus)}
          {role === 'admin' && renderMenu(adminMenus)}
          {role === 'organisation' && renderMenu(organisationMenus)}
          {role === 'professional' && renderMenu(bookingMenus)}
        </ul>
      </nav>

      {/* ── Logout ── */}
      <div className="flex-shrink-0 border-t border-white/15 py-2">
        <button
          onClick={() => setIsLogoutModalOpen(true)}
          title={collapsed ? 'Logout' : undefined}
          className={`${getCommonClass(collapsed)} ${hoverClass} w-full text-left ${
            collapsed ? 'justify-center' : 'gap-3'
          }`}
        >
          <span className="flex items-center justify-center w-8 h-8 flex-shrink-0">
            <Icon name="Logout" className="w-8 h-8" />
          </span>
          {!collapsed && <span className="text-sm font-medium">Logout</span>}
        </button>
      </div>


      <ConfirmationModal
        text="Are you sure you want to log out?"
        isOpen={isLogoutModalOpen}
        onClose={() => setIsLogoutModalOpen(false)}
        confirmText={isLoggingOut ? 'Logging out…' : 'Yes'}
        disableConfirm={isLoggingOut}
        onConfirm={handleConfirmLogout}
      />
    </div>
  );
};

export default Sidebar;
