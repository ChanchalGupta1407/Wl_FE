/* Tab content components for UserDetailsPage */
import CountryPhoneInput from '@/components/common/CountryPhoneInput';
// Note: UserCreditHistory has been moved to Finance → Credits Ledger tab for better admin visibility
import {
  DetailField, EditableInput, EditableTextarea, EditableSelect,
  ToggleSwitch, Badge, SectionCard,
} from './UserDetailsUI';
import {
  ROLE_OPTIONS, LEAD_STATUS_STYLES,
  formatRole, formatDate, formatDateShort, toDateInput,
} from './userDetailsHelpers';

/* ─── General Info Tab ─── */
export const GeneralInfoTab = ({ user, form, setForm, isEditing, onEdit, onCancel, onSave, isSaving }) => {
  const handleChange = (e) => setForm((p) => ({ ...p, [e.target.name]: e.target.value }));

  return (
    <SectionCard title="General Information" isEditing={isEditing} onToggleEdit={onEdit} onSave={onSave} onCancel={onCancel} isSaving={isSaving}>
      <div className="grid md:grid-cols-2 gap-5">
        {isEditing ? (
          <>
            <EditableInput label="Name" name="name" value={form.name} onChange={handleChange} />
            <EditableInput label="Email" name="email" value={form.email} onChange={handleChange} type="email" />
            <div>
              <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">Contact Number</label>
              <CountryPhoneInput value={form.contact_no} onChange={(v) => setForm((p) => ({ ...p, contact_no: v }))} />
            </div>
            {/* <EditableInput label="Date of Birth" name="dob" value={form.dob} onChange={handleChange} type="date" /> */}
            <EditableTextarea label="Bio" name="bio" value={form.bio} onChange={handleChange} placeholder="Short bio..." />
            <EditableInput label="Profile Image URL" name="profile_img" value={form.profile_img} onChange={handleChange} placeholder="https://..." />
          </>
        ) : (
          <>
            <DetailField label="Name" value={user.name} />
            <DetailField label="Email" value={user.email} />
            <DetailField label="Contact Number" value={user.contact_no} />
            {/* <DetailField label="Date of Birth" value={formatDateShort(user.dob)} /> */}
            <div className="md:col-span-2"><DetailField label="Bio" value={user.bio} /></div>
            <DetailField label="Created At" value={formatDate(user.createdAt)} />
            <DetailField label="Last Login" value={formatDate(user.lastLogin)} />
          </>
        )}
      </div>
    </SectionCard>
  );
};

/* ─── Role & Professional Tab ─── */
export const RoleProfessionalTab = ({ user, form, setForm, isEditing, onEdit, onCancel, onSave, isSaving }) => {
  const handleChange = (e) => setForm((p) => ({ ...p, [e.target.name]: e.target.value }));
  const entity = user.entity_id;
  const org = user.organisation;

  return (
    <SectionCard title="Role & Professional" isEditing={isEditing} onToggleEdit={onEdit} onSave={onSave} onCancel={onCancel} isSaving={isSaving}>
      <div className="grid md:grid-cols-2 gap-5">
        {isEditing ? (
          <>
            <EditableSelect label="Role" name="role" value={form.role} onChange={handleChange} options={ROLE_OPTIONS} />
            {form.role !== 'entity_manager' && (
              <EditableInput label="Company" name="company" value={form.company} onChange={handleChange} />
            )}
            <EditableInput label="Designation" name="designation" value={form.designation} onChange={handleChange} />
            {form.role !== 'entity_manager' && (
              <EditableInput label="Employee ID" name="employeeId" value={form.employeeId} onChange={handleChange} />
            )}
            <EditableInput label="LinkedIn" name="linkedin" value={form.linkedin} onChange={handleChange} placeholder="https://linkedin.com/in/..." />
            <EditableInput label="Instagram" name="instagram" value={form.instagram} onChange={handleChange} placeholder="https://instagram.com/..." />
            <EditableInput label="Website" name="website" value={form.website} onChange={handleChange} placeholder="https://..." />
          </>
        ) : (
          <>
            <DetailField label="Role">
              <Badge text={formatRole(user.role)} className="bg-teal-50 text-[#0d9488]" />
            </DetailField>
            {user.role !== 'entity_manager' && (
              <DetailField label="Company" value={user.company} />
            )}
            <DetailField label="Designation" value={user.designation} />
            {user.role !== 'entity_manager' && (
              <DetailField label="Employee ID" value={user.employeeId} />
            )}
            <DetailField label="LinkedIn" value={user.linkedin} />
            <DetailField label="Instagram" value={user.instagram} />
            <DetailField label="Website" value={user.website} />
          </>
        )}
      </div>

      {/* Entity Manager Info */}
      {user.role === 'entity_manager' && entity && (
        <div className="mt-6 p-4 bg-orange-50 rounded-lg border border-orange-100">
          <h4 className="text-sm font-bold text-orange-700 mb-3">Linked Entity</h4>
          <div className="grid md:grid-cols-2 gap-4">
            <DetailField label="Entity Name" value={entity.name} />
            <DetailField label="Entity ID" value={entity._id} />
            {entity.address && (
              <div className="md:col-span-2">
                <DetailField label="Entity Address" value={entity.address.formattedAddress || `${entity.address.street || ''}, ${entity.address.city || ''}`} />
              </div>
            )}
          </div>
        </div>
      )}

      {/* Employee / Org Admin Info */}
      {(user.role === 'employee' || user.role === 'org_admin') && org && (
        <div className="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-100">
          <h4 className="text-sm font-bold text-blue-700 mb-3">Linked Organisation</h4>
          <div className="grid md:grid-cols-2 gap-4">
            <DetailField label="Organisation Name" value={org.name} />
            <DetailField label="Organisation ID" value={org._id} />
          </div>
        </div>
      )}
    </SectionCard>
  );
};

