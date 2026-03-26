export const EVENT_REVIEW_STORAGE_KEY = 'workleisure_event_reviews';

export const EVENT_CATEGORY_OPTIONS = [
  'All Categories',
  'Networking',
  'Board Games',
  'Founder Talk',
  'Founder Meetup',
  'Workshop',
  'Game Night',
  'Community',
];

export const EVENT_FORM_CATEGORY_OPTIONS = EVENT_CATEGORY_OPTIONS.filter(
  (item) => item !== 'All Categories',
);

export const EVENT_CITY_OPTIONS = [
  'All Cities',
  'Jaipur',
  'Delhi',
  'Gurugram',
  'Noida',
  'Bengaluru',
  'Mumbai',
];

export const EVENT_TIME_OPTIONS = ['Any Time', 'Morning', 'Afternoon', 'Evening'];

export const EVENT_PAYMENT_METHODS = [
  {
    value: 'upi',
    label: 'UPI',
    note: 'Instant confirmation in demo mode.',
  },
  {
    value: 'card',
    label: 'Credit or Debit Card',
    note: 'Dummy gateway with card summary only.',
  },
  {
    value: 'netbanking',
    label: 'Net Banking',
    note: 'Simulated bank redirect and success state.',
  },
  {
    value: 'pay-at-venue',
    label: 'Pay At Venue',
    note: 'Seat is held with a pending payment tag.',
  },
];

export const EVENT_DEFAULT_IMAGE =
  'https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=1200&q=80';

const isoDate = (offsetDays) => {
  const date = new Date();
  date.setDate(date.getDate() + offsetDays);
  return date.toISOString().split('T')[0];
};

