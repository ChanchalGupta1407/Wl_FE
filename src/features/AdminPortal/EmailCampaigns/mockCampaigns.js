export const mockUsersData = [
    { id: 'U-1', city: 'New York', userType: 'founder', tags: ['vip', 'tech'], lastActivity: '2026-03-10T10:00:00Z', marketingOptIn: true },
    { id: 'U-2', city: 'San Francisco', userType: 'freelancer', tags: ['design'], lastActivity: '2026-02-15T10:00:00Z', marketingOptIn: true },
    { id: 'U-3', city: 'Chicago', userType: 'corporate', tags: ['finance'], lastActivity: '2026-03-01T10:00:00Z', marketingOptIn: false },
    { id: 'U-4', city: 'London', userType: 'founder', tags: ['remote'], lastActivity: '2026-03-15T10:00:00Z', marketingOptIn: true },
    { id: 'U-5', city: 'New York', userType: 'freelancer', tags: [], lastActivity: '2025-12-01T10:00:00Z', marketingOptIn: true },
    { id: 'U-6', city: 'Austin', userType: 'corporate', tags: ['enterprise'], lastActivity: '2026-03-18T10:00:00Z', marketingOptIn: true },
    { id: 'U-7', city: 'New York', userType: 'founder', tags: ['tech', 'saas'], lastActivity: '2026-03-12T10:00:00Z', marketingOptIn: true },
    { id: 'U-8', city: 'Seattle', userType: 'freelancer', tags: ['dev'], lastActivity: '2026-01-20T10:00:00Z', marketingOptIn: false },
];

export const mockCampaignsData = [
    {
        _id: 'C-101',
        name: 'March Newsletter',
        subject: 'Everything new in WorkLeisure this March!',
        createdBy: 'Admin Alex',
        createdDate: '2026-03-01T09:00:00Z',
        audienceDefinition: 'All Users (Opt-in)',
        status: 'Sent',
        sentTime: '2026-03-02T10:00:00Z',
        metrics: { totalRecipients: 4500, opens: 1200, clicks: 350 }
    },
    {
        _id: 'C-102',
        name: 'NY Founders Event',
        subject: 'Exclusive meetup for NYC Founders',
        createdBy: 'Admin Sarah',
        createdDate: '2026-03-15T14:30:00Z',
        audienceDefinition: 'City: New York, Type: Founder',
        status: 'Scheduled',
        sentTime: '2026-03-20T18:00:00Z',
        metrics: { totalRecipients: 120, opens: 0, clicks: 0 }
    },
    {
        _id: 'C-103',
        name: 'Re-engagement Q1',
        subject: 'We miss you! Check out our new spaces.',
        createdBy: 'Admin Alex',
        createdDate: '2026-03-18T11:00:00Z',
        audienceDefinition: 'Last Activity > 60 days',
        status: 'Draft',
        sentTime: null,
        metrics: { totalRecipients: 0, opens: 0, clicks: 0 }
    }
];
