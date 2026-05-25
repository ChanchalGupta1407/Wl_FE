// Constants & helpers for UserDetailsPage

export const ROLE_OPTIONS = [
  { value: 'professional', label: 'Professional' },
  { value: 'entity_manager', label: 'Entity Manager' },
  { value: 'referral_partner', label: 'Referral Partner' },
  { value: 'organisation', label: 'Organisation' },
  { value: 'employee', label: 'Employee' },
  { value: 'org_admin', label: 'Org Admin' },
  { value: 'admin', label: 'Admin' },
  { value: 'manager', label: 'Manager' },
];

export const TABS = [
  { id: 'general', label: 'General Info' },
  { id: 'role', label: 'Role & Professional' },
  { id: 'system', label: 'System & Preferences' },
  { id: 'locations', label: 'Locations' },
];

export const LEAD_TAB = { id: 'lead', label: 'Lead Management' };

export const LEAD_STATUS_STYLES = {
  New: 'bg-blue-100 text-blue-700',
  Contacted: 'bg-yellow-100 text-yellow-700',
  'Meeting/Demo': 'bg-purple-100 text-purple-700',
  Negotiation: 'bg-orange-100 text-orange-700',
  Converted: 'bg-green-100 text-green-700',
  Lost: 'bg-red-100 text-red-700',
};

export const formatRole = (role) =>
  role?.replace(/_/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase()) || 'N/A';

export const formatDate = (date) => {
  if (!date) return 'N/A';
  const parsed = new Date(date);
  if (isNaN(parsed)) return 'N/A';
  return new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium', timeStyle: 'short' }).format(parsed);
};

export const formatDateShort = (date) => {
  if (!date) return 'N/A';
  const parsed = new Date(date);
  if (isNaN(parsed)) return 'N/A';
  return new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium' }).format(parsed);
};

export const toDateInput = (date) => {
  if (!date) return '';
  const d = new Date(date);
  if (isNaN(d)) return '';
  return d.toISOString().split('T')[0];
};

export const buildGeneralPayload = (f) => ({
  name: f.name, email: f.email, contact_no: f.contact_no,
  dob: f.dob || null, bio: f.bio, profile_img: f.profile_img,
});

export const buildRolePayload = (f) => ({
  role: f.role, company: f.company, designation: f.designation,
  employeeId: f.employeeId, linkedin: f.linkedin, instagram: f.instagram, website: f.website,
});

export const buildSystemPayload = (f) => ({
  isVerified: f.isVerified,
  communitySettings: {
    defaultVisibility: f.communityDefaultVisibility,
    hideMyRegularStatus: f.communityHideRegularStatus,
  },
  notificationPreferences: {
    receivePushNotifications: f.receivePushNotifications,
    receiveEmailNotifications: f.receiveEmailNotifications,
    receiveSmsNotifications: f.receiveSmsNotifications,
    receiveWhatsappNotifications: f.receiveWhatsappNotifications,
  },
});

export const buildLocationPayload = (f) => ({
  address: { ...f.address },
  workLocation: { ...f.workLocation },
});

export const initFormData = (user) => ({
  name: user?.name || '',
  email: user?.email || '',
  contact_no: user?.contact_no || '',
  dob: toDateInput(user?.dob),
  bio: user?.bio || '',
  profile_img: user?.profile_img || '',
  role: user?.role || '',
  company: user?.company || '',
  designation: user?.designation || '',
  employeeId: user?.employeeId || '',
  linkedin: user?.linkedin || '',
  instagram: user?.instagram || '',
  website: user?.website || '',
  isVerified: user?.isVerified || false,
  isBlocked: user?.isBlocked || false,
  communityDefaultVisibility: user?.communitySettings?.defaultVisibility ?? true,
  communityHideRegularStatus: user?.communitySettings?.hideMyRegularStatus || false,
  receivePushNotifications: user?.notificationPreferences?.receivePushNotifications !== false,
  receiveEmailNotifications: user?.notificationPreferences?.receiveEmailNotifications !== false,
  receiveSmsNotifications: user?.notificationPreferences?.receiveSmsNotifications !== false,
  receiveWhatsappNotifications: user?.notificationPreferences?.receiveWhatsappNotifications !== false,
  address: {
    street: user?.address?.street || '',
    city: user?.address?.city || '',
    state: user?.address?.state || '',
    pincode: user?.address?.pincode || '',
    country: user?.address?.country || '',
  },
  workLocation: {
    street: user?.workLocation?.street || '',
    city: user?.workLocation?.city || '',
    state: user?.workLocation?.state || '',
    pincode: user?.workLocation?.pincode || '',
    country: user?.workLocation?.country || '',
  },
});
