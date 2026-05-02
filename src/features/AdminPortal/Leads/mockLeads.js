export const mockLeadsData = [
    {
        _id: 'L-1001',
        name: 'Sarah Jenkins',
        email: 'sarah.j@techcorp.com',
        phone: '+1 555-0192',
        type: 'Corporate',
        source: 'Website form',
        status: 'New',
        owner: 'Admin Alex',
        city: 'New York',
        tags: ['enterprise HR', 'tech'],
        notes: 'Interested in corporate subscription for 50 employees.',
        nextFollowUp: '2026-03-25T10:00:00.000Z',
        lastActivity: '2026-03-18T09:30:00.000Z',
        activities: [
            { id: 1, type: 'note', text: 'Lead submitted via website.', date: '2026-03-18T09:30:00.000Z' }
        ]
    },
    {
        _id: 'L-1002',
        name: 'Michael Chen',
        email: 'mchen@coffeeroasters.io',
        phone: '+1 555-8834',
        type: 'Venue',
        source: 'Cold outreach',
        status: 'Contacted',
        owner: 'Admin Sarah',
        city: 'San Francisco',
        tags: ['cafe owner', 'premium'],
        notes: 'Sent initial cold email. Follow up next week.',
        nextFollowUp: '2026-03-22T14:00:00.000Z',
        lastActivity: '2026-03-15T11:15:00.000Z',
        activities: [
            { id: 1, type: 'email', text: 'Sent initial outreach email.', date: '2026-03-15T11:15:00.000Z' }
        ]
    },
    {
        _id: 'L-1003',
        name: 'Jessica Alba',
        email: 'jess.alba@freelance.net',
        phone: '+1 555-7731',
        type: 'Individual user',
        source: 'Referral',
        status: 'Meeting/Demo',
        owner: 'Admin Alex',
        city: 'Austin',
        tags: ['founder', 'remote'],
        notes: 'Wants a demo of the dedicated desk features.',
        nextFollowUp: '2026-03-19T13:00:00.000Z',
        lastActivity: '2026-03-17T16:45:00.000Z',
        activities: [
            { id: 1, type: 'call', text: 'Intro call done. Scheduled demo.', date: '2026-03-17T16:45:00.000Z' }
        ]
    },
    {
        _id: 'L-1004',
        name: 'David Smith',
        email: 'david.smith@capital.com',
        phone: '+1 555-1122',
        type: 'Corporate',
        source: 'Event',
        status: 'Converted',
        owner: 'Admin Sarah',
        city: 'Chicago',
        tags: ['enterprise', 'finance'],
        notes: 'Successfully signed the 1-year contract.',
        nextFollowUp: '2026-03-20T00:00:00.000Z',
        lastActivity: '2026-03-10T10:00:00.000Z',
        activities: [
            { id: 1, type: 'meeting', text: 'Contract signed in person.', date: '2026-03-10T10:00:00.000Z' }
        ]
    },
    {
        _id: 'L-1005',
        name: 'Elena Rodriguez',
        email: 'elena.r@workspace.co',
        phone: '+1 555-9988',
        type: 'Venue',
        source: 'Website form',
        status: 'Negotiation',
        owner: 'Admin Mike',
        city: 'Miami',
        tags: ['coworking', 'multi-location'],
        notes: 'Discussing revenue split for their 3 locations.',
        nextFollowUp: '2026-03-21T11:30:00.000Z',
        lastActivity: '2026-03-18T08:00:00.000Z',
        activities: [
            { id: 1, type: 'email', text: 'Sent proposal with updated terms.', date: '2026-03-18T08:00:00.000Z' }
        ]
    }
];
