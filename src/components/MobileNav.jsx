import React, { useState, useEffect } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import Icon from './Icon/Icon';
import useHandleLogout from '../hooks/useHandleLogout';
import ConfirmationModal from './ConfirmationModal';

/**
 * MobileNav - Bottom navigation bar for mobile devices.
 * Visible only on screens < lg (1024px).
 * Renders different menu items based on user role.
 * Shows top 4 items + More button if there are more than 5 items.
 */
const MobileNav = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const user = useSelector((store) => store.auth.user);
  const handleLogout = useHandleLogout();
  const [showMoreMenu, setShowMoreMenu] = useState(false);
  const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  useEffect(() => {
    setShowMoreMenu(false);
  }, [location.pathname]);

  const role =
    user?.role?.toLowerCase() ||
    (location.pathname.startsWith('/org')
      ? 'organisation'
      : location.pathname.startsWith('/booking')
        ? 'professional'
        : location.pathname.startsWith('/entity-manager')
          ? 'entity_manager'
          : location.pathname.startsWith('/admin')
            ? 'admin'
            : location.pathname.startsWith('/referral-partner')
              ? 'referral_partner'
              : null);

  if (!role) return null;

  const isPathActive = (path) =>
    location.pathname === path || location.pathname.startsWith(path + '/');
  const isMenuItemActive = (item) =>
    item.activePaths?.some((path) => isPathActive(path)) || isPathActive(item.path);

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

  const getMenuItems = () => {
    const iconClass = 'w-6 h-6';
    switch (role) {
      case 'professional':
        return [
          { title: 'Home', icon: <Icon name="Dashboard" className={iconClass} />, path: '/booking/dashboard' },
          { title: 'My Booking', icon: <Icon name="MyBookings" className={iconClass} />, path: '/booking/my-bookings' },
          { title: 'Networking', icon: <Icon name="UsersWhite" className={iconClass} />, path: '/booking/networking' },
          { title: 'Profile', icon: <Icon name="ProfileWhite" className={iconClass} />, path: '/booking/profile' },
          // overflow → More
          { title: 'My Events', icon: <Icon name="MyCreditsWhite" className={iconClass} />, path: '/booking/my-events', activePaths: ['/booking/my-events', '/booking/events/detail', '/booking/events/create', '/booking/events/edit'] },
          { title: 'My Credits', icon: <Icon name="MyCreditsWhite" className={iconClass} />, path: '/booking/credits' },
          { title: 'My Subscription', icon: <Icon name="MySubscription" className={iconClass} />, path: '/booking/subscription' },
          { title: 'My Orders', icon: <Icon name="FoodOrdersWebp" className={iconClass} />, path: '/booking/food-orders' },
          { title: 'Gift Vouchers', icon: <Icon name="GiftWhite" className={iconClass} />, path: '/booking/gift' },
          { title: 'Help & Support', icon: <Icon name="QuestionMark" className={iconClass} />, path: '/booking/support' },
        ];
      case 'entity_manager':
        return [
          { title: 'Dashboard', icon: <Icon name="Dashboard" className={iconClass} />, path: '/entity-manager' },
          { title: 'My Events', icon: <Icon name="MyCreditsWhite" className={iconClass} />, path: '/entity-manager/entity-events', activePaths: ['/entity-manager/entity-events', '/entity-manager/events/detail', '/entity-manager/events/create', '/entity-manager/events/edit'] },
          { title: 'Bookings', icon: <Icon name="Bookings" className={iconClass} />, path: '/entity-manager/all-bookings' },
          { title: 'Profile', icon: <Icon name="ProfileWhite" className={iconClass} />, path: '/entity-manager/profile' },
          { title: 'Wallet', icon: <Icon name="WalletWhite_2" className={iconClass} />, path: '/entity-manager/wallet' },
          { title: 'Tables', icon: <Icon name="Tables" className={iconClass} />, path: '/entity-manager/table-management' },
          { title: 'Menu', icon: <Icon name="MenuManagementWebp" className={iconClass} />, path: '/entity-manager/menu' },
          { title: 'Food Orders', icon: <Icon name="FoodOrdersWebp" className={iconClass} />, path: '/entity-manager/food-orders' },
          { title: 'Amenities', icon: <Icon name="Amenities" className={iconClass} />, path: '/entity-manager/amenity' },
          { title: 'Space Type', icon: <Icon name="SpaceType" className={iconClass} />, path: '/entity-manager/space' },
          { title: 'Audit', icon: <Icon name="Audit" className={iconClass} />, path: '/entity-manager/audit' },
          { title: 'My Subscription', icon: <Icon name="Subscription" className={iconClass} />, path: '/entity-manager/subscriptions' },
          { title: 'Feedbacks', icon: <Icon name="Feedback" className={iconClass} />, path: '/entity-manager/feedbacks' },
          { title: 'Help & Support', icon: <Icon name="QuestionMark" className={iconClass} />, path: '/entity-manager/support' },
        ];
      case 'organisation':
        return [
          { title: 'Dashboard', icon: <Icon name="Dashboard" className={iconClass} />, path: '/org/dashboard' },
          { title: 'Employees', icon: <Icon name="EmployeeManagement" className={iconClass} />, path: '/org/employee' },
          { title: 'Profile', icon: <Icon name="ProfileWhite" className={iconClass} />, path: '/org/profile' },
          { title: 'My Organisation', icon: <Icon name="MyOrganization" className={iconClass} />, path: '/org/my-organisation' },
          { title: 'Subscription', icon: <Icon name="Subscription" className={iconClass} />, path: '/org/subscription' },
        ];
      case 'admin':
        const hasMarketingPermission = user?.permissions?.includes('marketing') ?? true;
        const baseAdminItems = [
          { title: 'Dashboard', icon: <Icon name="Dashboard" className={iconClass} />, path: '/admin/dashboard' },
          { title: 'Event Mgmt', icon: <Icon name="UsersWhite" className={iconClass} />, path: '/admin/event-approvals', activePaths: ['/admin/event-approvals', '/admin/all-events', '/admin/change-requests', '/admin/events'] },
          { title: 'Entities', icon: <Icon name="Entities" className={iconClass} />, path: '/admin/entities' },
          { title: 'Users', icon: <Icon name="UsersWhite" className={iconClass} />, path: '/admin/users-management' },
          { title: 'Bookings', icon: <Icon name="Bookings" className={iconClass} />, path: '/admin/bookings' },
          { title: 'Organisations', icon: <Icon name="Organization" className={iconClass} />, path: '/admin/organisations' },
          { title: 'Master Data', icon: <Icon name="MasterData" className={iconClass} />, path: '/admin/master-data' },
          { title: 'Referrals', icon: <Icon name="Referrals" className={iconClass} />, path: '/admin/referral-management' },
          { title: 'Lead Mgmt', icon: <Icon name="Entities" className={iconClass} />, path: '/admin/leads' },
        ];
        
        if (hasMarketingPermission) {
          baseAdminItems.push({ title: 'Email Campaigns', icon: <Icon name="Entities" className={iconClass} />, path: '/admin/email-campaigns' });
        }
        
        return [
          ...baseAdminItems,
          { title: 'Plans', icon: <Icon name="Plans" className={iconClass} />, path: '/admin/plans' },
          { title: 'Promo-Codes', icon: <Icon name="Bookings" className={iconClass} />, path: '/admin/promo-codes' },
          { title: 'Subscriptions', icon: <Icon name="Subscription" className={iconClass} />, path: '/admin/subscriptions' },
          { title: 'Cashout', icon: <Icon name="WalletWhite_2" className={iconClass} />, path: '/admin/cashout-requests' },
          { title: 'Help & Support', icon: <Icon name="QuestionMark" className={iconClass} />, path: '/admin/support-tickets' },
        ];
      case 'referral_partner':
        return [
          { title: 'Dashboard', icon: <Icon name="Dashboard" className={iconClass} />, path: '/referral-partner/dashboard' },
          { title: 'My Referrals', icon: <Icon name="ReferralsWhite" className={iconClass} />, path: '/referral-partner/referrals' },
          { title: 'Wallet', icon: <Icon name="WalletWhite_2" className={iconClass} />, path: '/referral-partner/wallet' },
        ];
      default:
        return [];
    }
  };

  const allMenuItems = getMenuItems();
  if (allMenuItems.length === 0) return null;

  const MAX_VISIBLE_ITEMS = 5;
  const shouldShowMore = allMenuItems.length > MAX_VISIBLE_ITEMS;
  const baseVisibleItems = shouldShowMore ? allMenuItems.slice(0, 4) : allMenuItems;
  const baseHiddenItems = shouldShowMore ? allMenuItems.slice(4) : [];
  const isTourActive =
    typeof document !== 'undefined' && document.body.classList.contains('wl-tour-active');
  const activeHiddenItem = baseHiddenItems.find((item) => isMenuItemActive(item));
  const shouldPromoteTourItem = Boolean(isTourActive && activeHiddenItem);
  const visibleItems = shouldPromoteTourItem
    ? [...baseVisibleItems.slice(0, 3), activeHiddenItem]
    : baseVisibleItems;
  const hiddenItems = shouldPromoteTourItem
    ? baseHiddenItems.filter((item) => item.path !== activeHiddenItem.path)
    : baseHiddenItems;

  useEffect(() => {
    if (!shouldShowMore) {
      setShowMoreMenu(false);
      return;
    }
    if (shouldPromoteTourItem) setShowMoreMenu(false);
  }, [shouldPromoteTourItem, shouldShowMore]);

  // Render a single nav item
  const renderNavItem = (item, index) => {
    const active = isMenuItemActive(item);
    return (
      <li key={index} className="flex-1">
        <NavLink
          to={item.path}
          end={item.path.endsWith('dashboard') || item.path === '/entity-manager'}
          className={() =>
            `flex flex-col items-center justify-center py-1.5 min-h-[52px] w-full transition-all active:scale-95 ${
              active ? 'text-white' : 'text-white/55 hover:text-white/80'
            }`
          }
        >
          {/* Active pill behind icon */}
          <span
            className={`flex items-center justify-center w-9 h-7 rounded-lg mb-0.5 transition-all ${
              active ? 'bg-white/20' : ''
            }`}
          >
            {React.cloneElement(item.icon, { className: item.icon.props.className || 'w-6 h-6' })}
          </span>
          <span className="text-[9px] font-medium leading-tight text-center px-0.5 truncate w-full">
            {item.title}
          </span>
        </NavLink>
      </li>
    );
  };

  return (
    <>
      {/* More Menu Drawer */}
      {showMoreMenu && (
        <div className="fixed inset-0 z-[60] lg:hidden">
          {/* Backdrop */}
          <div 
            className="absolute inset-0 bg-black/50 backdrop-blur-sm cursor-pointer"
            onClick={() => setShowMoreMenu(false)}
          />
          {/* Sheet */}
          <div
            className="absolute bottom-0 right-0 left-0 rounded-t-2xl shadow-2xl overflow-hidden animate-slide-up"
            style={{ background: 'linear-gradient(180deg, #0d9488 0%, #0b7e74 100%)' }}
          >
            {/* Drag handle */}
            <div className="flex justify-center pt-3 pb-1">
              <div className="w-10 h-1 rounded-full bg-white/30" />
            </div>

            {/* Header */}
            <div className="flex justify-between items-center px-5 py-3 border-b border-white/15">
              <h3 className="font-semibold text-white text-sm">More</h3>
              <button
                onClick={() => setShowMoreMenu(false)}
                className="p-1.5 rounded-full hover:bg-white/20 transition-colors"
                aria-label="Close"
              >
                <Icon name="CrossGrey" className="w-6 h-6" />
              </button>
            </div>

            {/* Grid items */}
            <div className="grid grid-cols-3 gap-3 p-4 max-h-[55vh] overflow-y-auto">
              {hiddenItems.map((item, index) => (
                <NavLink
                  key={index}
                  to={item.path}
                  onClick={() => setShowMoreMenu(false)}
                  className={() =>
                    `flex flex-col items-center justify-center p-3 rounded-xl transition-all active:scale-95 ${
                      isMenuItemActive(item)
                        ? 'bg-white/25 text-white'
                        : 'hover:bg-white/10 text-white/75'
                    }`
                  }
                >
                  <div
                    className={`w-11 h-11 flex items-center justify-center rounded-xl mb-2 ${
                      isMenuItemActive(item) ? 'bg-white/25' : 'bg-white/10'
                    }`}
                  >
                    {React.cloneElement(item.icon, { className: item.icon.props.className || 'w-6 h-6' })}
                  </div>
                  <span className="text-[10px] text-center font-medium line-clamp-2 leading-tight">
                    {item.title}
                  </span>
                </NavLink>
              ))}
            </div>

            {/* Logout in drawer */}
            <div className="border-t border-white/15 mx-4 mb-4">
              <button
                onClick={() => {
                  setShowMoreMenu(false);
                  setIsLogoutModalOpen(true);
                }}
                className="flex items-center gap-3 w-full px-3 py-3 mt-3 rounded-xl hover:bg-white/10 text-white/75 hover:text-white transition-all active:scale-95"
              >
                <div className="w-11 h-11 flex items-center justify-center rounded-xl bg-white/10">
                  <Icon name="Logout" className="w-6 h-6" />
                </div>
                <span className="text-sm font-medium">Logout</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Bottom Navigation Bar ── */}
      <nav
        className="fixed bottom-0 left-0 right-0 py-1 pb-[max(0.25rem,env(safe-area-inset-bottom))] z-50 lg:hidden"
        style={{
          background: 'linear-gradient(180deg, #0d9488 0%, #0b7e74 100%)',
          boxShadow: '0 -2px 20px rgba(0,0,0,0.15)',
        }}
      >
        <ul className="flex justify-around items-stretch px-1">
          {/* Regular nav items */}
          {visibleItems.map((item, index) => {
            // For professional: inject Book a Space as center slot (after index 1)
            const elements = [];
            if (role === 'professional' && index === 1) {
              elements.push(renderNavItem(item, `nav-${index}`));
              elements.push(
                <li key="book-cta" className="flex-1 flex items-center justify-center">
                  <button
                    onClick={() => navigate('/workspace')}
                    className="flex flex-col items-center justify-center active:scale-95 transition-all"
                    title="Book a Space"
                  >
                    <div className="w-12 h-12 rounded-full bg-white flex items-center justify-center shadow-lg -mt-5 border-2 border-white/30">
                      <Icon
                        name="Search"
                        className="w-6 h-6"
                        style={{
                          filter:
                            'brightness(0) saturate(100%) invert(37%) sepia(98%) saturate(388%) hue-rotate(140deg)',
                        }}
                      />
                    </div>
                    <span className="text-[9px] font-semibold text-white mt-0.5">Book</span>
                  </button>
                </li>,
              );
              return elements;
            }
            return renderNavItem(item, `nav-${index}`);
          })}

          {/* More button */}
          {shouldShowMore && (
            <li className="flex-1">
              <button
                onClick={() => setShowMoreMenu(!showMoreMenu)}
                className={`flex flex-col items-center justify-center py-1.5 min-h-[52px] w-full transition-all active:scale-95 ${
                  showMoreMenu ? 'text-white' : 'text-white/55 hover:text-white/80'
                }`}
              >
                <span
                  className={`flex items-center justify-center w-9 h-7 rounded-lg mb-0.5 ${
                    showMoreMenu ? 'bg-white/20' : ''
                  }`}
                >
                  <Icon name="MoreOptions" className="w-6 h-6" />
                </span>
                <span className="text-[9px] font-medium">More</span>
              </button>
            </li>
          )}
        </ul>
      </nav>

      <ConfirmationModal
        text="Are you sure you want to log out?"
        isOpen={isLogoutModalOpen}
        onClose={() => setIsLogoutModalOpen(false)}
        confirmText={isLoggingOut ? 'Logging out…' : 'Yes'}
        disableConfirm={isLoggingOut}
        onConfirm={handleConfirmLogout}
      />
    </>
  );
};

export default MobileNav;