export const HOSTED_SEED_EVENTS = [
  {
    _id: 'hosted-1',
    title: 'Founder Mixer Jaipur',
    tagline: 'High-intent introductions for builders, operators, and early-stage founders.',
    description:
      'A hosted evening for founders, startup operators, and creators to meet over curated conversation rounds, coffee, and short founder intros.',
    image:
      'https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=1200&q=80',
    category: ['Networking', 'Founder Meetup'],
    date: isoDate(3),
    startTime: '18:30',
    endTime: '21:00',
    capacity: 36,
    remainingSeats: 14,
    pricingType: 'Free',
    price: 0,
    status: 'Approved',
    rules:
      'Arrive on time, be respectful to all participants, and follow the venue team instructions.',
    venueId: 'ws-1',
    venueName: 'WorkLeisure Hub Jaipur',
    venueAddress: 'Malviya Nagar, Jaipur, Rajasthan 302017',
    hostId: 'host-1',
    hostName: 'Rahul Sharma',
    location: {
      search: 'Malviya Nagar',
      fullAddress: 'WorkLeisure Hub Jaipur, Malviya Nagar, Jaipur, Rajasthan 302017',
      city: 'Jaipur',
      state: 'Rajasthan',
      postalCode: '302017',
    },
    questionnaire: 'What are you building right now and who would you like to meet?',
    attendees: [],
  },
  {
    _id: 'hosted-2',
    title: 'Board Game Social Night',
    tagline: 'Casual play, shared tables, and easy conversations with new people.',
    description:
      'A community-led game night built for relaxed social energy. Expect guided tables, icebreakers, and a host-curated mix of short and strategic games.',
    image:
      'https://images.unsplash.com/photo-1517457373958-b7bdd4587205?auto=format&fit=crop&w=1200&q=80',
    category: ['Board Games', 'Game Night'],
    date: isoDate(6),
    startTime: '17:30',
    endTime: '20:30',
    capacity: 24,
    remainingSeats: 7,
    pricingType: 'Paid',
    price: 399,
    status: 'Approved',
    rules: 'Please arrive before the first round starts. Outside food is not allowed.',
    venueId: 'ws-1',
    venueName: 'WorkLeisure Hub Jaipur',
    venueAddress: 'Malviya Nagar, Jaipur, Rajasthan 302017',
    hostId: 'host-2',
    hostName: 'Neha Verma',
    location: {
      search: 'Malviya Nagar',
      fullAddress: 'WorkLeisure Hub Jaipur, Malviya Nagar, Jaipur, Rajasthan 302017',
      city: 'Jaipur',
      state: 'Rajasthan',
      postalCode: '302017',
    },
    groupingOffers: [
      { id: 'offer-1', people: 2, price: 349 },
      { id: 'offer-2', people: 4, price: 299 },
    ],
    coupons: [
      {
        id: 'coupon-1',
        code: 'PLAY100',
        discountType: 'Flat',
        discountValue: 100,
        maxTotalUses: 25,
        maxUsesPerUser: 1,
        expiryDate: isoDate(5),
        isActive: true,
      },
    ],
    questionnaire: 'Are you new to board games or do you already have favorites?',
    attendees: [
      {
        userId: 'seed-user',
        userName: 'Seed User',
        bookedSeats: 2,
        totalAmount: 598,
        paymentMethod: 'upi',
        joinedStatus: 'Confirmed',
        paymentStatus: 'Paid',
        registeredAt: new Date().toISOString(),
      },
    ],
  },
  {
    _id: 'hosted-3',
    title: 'Women Founder Fireside',
    tagline: 'A small-format conversation on fundraising, hiring, and momentum.',
    description:
      'A roundtable session for women founders and operators featuring a guided fireside discussion, tactical Q and A, and open community networking.',
    image:
      'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=1200&q=80',
    category: ['Founder Talk', 'Founder Meetup'],
    date: isoDate(9),
    startTime: '16:00',
    endTime: '18:30',
    capacity: 40,
    remainingSeats: 40,
    pricingType: 'Free',
    price: 0,
    status: 'Pending Approval',
    rules: 'This is a focused discussion. Please keep phones on silent mode.',
    venueId: 'ws-2',
    venueName: 'LaunchPad Lounge',
    venueAddress: 'C-Scheme, Jaipur, Rajasthan 302001',
    hostId: 'host-3',
    hostName: 'Aarohi Bansal',
    location: {
      search: 'C-Scheme',
      fullAddress: 'LaunchPad Lounge, C-Scheme, Jaipur, Rajasthan 302001',
      city: 'Jaipur',
      state: 'Rajasthan',
      postalCode: '302001',
    },
    questionnaire: '',
    internalNotes: 'Waiting for venue-side confirmation on AV support.',
    attendees: [],
  },
  {
    _id: 'hosted-4',
    title: 'Pitch Practice Hour',
    tagline: 'Bring your startup pitch and get sharp, practical feedback.',
    description:
      'A pitch practice session with timed presentations, peer feedback, and host moderation for founders preparing to meet investors or customers.',
    image:
      'https://images.unsplash.com/photo-1505373877841-8d25f7d46678?auto=format&fit=crop&w=1200&q=80',
    category: ['Workshop', 'Founder Talk'],
    date: isoDate(12),
    startTime: '18:00',
    endTime: '20:00',
    capacity: 30,
    remainingSeats: 30,
    pricingType: 'Paid',
    price: 599,
    status: 'Rejected',
    rules: 'Please keep your pitch under three minutes and bring your deck on your own device.',
    venueId: 'ws-3',
    venueName: 'Elevate Hall',
    venueAddress: 'Vaishali Nagar, Jaipur, Rajasthan 302021',
    hostId: 'host-4',
    hostName: 'Kabir Sethi',
    location: {
      search: 'Vaishali Nagar',
      fullAddress: 'Elevate Hall, Vaishali Nagar, Jaipur, Rajasthan 302021',
      city: 'Jaipur',
      state: 'Rajasthan',
      postalCode: '302021',
    },
    questionnaire: 'Tell us your startup stage and what feedback you need the most.',
    internalNotes: 'Capacity requested exceeds the venue recommendation for this format.',
    attendees: [],
  },
  {
    _id: 'hosted-5',
    title: 'Freelancer Co-Working Sprint',
    tagline: 'Two productive hours with check-ins, intros, and open collaboration.',
    description:
      'A focused co-working sprint for freelancers, creators, and consultants who want accountability, collaboration, and light community structure.',
    image:
      'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1200&q=80',
    category: ['Networking', 'Community'],
    date: isoDate(-9),
    startTime: '11:00',
    endTime: '13:30',
    capacity: 20,
    remainingSeats: 0,
    pricingType: 'Free',
    price: 0,
    status: 'Approved',
    rules: 'Carry your charger, respect quiet work blocks, and use discussion zones mindfully.',
    venueId: 'ws-1',
    venueName: 'WorkLeisure Hub Jaipur',
    venueAddress: 'Malviya Nagar, Jaipur, Rajasthan 302017',
    hostId: 'host-5',
    hostName: 'Megha Arora',
    location: {
      search: 'Malviya Nagar',
      fullAddress: 'WorkLeisure Hub Jaipur, Malviya Nagar, Jaipur, Rajasthan 302017',
      city: 'Jaipur',
      state: 'Rajasthan',
      postalCode: '302017',
    },
    questionnaire: '',
    attendees: [],
  },
];

