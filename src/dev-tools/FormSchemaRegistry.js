/**
 * Form Schema Registry
 * ---------------------
 * Central registry for form schemas used by the test helper system.
 * Each schema defines the fields, preset personas, and role-specific
 * generator config for a given form context.
 *
 * Adding a new form:
 *  1. Define a new schema object below
 *  2. Register it with `registerSchema(formId, schema)`
 *  3. In your component, call `getSchema(formId)` and pass it to AutofillPanel
 */

// ─── Indian location data for realistic address generation ──────────────────
export const indianLocations = [
  { city: 'Mumbai', state: 'Maharashtra', pinPrefix: '4000' },
  { city: 'Bengaluru', state: 'Karnataka', pinPrefix: '5600' },
  { city: 'Hyderabad', state: 'Telangana', pinPrefix: '5000' },
  { city: 'Delhi', state: 'Delhi', pinPrefix: '1100' },
  { city: 'Chennai', state: 'Tamil Nadu', pinPrefix: '6000' },
  { city: 'Pune', state: 'Maharashtra', pinPrefix: '4110' },
  { city: 'Kolkata', state: 'West Bengal', pinPrefix: '7000' },
  { city: 'Gurugram', state: 'Haryana', pinPrefix: '1220' },
  { city: 'Jaipur', state: 'Rajasthan', pinPrefix: '3020' },
  { city: 'Ahmedabad', state: 'Gujarat', pinPrefix: '3800' },
];

export const entityPrefixes = [
  'The',
  'Urban',
  'Green',
  'Blue',
  'Nova',
  'Prime',
  'Alto',
  'Zest',
  'Bloom',
  'Spark',
];
export const entitySuffixes = [
  'Cafe',
  'Hub',
  'Space',
  'Lounge',
  'Studio',
  'Zone',
  'Point',
  'Lab',
  'Club',
  'Den',
];
export const companySuffixes = [
  'Solutions',
  'Technologies',
  'Labs',
  'Innovations',
  'Systems',
  'Consulting',
  'Digital',
  'Ventures',
  'Analytics',
  'Networks',
];

// ─── Preset Personas ────────────────────────────────────────────────────────
const registerPersonas = {
  professional: [
    {
      name: 'Aditi Sharma',
      contact_no: '9876543210',
      address: {
        street: '12th Main Road, Indiranagar',
        city: 'Bengaluru',
        state: 'Karnataka',
        pincode: '560038',
        country: 'India',
      },
    },
    {
      name: 'Rahul Varma',
      contact_no: '8765432109',
      address: {
        street: 'Cyber City, Phase 3',
        city: 'Gurugram',
        state: 'Haryana',
        pincode: '122002',
        country: 'India',
      },
    },
  ],
  entity_manager: [
    {
      name: 'Vikram Malhotra',
      entity_name: 'The Tech Brew Cafe',
      contact_no: '7654321098',
      opening_time: '09:00',
      closing_time: '21:00',
      address: {
        street: 'High Street, Powai',
        city: 'Mumbai',
        state: 'Maharashtra',
        pincode: '400076',
        country: 'India',
      },
    },
    {
      name: 'Anjali Gupta',
      entity_name: 'Green Workspace Hub',
      contact_no: '6543210987',
      opening_time: '08:00',
      closing_time: '20:00',
      address: {
        street: 'Gachibowli Main Rd',
        city: 'Hyderabad',
        state: 'Telangana',
        pincode: '500032',
        country: 'India',
      },
    },
  ],
  organisation: [
    {
      name: 'David Miller',
      companyName: 'Global Tech Solutions',
      contact_no: '9988776655',
      address: {
        street: 'Salt Lake Sector V',
        city: 'Kolkata',
        state: 'West Bengal',
        pincode: '700091',
        country: 'India',
      },
    },
    {
      name: 'Sarah Jonas',
      companyName: 'Innovate AI Labs',
      contact_no: '9977885544',
      address: {
        street: 'Hitec City, Madhapur',
        city: 'Hyderabad',
        state: 'Telangana',
        pincode: '500081',
        country: 'India',
      },
    },
  ],
  employee: [
    {
      name: 'Kabir Singh',
      contact_no: '8877665544',
      address: {
        street: 'Koramangala 4th Block',
        city: 'Bengaluru',
        state: 'Karnataka',
        pincode: '560034',
        country: 'India',
      },
    },
    {
      name: 'Meera Reddy',
      contact_no: '8899776655',
      address: {
        street: 'Jubilee Hills',
        city: 'Hyderabad',
        state: 'Telangana',
        pincode: '500033',
        country: 'India',
      },
    },
  ],
  referral_partner: [
    {
      name: 'Ajay Thakur',
      companyName: 'Thakur Real Estate',
      contact_no: '7766554433',
      address: {
        street: 'Andheri West',
        city: 'Mumbai',
        state: 'Maharashtra',
        pincode: '400053',
        country: 'India',
      },
    },
    {
      name: 'Priya Desai',
      companyName: 'Desai Consulting',
      contact_no: '7788990011',
      address: {
        street: 'Bandra East',
        city: 'Mumbai',
        state: 'Maharashtra',
        pincode: '400051',
        country: 'India',
      },
    },
  ],
};

