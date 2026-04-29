import React, { useState, useEffect } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import Icon from './Icon/Icon';

/**
 * MobileNav - Bottom navigation bar for mobile devices.
 * Visible only on screens < lg (1024px).
 * Renders different menu items based on user role.
 * Shows top 4 items + More button if there are more than 5 items.
 */
const MobileNav = () => {
  const location = useLocation();
  const user = useSelector((store) => store.auth.user);
  const [showMoreMenu, setShowMoreMenu] = useState(false);

  // Close more menu on route change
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

  const isPathActive = (path) => location.pathname === path || location.pathname.startsWith(path + '/');
  const isMenuItemActive = (item) =>
    item.activePaths?.some((path) => isPathActive(path)) || isPathActive(item.path);

  const getMenuItems = () => {
    switch (role) {
      case 'professional':
        return [
          {
            title: 'Home',
            icon: <Icon name="Dashboard" className="w-6 h-6" />,
            path: '/booking/dashboard',
          },
          {
            title: 'Profile',
            icon: <Icon name="ProfileWhite" className="w-6 h-6" />,
            path: '/booking/profile',
          },
          {
            title: 'My Booking',
            icon: <Icon name="MyBookings" className="w-6 h-6" />,
            path: '/booking/my-bookings',
          },
          {
            title: 'Networking Hub',
            icon: <Icon name="UsersWhite" className="w-6 h-6" />,
            path: '/booking/networking',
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
            title: 'My Credits',
            icon: <Icon name="MyCreditsWhite" className="w-6 h-6" />,
            path: '/booking/credits',
          },
          {
            title: 'My Subscription',
            icon: <Icon name="MySubscription" className="w-6 h-6" />,
            path: '/booking/subscription',
          },
          {
            title: 'My Orders',
            icon: <Icon name="FoodOrdersWebp" className="w-6 h-6" />,
            path: '/booking/food-orders',
          },
          {
            title: 'Gift Vouchers',
            icon: <Icon name="GiftWhite" className="w-6 h-6" />,
            path: '/booking/gift',
          },
          {
            title: 'Help & Support',
            icon: <Icon name="QuestionMark" className="w-6 h-6" />,
            path: '/booking/support',
          },
        ];
      case 'entity_manager':
        return [
          {
            title: 'Dashboard',
            icon: <Icon name="Dashboard" className="w-6 h-6" />,
            path: '/entity-manager',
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
            title: 'Bookings',
            icon: <Icon name="Bookings" className="w-6 h-6" />,
            path: '/entity-manager/all-bookings',
          },
          {
            title: 'Profile',
            icon: <Icon name="ProfileWhite" className="w-6 h-6" />,
            path: '/entity-manager/profile',
          },
          {
            title: 'Wallet',
            icon: <Icon name="WalletWhite_2" className="w-6 h-6" />,
            path: '/entity-manager/wallet',
          },
          {
            title: 'Tables',
            icon: <Icon name="Tables" className="w-6 h-6" />,
            path: '/entity-manager/table-management',
          },
          {
            title: 'Menu',
            icon: <Icon name="MenuManagementWebp" className="w-6 h-6" />,
            path: '/entity-manager/menu',
          },
          {
            title: 'Food Orders',
            icon: <Icon name="FoodOrdersWebp" className="w-6 h-6" />,
            path: '/entity-manager/food-orders',
          },
          {
            title: 'Amenities',
            icon: <Icon name="Amenities" className="w-6 h-6" />,
            path: '/entity-manager/amenity',
          },
          {
            title: 'Space Type',
            icon: <Icon name="SpaceType" className="w-6 h-6" />,
            path: '/entity-manager/space',
          },
          {
            title: 'Audit',
            icon: <Icon name="Audit" className="w-6 h-6" />,
            path: '/entity-manager/audit',
          },
          {
            title: 'My Subscription',
            icon: <Icon name="Subscription" className="w-6 h-6" />,
            path: '/entity-manager/subscriptions',
          },
          {
            title: 'Feedbacks',
            icon: <Icon name="Feedback" className="w-6 h-6" />,
            path: '/entity-manager/feedbacks',
          },
          {
            title: 'Help & Support',
            icon: <Icon name="QuestionMark" className="w-6 h-6" />,
            path: '/entity-manager/support',
          },
        ];
      case 'organisation':
        return [
          {
            title: 'Dashboard',
            icon: <Icon name="Dashboard" className="w-6 h-6" />,
            path: '/org/dashboard',
          },
          {
            title: 'Employees',
            icon: <Icon name="EmployeeManagement" className="w-6 h-6" />,
            path: '/org/employee',
          },
          {
            title: 'Profile',
            icon: <Icon name="ProfileWhite" className="w-6 h-6" />,
            path: '/org/profile',
          },
          {
            title: 'My Organisation',
            icon: <Icon name="MyOrganization" className="w-6 h-6" />,
            path: '/org/my-organisation',
          },
          {
            title: 'Subscription',
            icon: <Icon name="Subscription" className="w-6 h-6" />,
            path: '/org/subscription',
          },
        ];
      case 'admin':
        return [
          {
            title: 'Dashboard',
            icon: <Icon name="Dashboard" className="w-6 h-6" />,
            path: '/admin/dashboard',
          },
          {
            title: 'Event Management',
            icon: <Icon name="UsersWhite" className="w-10 h-10 " />,
            path: '/admin/event-approvals',
            activePaths: [
              '/admin/event-approvals',
              '/admin/all-events',
              '/admin/change-requests',
              '/admin/events',
            ],
          },
          {
            title: 'Entities',
            icon: <Icon name="Entities" className="w-6 h-6" />,
            path: '/admin/entities',
          },
          {
            title: 'Users',
            icon: <Icon name="UsersWhite" className="w-6 h-6" />,
            path: '/admin/users-management',
          },
          {
            title: 'Bookings',
            icon: <Icon name="Bookings" className="w-6 h-6" />,
            path: '/admin/bookings',
          },
          {
            title: 'Organisations',
            icon: <Icon name="Organization" className="w-6 h-6" />,
            path: '/admin/organisations',
          },
          {
            title: 'Master Data',
            icon: <Icon name="MasterData" className="w-6 h-6" />,
            path: '/admin/master-data',
          },
          {
            title: 'Referrals',
            icon: <Icon name="Referrals" className="w-6 h-6" />,
            path: '/admin/referral-management',
          },
          { title: 'Plans', icon: <Icon name="Plans" className="w-6 h-6" />, path: '/admin/plans' },
          {
            title: 'Promo-Codes',
            icon: <Icon name="Bookings" className="w-6 h-6" />,
            path: '/admin/promo-codes',
          },
          {
            title: 'Subscriptions',
            icon: <Icon name="Subscription" className="w-6 h-6" />,
            path: '/admin/subscriptions',
          },
          {
            title: 'Cashout Requests',
            icon: <Icon name="WalletWhite_2" className="w-6 h-6" />,
            path: '/admin/cashout-requests',
          },
          {
            title: 'Help & Support',
            icon: <Icon name="QuestionMark" className="w-6 h-6" />,
            path: '/admin/support-tickets',
          },
        ];
      case 'referral_partner':
        return [
          {
            title: 'Dashboard',
            icon: <Icon name="Dashboard" className="w-6 h-6" />,
            path: '/referral-partner/dashboard',
          },
          {
            title: 'My Referrals',
            icon: <Icon name="ReferralsWhite" className="w-6 h-6" />,
            path: '/referral-partner/referrals',
          },
          {
            title: 'Wallet',
            icon: <Icon name="WalletWhite_2" className="w-6 h-6" />,
            path: '/referral-partner/wallet',
          },
        ];
      default:
        return [];
    }
  };

  const allMenuItems = getMenuItems();

  if (allMenuItems.length === 0) return null;

  // Logic to determine what to show
  // If items <= 5, show all.
  // If items > 5, show first 4 and a "More" button.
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

    if (shouldPromoteTourItem) {
      setShowMoreMenu(false);
    }
  }, [shouldPromoteTourItem, shouldShowMore]);

  return (
    <>
      {/* More Menu Drawer/Overlay */}
      {showMoreMenu && (
        <div className="fixed inset-0 z-[60] lg:hidden">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() => setShowMoreMenu(false)}
          />

          {/* Menu Content - Teal background matching sidebar */}
          <div className="absolute bottom-[70px] right-4 left-4 bg-[#0d9488] rounded-xl shadow-xl overflow-hidden animate-slide-up max-h-[70vh] overflow-y-auto">
            <div className="flex justify-between items-center p-4 border-b border-white/20">
              <h3 className="font-semibold text-white">More Options</h3>
              <button
                onClick={() => setShowMoreMenu(false)}
                className="p-1 rounded-full hover:bg-white/20 transition-colors"
              >
                <Icon name="CrossGrey" className="w-5 h-5" />
              </button>
            </div>
            <div className="grid grid-cols-3 gap-4 p-4">
              {hiddenItems.map((item, index) => (
                <NavLink
                  key={index}
                  to={item.path}
                  onClick={() => setShowMoreMenu(false)}
                  className={() =>
                    `flex flex-col items-center justify-center p-3 rounded-lg transition-colors ${
                      isMenuItemActive(item)
                        ? 'bg-white/20 text-white'
                        : 'hover:bg-white/10 text-white/80'
                    }`
                  }
                >
                  <div
                    className={`w-12 h-12 flex items-center justify-center rounded-full mb-2 ${
                      isMenuItemActive(item) ? 'bg-white/30' : 'bg-white/10'
                    }`}
                  >
                    {React.cloneElement(item.icon, { className: 'w-6 h-6' })}
                  </div>
                  <span className="text-xs text-center font-medium line-clamp-2">{item.title}</span>
                </NavLink>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Bottom Navigation Bar - Teal background matching sidebar */}
      <nav className="fixed bottom-0 left-0 right-0 bg-[#0d9488] py-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] z-50 lg:hidden shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.1)]">
        <ul className="flex justify-around items-center px-2">
          {visibleItems.map((item, index) => (
            <li key={index} className="flex-1">
              <NavLink
                to={item.path}
                end={item.path.endsWith('dashboard') || item.path === '/entity-manager'}
                className={() =>
                  `flex flex-col items-center justify-center py-1 min-h-[44px] w-full transition-colors ${
                    isMenuItemActive(item) ? 'text-white' : 'text-white/70 hover:text-white'
                  }`
                }
              >
                <span className="flex items-center justify-center w-6 h-6 mb-1">
                  {React.cloneElement(item.icon, { className: 'w-6 h-6' })}
                </span>
                <span className="text-[10px] font-medium leading-tight text-center px-1 truncate w-full">
                  {item.title}
                </span>
              </NavLink>
            </li>
          ))}

          {shouldShowMore && (
            <li className="flex-1">
              <button
                onClick={() => setShowMoreMenu(!showMoreMenu)}
                className={`flex flex-col items-center justify-center py-1 min-h-[44px] w-full transition-colors ${
                  showMoreMenu ? 'text-white' : 'text-white/70 hover:text-white'
                }`}
              >
                <span className="flex items-center justify-center w-6 h-6 mb-1">
                  <Icon name="MoreOptions" className="w-6 h-6" />
                </span>
                <span className="text-[10px] font-medium leading-tight text-center px-1 truncate w-full">
                  More
                </span>
              </button>
            </li>
          )}
        </ul>
      </nav>
    </>
  );
};

export default MobileNav;
