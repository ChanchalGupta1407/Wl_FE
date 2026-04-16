export const TOUR_VERSIONS = { main: '5.0.0' };

// ─── Entity Manager — follows exact sidebar order ─────────────────────────
export const EM_PAGE_GROUPS = [
  {
    route: '/entity-manager',
    steps: [
      {
        title: '👋 Welcome to Your Entity Portal!',
        content:
          "You're logged in! This guided tour will walk you through every section — one tab at a time. Click Next Tab to explore each feature.",
      },
    ],
  },
  {
    route: '/entity-manager/all-bookings',
    steps: [
      {
        title: '📅 Bookings',
        content:
          'All your workspace reservations are here — upcoming, past, pending approvals, and check-ins. Manage everything from one place without switching views.',
      },
    ],
  },
  {
    route: '/entity-manager/entity-events',
    steps: [
      {
        title: '🎪 Events',
        content:
          'Host events directly from your workspace. Create, manage, and promote events to attract new visitors and build a community around your brand.',
      },
    ],
  },
  {
    route: '/entity-manager/table-management',
    steps: [
      {
        title: '🪑 Table Management',
        content:
          'Organise your physical seating layout here. Configure tables and track availability so your space runs smoothly during peak hours.',
      },
    ],
  },
  {
    route: '/entity-manager/menu',
    steps: [
      {
        title: '🍽️ Menu',
        content:
          'Add and update your food and beverage offerings here. Keep your menu current so guests always have the best selections to choose from.',
      },
    ],
  },
  {
    route: '/entity-manager/food-orders',
    steps: [
      {
        title: '🛒 Food Orders',
        content:
          'View and manage all food orders placed by your guests. Track order status and ensure timely delivery for a smooth dining experience.',
      },
    ],
  },
  {
    route: '/entity-manager/amenity',
    steps: [
      {
        title: '✨ Amenities',
        content:
          'List what makes your space special — WiFi, parking, projectors, catering. Professionals choose venues based on these details, so keep them accurate.',
      },
    ],
  },
  {
    route: '/entity-manager/space',
    steps: [
      {
        title: '🏢 Space Types',
        content:
          'Define your available workspace types — meeting rooms, co-working areas, private cabins, and more. Accurate listings attract the right bookings.',
      },
    ],
  },
  {
    route: '/entity-manager/audit',
    steps: [
      {
        title: '🔍 Audit Logs',
        content:
          'Track every action taken on your portal. Audit logs give you full visibility into what changed, when, and by whom — essential for accountability.',
      },
    ],
  },
  {
    route: '/entity-manager/subscriptions',
    steps: [
      {
        title: '🔄 Subscriptions',
        content:
          'Manage your WorkLeisure subscription plan here. Upgrade, renew, or review your plan benefits to ensure your workspace stays live and bookable.',
      },
    ],
  },
  {
    route: '/entity-manager/wallet',
    steps: [
      {
        title: '💳 Wallet',
        content:
          'View your total earnings, track incoming payments, and manage payout requests. Your real-time financial overview on WorkLeisure.',
      },
    ],
  },
  {
    route: '/entity-manager/feedbacks',
    steps: [
      {
        title: '⭐ Feedback',
        content:
          'See what your guests are saying. Read reviews, understand ratings, and use this insight to continuously improve your workspace experience.',
      },
    ],
  },
  {
    route: '/entity-manager/support',
    steps: [
      {
        title: '🎧 Support',
        content:
          'Need help? Raise a support ticket and our team will assist you promptly. You can track all your tickets and read past responses anytime.',
      },
    ],
  },
  {
    route: '/entity-manager',
    steps: [
      {
        title: "🎉 You're All Set!",
        content:
          "You've seen every section of your Entity Portal. Everything is one click away from the sidebar. Good luck and happy hosting!",
      },
    ],
  },
];

// ─── Professional — follows exact sidebar order ───────────────────────────
export const PROFESSIONAL_PAGE_GROUPS = [
  {
    route: '/booking/dashboard',
    steps: [
      {
        title: '👋 Welcome to WorkLeisure!',
        content:
          "You're all set! This tour will take you through every section of your portal so you can make the most of your membership. Click Next Tab to begin.",
      },
    ],
  },
  {
    route: '/booking/networking',
    steps: [
      {
        title: '🤝 Networking',
        content:
          'Connect with other WorkLeisure professionals. Discover and network with people working at co-located spaces — grow your professional circle.',
      },
    ],
  },
  {
    route: '/booking/my-bookings',
    steps: [
      {
        title: '📅 My Bookings',
        content:
          'All your workspace reservations are here — upcoming, completed, and cancelled. View booking details, check-in info, and download receipts anytime.',
      },
    ],
  },
  {
    route: '/booking/my-events',
    steps: [
      {
        title: '🎪 My Events',
        content:
          'Discover and manage your event registrations. Join networking sessions, workshops, and social events at WorkLeisure partner venues near you.',
      },
    ],
  },
  {
    route: '/booking/credits',
    steps: [
      {
        title: '💳 Credits & Wallet',
        content:
          'Your WorkLeisure credits live here. Track your balance, view transaction history, and top up when needed. Credits are your key to booking any partner workspace.',
      },
    ],
  },
  {
    route: '/booking/gift',
    steps: [
      {
        title: '🎁 Gift Cards',
        content:
          'Send or redeem WorkLeisure gift cards here. A great way to share the workspace experience with colleagues, friends, or family.',
      },
    ],
  },
  {
    route: '/booking/subscription',
    steps: [
      {
        title: '🔄 Subscription',
        content:
          'View and manage your WorkLeisure membership plan. Upgrade to access more spaces, higher credit limits, and exclusive member perks.',
      },
    ],
  },
  {
    route: '/booking/support',
    steps: [
      {
        title: '🎧 Support',
        content:
          'Facing an issue? Raise a support ticket and our team will get back to you quickly. Track all your tickets and view previous responses here.',
      },
    ],
  },
  {
    route: '/booking/dashboard',
    steps: [
      {
        title: "🎉 You're Ready to Go!",
        content:
          "You've seen everything WorkLeisure has to offer. Start by finding a workspace that fits your day. Click the help button anytime to revisit this tour!",
      },
    ],
  },
];

export const tourSteps = {
  entity_manager: { pageGroups: EM_PAGE_GROUPS },
  entity: { pageGroups: EM_PAGE_GROUPS },
  professional: { pageGroups: PROFESSIONAL_PAGE_GROUPS },
};