/* ─── System & Preferences Tab ─── */
export const SystemPreferencesTab = ({
  user, form, setForm, isEditing, onEdit, onCancel, onSave, isSaving, onBlockToggle, isBlocking,
}) => {
  const np = user.notificationPreferences || {};

  return (
    <SectionCard title="System & Preferences" isEditing={isEditing} onToggleEdit={onEdit} onSave={onSave} onCancel={onCancel} isSaving={isSaving}>
      {/* Status badges (always visible) */}
      <div className="flex flex-wrap gap-3 mb-6">
        <Badge text={user.isVerified ? 'Verified' : 'Not Verified'} className={user.isVerified ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'} />
        <Badge text={user.isBlocked ? 'Blocked' : 'Active'} className={user.isBlocked ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'} />
        <Badge text={user.isNewUser ? 'New User' : 'Existing User'} className={user.isNewUser ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-600'} />
        <Badge text={`Auth: ${user.authProvider || 'local'}`} className="bg-gray-100 text-gray-600" />
      </div>

      {/* Editable toggles */}
      <div className="grid md:grid-cols-2 gap-x-8 gap-y-1">
        <div>
          <h4 className="text-sm font-bold text-gray-600 mb-2">Account Status</h4>
          {isEditing ? (
            <ToggleSwitch label="Verified" checked={form.isVerified} onChange={(v) => setForm((p) => ({ ...p, isVerified: v }))} />
          ) : (
            <DetailField label="Verified" value={user.isVerified ? 'Yes' : 'No'} />
          )}
          <div className="mt-2">
            <ToggleSwitch
              label={user.isBlocked ? 'Blocked (click to unblock)' : 'Active (click to block)'}
              checked={user.isBlocked}
              onChange={() => onBlockToggle(user._id, user.isBlocked)}
              disabled={isBlocking}
            />
          </div>
        </div>

        <div>
          <h4 className="text-sm font-bold text-gray-600 mb-2">Community Settings</h4>
          {isEditing ? (
            <>
              <ToggleSwitch label="Profile Visible in Community" checked={form.communityDefaultVisibility} onChange={(v) => setForm((p) => ({ ...p, communityDefaultVisibility: v }))} />
              <ToggleSwitch label="Hide Regular Status" checked={form.communityHideRegularStatus} onChange={(v) => setForm((p) => ({ ...p, communityHideRegularStatus: v }))} />
            </>
          ) : (
            <>
              <DetailField label="Profile Visible" value={user.communitySettings?.defaultVisibility ? 'Yes' : 'No'} />
              <div className="mt-3"><DetailField label="Hide Regular Status" value={user.communitySettings?.hideMyRegularStatus ? 'Yes' : 'No'} /></div>
            </>
          )}
        </div>
      </div>

      {/* Notification Preferences */}
      <div className="mt-6 pt-4 border-t">
        <h4 className="text-sm font-bold text-gray-600 mb-3">Notification Preferences</h4>
        {isEditing ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <ToggleSwitch label="Push Notifications" checked={form.receivePushNotifications} onChange={(v) => setForm((p) => ({ ...p, receivePushNotifications: v }))} />
            <ToggleSwitch label="Email Notifications" checked={form.receiveEmailNotifications} onChange={(v) => setForm((p) => ({ ...p, receiveEmailNotifications: v }))} />
            <ToggleSwitch label="SMS Notifications" checked={form.receiveSmsNotifications} onChange={(v) => setForm((p) => ({ ...p, receiveSmsNotifications: v }))} />
            <ToggleSwitch label="WhatsApp Notifications" checked={form.receiveWhatsappNotifications} onChange={(v) => setForm((p) => ({ ...p, receiveWhatsappNotifications: v }))} />
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <Badge text={`Push: ${np.receivePushNotifications !== false ? 'On' : 'Off'}`} className={np.receivePushNotifications !== false ? 'bg-green-50 text-green-600' : 'bg-gray-100 text-gray-500'} />
            <Badge text={`Email: ${np.receiveEmailNotifications !== false ? 'On' : 'Off'}`} className={np.receiveEmailNotifications !== false ? 'bg-green-50 text-green-600' : 'bg-gray-100 text-gray-500'} />
            <Badge text={`SMS: ${np.receiveSmsNotifications !== false ? 'On' : 'Off'}`} className={np.receiveSmsNotifications !== false ? 'bg-green-50 text-green-600' : 'bg-gray-100 text-gray-500'} />
            <Badge text={`WhatsApp: ${np.receiveWhatsappNotifications !== false ? 'On' : 'Off'}`} className={np.receiveWhatsappNotifications !== false ? 'bg-green-50 text-green-600' : 'bg-gray-100 text-gray-500'} />
          </div>
        )}
      </div>

      {/* Read-only system info */}
      <div className="mt-6 pt-4 border-t grid md:grid-cols-3 gap-4">
        <DetailField label="Monthly Credit Points" value={user.monthlyCreditPoints ?? 0} />
        <DetailField label="Auth Provider" value={user.authProvider || 'local'} />
        <DetailField label="Referral Code" value={user.referral_code} />
      </div>

      {/* Credit History — moved to Finance → Credits Ledger */}
      <div className="mt-6 border-t pt-4">
        <p className="text-sm text-gray-500">
          📊 Credit history for this user is available in the{' '}
          <strong>Finance Dashboard → Credits Ledger</strong> tab, where you can view aggregate
          balances and full transaction history across all users.
        </p>
      </div>
    </SectionCard>
  );
};

/* ─── Locations Tab ─── */
const AddressFields = ({ prefix, label, data, form, setForm, isEditing }) => {
  const handleChange = (e) => {
    const field = e.target.name;
    setForm((p) => ({ ...p, [prefix]: { ...p[prefix], [field]: e.target.value } }));
  };
  const addr = isEditing ? form[prefix] : data;

  return (
    <div className="mb-6">
      <h4 className="text-sm font-bold text-gray-600 mb-3">{label}</h4>
      <div className="grid md:grid-cols-2 gap-4">
        {isEditing ? (
          <>
            <EditableInput label="Street" name="street" value={addr.street} onChange={handleChange} />
            <EditableInput label="City" name="city" value={addr.city} onChange={handleChange} />
            <EditableInput label="State" name="state" value={addr.state} onChange={handleChange} />
            <EditableInput label="Pincode" name="pincode" value={addr.pincode} onChange={handleChange} />
            <EditableInput label="Country" name="country" value={addr.country} onChange={handleChange} />
          </>
        ) : (
          <>
            <DetailField label="Street" value={addr?.street} />
            <DetailField label="City" value={addr?.city} />
            <DetailField label="State" value={addr?.state} />
            <DetailField label="Pincode" value={addr?.pincode} />
            <DetailField label="Country" value={addr?.country} />
          </>
        )}
      </div>
    </div>
  );
};

export const LocationsTab = ({ user, form, setForm, isEditing, onEdit, onCancel, onSave, isSaving }) => (
  <SectionCard title="Locations" isEditing={isEditing} onToggleEdit={onEdit} onSave={onSave} onCancel={onCancel} isSaving={isSaving}>
    <AddressFields prefix="address" label="Residential Address" data={user.address} form={form} setForm={setForm} isEditing={isEditing} />
    <div className="border-t pt-4">
      <AddressFields prefix="workLocation" label="Work Location" data={user.workLocation} form={form} setForm={setForm} isEditing={isEditing} />
    </div>
  </SectionCard>
);

/* ─── Lead Management Tab (read-only) ─── */
export const LeadManagementTab = ({ user }) => {
  const statusStyle = LEAD_STATUS_STYLES[user.leadStatus] || 'bg-gray-100 text-gray-600';
  const tags = user.leadTags || [];

  return (
    <SectionCard title="Lead Management">
      <div className="grid md:grid-cols-2 gap-5">
        <DetailField label="Lead Status">
          <Badge text={user.leadStatus || 'N/A'} className={statusStyle} />
        </DetailField>
        <DetailField label="Lead Source" value={user.leadSource} />
        <DetailField label="Lead Owner" value={user.leadOwner} />
        <DetailField label="Lead City" value={user.leadCity} />
        <DetailField label="Next Follow-Up" value={formatDateShort(user.leadNextFollowUp)} />
        <DetailField label="Tags">
          {tags.length > 0 ? (
            <div className="flex flex-wrap gap-1.5">
              {tags.map((t, i) => (
                <span key={i} className="px-2 py-0.5 bg-gray-100 text-gray-600 rounded-full text-xs">{t}</span>
              ))}
            </div>
          ) : 'N/A'}
        </DetailField>
        <div className="md:col-span-2">
          <DetailField label="Lead Notes" value={user.leadNotes} />
        </div>
      </div>
    </SectionCard>
  );
};
