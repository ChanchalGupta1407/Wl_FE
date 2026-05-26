/**
 * @file crmConstants.js
 * @description Centralized CRM/Lead constants for the frontend.
 * Import from here — never hardcode statuses, sources, or colors in components.
 */

export const LEAD_STATUSES = [
  'New',
  'Contacted',
  'Meeting/Demo',
  'Negotiation',
  'Converted',
  'Lost',
];

export const LEAD_SOURCES = [
  'Email OTP',
  'Admin Created',
  'Contact Us',
  'Website form',
  'Event',
  'Referral',
  'Cold outreach',
  'Other',
];

/** Tailwind class pairs for each lead status badge */
export const STATUS_COLORS = {
  New: 'bg-blue-100 text-[#0d9488]',
  Contacted: 'bg-yellow-100 text-yellow-700',
  'Meeting/Demo': 'bg-purple-100 text-purple-700',
  Negotiation: 'bg-orange-100 text-orange-700',
  Converted: 'bg-green-100 text-green-700',
  Lost: 'bg-gray-200 text-gray-700',
};

/** Full-color badge classes used in the detail page */
export const STATUS_BADGE_COLORS = {
  New: 'bg-blue-100 text-blue-700',
  Contacted: 'bg-yellow-100 text-yellow-700',
  'Meeting/Demo': 'bg-purple-100 text-purple-700',
  Negotiation: 'bg-orange-100 text-orange-700',
  Converted: 'bg-green-100 text-green-700',
  Lost: 'bg-gray-200 text-gray-700',
};

export const DEFAULT_STATUS = 'New';
export const DEFAULT_SOURCE = 'Admin Created';