// ─── Role-specific random field generators ──────────────────────────────────
// These return extra fields based on role. Called with faker instance.
const roleGenerators = {
  professional: () => ({}),
  employee: () => ({}),
  entity_manager: (faker) => ({
    entity_name: `${faker.helpers.arrayElement(entityPrefixes)} ${faker.helpers.arrayElement(entitySuffixes)}`,
    opening_time: faker.helpers.arrayElement(['07:00', '08:00', '09:00', '10:00']),
    closing_time: faker.helpers.arrayElement([
      '18:00',
      '19:00',
      '20:00',
      '21:00',
      '22:00',
      '23:00',
    ]),
  }),
  organisation: (faker) => ({
    companyName: `${faker.company.name()} ${faker.helpers.arrayElement(companySuffixes)}`,
  }),
  referral_partner: (faker) => ({
    companyName: `${faker.person.lastName()} ${faker.helpers.arrayElement(['Realty', 'Associates', 'Partners', 'Group', 'Agency'])}`,
  }),
};

// ─── Schema Registry ────────────────────────────────────────────────────────
const schemas = new Map();

/**
 * Register a form schema.
 * @param {string} formId - Unique identifier for the form (e.g., 'register', 'login')
 * @param {object} schema - Schema definition
 */
export const registerSchema = (formId, schema) => {
  schemas.set(formId, schema);
};

/**
 * Retrieve a form schema by its ID.
 * @param {string} formId
 * @returns {object|null}
 */
export const getSchema = (formId) => {
  return schemas.get(formId) || null;
};

/**
 * Get all registered schema IDs.
 */
export const getSchemaIds = () => [...schemas.keys()];

// ─── Register the "register" form schema ────────────────────────────────────
registerSchema('register', {
  formId: 'register',
  label: 'Registration Form',
  /**
   * Resolve the role key, handling 'organization' → 'organisation' alias.
   */
  resolveRole: (role) => (role === 'organization' ? 'organisation' : role),
  /**
   * Get preset personas for a given role.
   */
  getPersonas: (role) => {
    const key = role === 'organization' ? 'organisation' : role;
    return registerPersonas[key] || registerPersonas.professional;
  },
  /**
   * Get the role-specific random field generator function.
   */
  getRoleGenerator: (role) => {
    const key = role === 'organization' ? 'organisation' : role;
    return roleGenerators[key] || roleGenerators.professional;
  },
  /**
   * Generate the auto-filled email for this form context.
   * Uses developer aliasing (dev+alias@provider.com) if baseEmail is valid,
   * otherwise falls back to yopmail.com to avoid bounce messages.
   */
  generateEmail: (roleKey, baseEmail) => {
    const timestamp = Date.now().toString().slice(-6);
    const alias = `test_${roleKey}_${timestamp}`;

    if (baseEmail && baseEmail.includes('@')) {
      const [user, domain] = baseEmail.split('@');
      // Some providers might not support +, but many do (Gmail, Outlook, iCloud)
      // Fallback to yopmail if the domain is workleisure.in to prevent owner spam
      if (domain === 'workleisure.in') {
        return `${alias}@yopmail.com`;
      }
      return `${user}+${alias}@${domain}`;
    }

    return `${alias}@yopmail.com`;
  },
  /**
   * Generate the auto-filled password for this form context.
   */
  generatePassword: () => `Password@123`,
});