export const PUBLIC_SEED_EVENTS = [
  {
    _id: 'public-1',
    title: 'Founder Mixer Jaipur',
    tagline: 'Meet builders, founders, and creators over coffee.',
    description:
      'A city-wide WorkLeisure community evening with curated introductions, high-intent networking, and guaranteed seating at a partner venue.',
    image:
      'https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=1200&q=80',
    category: ['Networking', 'Founder Meetup'],
    date: isoDate(4),
    startTime: '19:00',
    endTime: '22:00',
    capacity: 80,
    remainingSeats: 24,
    pricingType: 'Paid',
    price: 499,
    status: 'Approved',
    venueId: 'venue-public-1',
    venueName: 'Zee Studios',
    venueAddress: 'Malviya Nagar, Jaipur, Rajasthan 302017',
    hostId: 'wl-host-1',
    hostName: 'WorkLeisure Host',
    location: {
      search: 'Malviya Nagar',
      fullAddress: 'Zee Studios, Malviya Nagar, Jaipur, Rajasthan 302017',
      city: 'Jaipur',
      state: 'Rajasthan',
      postalCode: '302017',
    },
    rules: 'Please check in at least 15 minutes before the session starts.',
  },
  {
    _id: 'public-2',
    title: 'Board Games Social Night',
    tagline: 'Strategy, laughs, and easy new connections.',
    description:
      'A laid-back social game evening hosted at a partner venue with guided tables, quick intros, and beginner-friendly formats.',
    image:
      'https://images.unsplash.com/photo-1517457373958-b7bdd4587205?auto=format&fit=crop&w=1200&q=80',
    category: ['Board Games', 'Game Night'],
    date: isoDate(5),
    startTime: '18:30',
    endTime: '21:15',
    capacity: 40,
    remainingSeats: 11,
    pricingType: 'Free',
    price: 0,
    status: 'Approved',
    venueId: 'venue-public-2',
    venueName: 'The Social Hub',
    venueAddress: 'Cyber Hub, Gurugram, Haryana 122002',
    hostId: 'wl-host-2',
    hostName: 'WorkLeisure Host',
    location: {
      search: 'Cyber Hub',
      fullAddress: 'The Social Hub, Cyber Hub, Gurugram, Haryana 122002',
      city: 'Gurugram',
      state: 'Haryana',
      postalCode: '122002',
    },
    rules: 'Outside food is not allowed. Venue team will guide your seating table.',
  },
  {
    _id: 'public-3',
    title: 'Design and Branding Workshop',
    tagline: 'Hands-on sessions for founders, marketers, and early teams.',
    description:
      'A practical workshop on brand positioning, identity systems, and landing-page storytelling for startup and creator teams.',
    image:
      'https://images.unsplash.com/photo-1515169067868-5387ec356754?auto=format&fit=crop&w=1200&q=80',
    category: ['Workshop'],
    date: isoDate(8),
    startTime: '11:00',
    endTime: '14:00',
    capacity: 60,
    remainingSeats: 31,
    pricingType: 'Paid',
    price: 799,
    status: 'Approved',
    venueId: 'venue-public-3',
    venueName: 'Canvas Collective',
    venueAddress: 'Indiranagar, Bengaluru, Karnataka 560038',
    hostId: 'wl-host-3',
    hostName: 'WorkLeisure Host',
    location: {
      search: 'Indiranagar',
      fullAddress: 'Canvas Collective, Indiranagar, Bengaluru, Karnataka 560038',
      city: 'Bengaluru',
      state: 'Karnataka',
      postalCode: '560038',
    },
    rules: 'Please carry a notebook or laptop for hands-on exercises.',
  },
  {
    _id: 'public-4',
    title: 'Women in Business Meetup',
    tagline: 'An intimate community evening for ambitious professionals.',
    description:
      'A high-trust evening built for ambitious operators, founders, and professionals to share lessons, build support networks, and connect intentionally.',
    image:
      'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=1200&q=80',
    category: ['Founder Talk', 'Founder Meetup'],
    date: isoDate(10),
    startTime: '17:00',
    endTime: '20:00',
    capacity: 120,
    remainingSeats: 52,
    pricingType: 'Free',
    price: 0,
    status: 'Approved',
    venueId: 'venue-public-4',
    venueName: 'LaunchPad Venue',
    venueAddress: 'Connaught Place, Delhi 110001',
    hostId: 'wl-host-4',
    hostName: 'WorkLeisure Host',
    location: {
      search: 'Connaught Place',
      fullAddress: 'LaunchPad Venue, Connaught Place, Delhi 110001',
      city: 'Delhi',
      state: 'Delhi',
      postalCode: '110001',
    },
    rules: 'This event keeps a safe and respectful conversation policy for all attendees.',
  },
  {
    _id: 'public-5',
    title: 'Weekend Startup Pitch Circle',
    tagline: 'Pitch, get feedback, and meet local operators.',
    description:
      'A weekend pitch circle for startup founders with timed feedback slots, peer review, and a closing networking mixer.',
    image:
      'https://images.unsplash.com/photo-1505373877841-8d25f7d46678?auto=format&fit=crop&w=1200&q=80',
    category: ['Founder Talk', 'Networking'],
    date: isoDate(12),
    startTime: '16:00',
    endTime: '19:00',
    capacity: 90,
    remainingSeats: 12,
    pricingType: 'Paid',
    price: 299,
    status: 'Approved',
    venueId: 'venue-public-5',
    venueName: 'Elevate Hall',
    venueAddress: 'Sector 62, Noida, Uttar Pradesh 201309',
    hostId: 'wl-host-5',
    hostName: 'WorkLeisure Host',
    location: {
      search: 'Sector 62',
      fullAddress: 'Elevate Hall, Sector 62, Noida, Uttar Pradesh 201309',
      city: 'Noida',
      state: 'Uttar Pradesh',
      postalCode: '201309',
    },
    rules: 'Prepare a short pitch and arrive before the warm-up starts.',
  },
  {
    _id: 'public-6',
    title: 'Creative Community Night',
    tagline: 'For creators, photographers, writers, and artists.',
    description:
      'A community event where creators can meet, showcase work, exchange ideas, and enjoy a relaxed venue-led evening format.',
    image:
      'https://images.unsplash.com/photo-1523580494863-6f3031224c94?auto=format&fit=crop&w=1200&q=80',
    category: ['Community', 'Workshop'],
    date: isoDate(15),
    startTime: '18:00',
    endTime: '21:00',
    capacity: 75,
    remainingSeats: 18,
    pricingType: 'Paid',
    price: 599,
    status: 'Approved',
    venueId: 'venue-public-6',
    venueName: 'House of Creators',
    venueAddress: 'Bandra West, Mumbai, Maharashtra 400050',
    hostId: 'wl-host-6',
    hostName: 'WorkLeisure Host',
    location: {
      search: 'Bandra West',
      fullAddress: 'House of Creators, Bandra West, Mumbai, Maharashtra 400050',
      city: 'Mumbai',
      state: 'Maharashtra',
      postalCode: '400050',
    },
    rules: 'Please follow venue media guidelines if you take photos or videos.',
  },
];

export const PAST_EVENTS = [
  {
    _id: 'past-1',
    title: 'Sunset Rooftop Networking',
    category: 'Networking',
    date: isoDate(-35),
    startTime: '18:30',
    endTime: '21:30',
    venueName: 'Skyline Terrace',
    city: 'Jaipur',
    locality: 'C-Scheme',
    fullAddress: 'Skyline Terrace, C-Scheme, Jaipur, Rajasthan 302001',
    hostedBy: 'Aarav Mehta',
    hostRole: 'Community Host',
    joinedCount: 112,
    highlights:
      'Founders, freelancers, and operators came together for an open networking evening.',
    summary:
      'The evening featured founder intros, open networking circles, and curated refreshments in a rooftop setting.',
    keyMoments: ['Founder speed networking', 'Investor AMA', 'Community mixer'],
    coverImage:
      'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=1200&q=80',
    photos: [
      'https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1505373877841-8d25f7d46678?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=900&q=80',
    ],
  },
  {
    _id: 'past-2',
    title: 'Creative Photo Walk',
    category: 'Community',
    date: isoDate(-52),
    startTime: '07:00',
    endTime: '10:00',
    venueName: 'Heritage Streets',
    city: 'Delhi',
    locality: 'Lodhi Art District',
    fullAddress: 'Lodhi Art District, Lodhi Colony, New Delhi 110003',
    hostedBy: 'Rhea Kapoor',
    hostRole: 'Experience Curator',
    joinedCount: 68,
    highlights:
      'A guided morning walk with photographers, creators, and hobbyists capturing city textures.',
    summary:
      'Participants explored murals, public art, and visual storytelling prompts with an expert-led route.',
    keyMoments: ['Street portrait challenge', 'Composition workshop', 'Community breakfast'],
    coverImage:
      'https://images.unsplash.com/photo-1523580494863-6f3031224c94?auto=format&fit=crop&w=1200&q=80',
    photos: [
      'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1517457373958-b7bdd4587205?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1515169067868-5387ec356754?auto=format&fit=crop&w=900&q=80',
    ],
  },
  {
    _id: 'past-3',
    title: 'Women Leaders Roundtable',
    category: 'Founder Meetup',
    date: isoDate(-79),
    startTime: '17:30',
    endTime: '20:30',
    venueName: 'The Assembly Room',
    city: 'Bengaluru',
    locality: 'Indiranagar',
    fullAddress: 'The Assembly Room, 12th Main, Indiranagar, Bengaluru 560038',
    hostedBy: 'Naina Sharma',
    hostRole: 'Startup Community Lead',
    joinedCount: 94,
    highlights:
      'A trusted evening of founder stories, investor insights, and small-format conversations.',
    summary:
      'The roundtable included keynote stories, moderated networking, and breakout sessions around fundraising and growth.',
    keyMoments: ['Founder fireside chat', 'Funding Q and A', 'Peer networking circles'],
    coverImage:
      'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1200&q=80',
    photos: [
      'https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=900&q=80',
    ],
  },
  {
    _id: 'past-4',
    title: 'Startup Sprint Showcase',
    category: 'Workshop',
    date: isoDate(-96),
    startTime: '15:00',
    endTime: '18:15',
    venueName: 'Innovate Loft',
    city: 'Mumbai',
    locality: 'Bandra West',
    fullAddress: 'Innovate Loft, Pali Hill Road, Bandra West, Mumbai 400050',
    hostedBy: 'Kabir Sethi',
    hostRole: 'Program Director',
    joinedCount: 127,
    highlights:
      'Builders presented sprint demos, received critiques, and connected with local operators.',
    summary:
      'Teams shared live prototypes, joined tactical review panels, and closed with a founder mixer.',
    keyMoments: ['Live product demos', 'Expert review panel', 'Startup mixer'],
    coverImage:
      'https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=1200&q=80',
    photos: [
      'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=900&q=80',
    ],
  },
];

export const getStoredEventReviews = () => {
  if (typeof window === 'undefined') return {};

  try {
    const storedReviews = window.localStorage.getItem(EVENT_REVIEW_STORAGE_KEY);
    return storedReviews ? JSON.parse(storedReviews) : {};
  } catch (error) {
    console.error('Failed to read stored event reviews:', error);
    return {};
  }
};

export const mergeEventReviewData = (event) => {
  if (!event?._id) return event;

  const storedReviews = getStoredEventReviews();
  const reviewData = storedReviews[event._id];

  return reviewData ? { ...event, ...reviewData } : event;
};