const eventPersonas = {
  admin: [
    {
      name: 'Tech Startup Mixer (Public+Paid)',
      title: 'Tech Startup Mixer',
      tagline: 'Connect with local founders and developers',
      description: 'Join us for an evening of networking, idea sharing, and pizza. A great place to find your next co-founder or get feedback on your MVP.',
      date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      startTime: '18:00',
      endTime: '21:00',
      capacity: '50',
      category: ['Networking'],
      rules: '1. No aggressive sales pitches.\n2. Be respectful and inclusive.',
      locationSearch: 'Bengaluru',
      fullAddress: '12th Main Road, Indiranagar, Bengaluru, Karnataka, 560038, India',
      city: 'Bengaluru',
      state: 'Karnataka',
      country: 'India',
      postalCode: '560038',
      price: '499',
      pricingType: 'Paid',
      venueName: 'The Tech Brew Cafe',
      visibility: 'public',
      allowBroadcast: true,
      enableQuestionnaire: true,
      questionnaire: 'Question: Do I need to bring a laptop?\nAnswer: Not required, but helpful if you want to demo.\n\nQuestion: Is food included?\nAnswer: Yes, pizza and drinks are covered.',
    },
    {
      name: 'Founders Round Table (Invite-Only+Free)',
      title: 'Founders Round Table',
      tagline: 'Intimate discussion for early-stage founders',
      description: 'A closed-door session for founders to discuss challenges, fundraising, and growth strategies.',
      date: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      startTime: '10:00',
      endTime: '12:00',
      capacity: '15',
      category: ['Founder Meetup'],
      rules: 'Chatham House Rule applies. Confidentiality is expected.',
      locationSearch: 'Gurugram',
      fullAddress: 'Cyber City, Phase 3, Gurugram, Haryana, 122002, India',
      city: 'Gurugram',
      state: 'Haryana',
      country: 'India',
      postalCode: '122002',
      price: '0',
      pricingType: 'Free',
      venueName: 'Green Workspace Hub',
      visibility: 'invite-only',
      allowBroadcast: false,
    },
    {
      name: 'Board Game Night (Public+Free)',
      title: 'Weekend Board Game Marathon',
      tagline: 'Unwind with strategy and party games',
      description: 'Bring your favorite board games or join in on ours. Perfect way to relax and meet new people.',
      date: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      startTime: '16:00',
      endTime: '20:00',
      capacity: '30',
      category: ['Board Games'],
      rules: 'Treat games with care. Have fun!',
      locationSearch: 'Mumbai',
      fullAddress: 'High Street, Powai, Mumbai, Maharashtra, 400076, India',
      city: 'Mumbai',
      state: 'Maharashtra',
      country: 'India',
      postalCode: '400076',
      price: '0',
      pricingType: 'Free',
      venueName: 'Urban Zone',
      visibility: 'public',
      allowBroadcast: true,
    }
  ]
};

// ─── Register the "createEvent" form schema ──────────────────────────────────
registerSchema('createEvent', {
  formId: 'createEvent',
  label: 'Create Event Form',
  resolveRole: (role) => role,
  getPersonas: (role) => eventPersonas.admin, // Use admin personas for all event creators for now
  getRoleGenerator: () => (faker) => {
    const isPaid = faker.datatype.boolean();
    return {
      title: `${faker.company.catchPhraseAdjective()} ${faker.helpers.arrayElement(['Meetup', 'Workshop', 'Mixer', 'Session'])}`,
      tagline: faker.company.catchPhrase(),
      description: faker.lorem.paragraphs(2),
      date: faker.date.soon({ days: 30 }).toISOString().split('T')[0],
      startTime: '14:00',
      endTime: '17:00',
      capacity: String(faker.number.int({ min: 10, max: 100 })),
      category: [faker.helpers.arrayElement(['Networking', 'Workshop', 'Community'])],
      price: isPaid ? String(faker.number.int({ min: 100, max: 2000 })) : '0',
      pricingType: isPaid ? 'Paid' : 'Free',
      visibility: faker.helpers.arrayElement(['public', 'invite-only']),
    };
  },
  generateEmail: () => '',
  generatePassword: () => '',
});
