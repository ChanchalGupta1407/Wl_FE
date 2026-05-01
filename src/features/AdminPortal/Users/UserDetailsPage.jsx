import { useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Loading from '../../../components/Loading';
import { useGetUserByIdQuery } from '../../../store/services/userApi';
import { useUpdateAdminUserMutation, useBlockUserMutation } from '../../../store/services/adminApi';
import toastService from '../../../utils/toastService';
import { Badge } from './UserDetailsUI';
import {
  TABS, LEAD_TAB, formatRole,
  initFormData, buildGeneralPayload, buildRolePayload, buildSystemPayload, buildLocationPayload,
} from './userDetailsHelpers';
import {
  GeneralInfoTab, RoleProfessionalTab, SystemPreferencesTab, LocationsTab, LeadManagementTab,
} from './UserDetailsTabs';

const UserDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const { data, isLoading, refetch } = useGetUserByIdQuery(id);
  const [updateAdminUser, { isLoading: isSaving }] = useUpdateAdminUserMutation();
  const [blockUser, { isLoading: isBlocking }] = useBlockUserMutation();

  const [activeTab, setActiveTab] = useState('general');
  const [editingTab, setEditingTab] = useState(null);
  const [formData, setFormData] = useState({});

  const user = data?.data?.user;

  // Build tab list (add Lead tab conditionally)
  const tabs = user?.isLead ? [...TABS, LEAD_TAB] : TABS;

  // ─── Edit lifecycle ───
  const startEditing = useCallback((tabId) => {
    setFormData(initFormData(user));
    setEditingTab(tabId);
  }, [user]);

  const cancelEditing = useCallback(() => {
    setEditingTab(null);
    setFormData({});
  }, []);

  const handleSave = useCallback(async (tabId) => {
    let payload;
    switch (tabId) {
      case 'general': payload = buildGeneralPayload(formData); break;
      case 'role': payload = buildRolePayload(formData); break;
      case 'system': payload = buildSystemPayload(formData); break;
      case 'locations': payload = buildLocationPayload(formData); break;
      default: return;
    }

    try {
      await updateAdminUser({ userId: id, ...payload }).unwrap();
      toastService.success('User updated successfully!');
      setEditingTab(null);
      refetch();
    } catch (err) {
      toastService.error(err?.data?.message || 'Failed to update user.');
    }
  }, [formData, id, updateAdminUser, refetch]);

  const handleBlockToggle = useCallback(async (userId, currentlyBlocked) => {
    try {
      await blockUser({ userId, isBlocked: !currentlyBlocked }).unwrap();
      toastService.success(currentlyBlocked ? 'User unblocked' : 'User blocked');
      refetch();
    } catch (err) {
      toastService.error(err?.data?.message || 'Failed to update block status.');
    }
  }, [blockUser, refetch]);

  // ─── Render ───
  if (isLoading) return <Loading />;
  if (!user) return <p className="p-6 text-gray-500">User not found</p>;

  // Common props for tab components
  const tabProps = (tabId) => ({
    user,
    form: formData,
    setForm: setFormData,
    isEditing: editingTab === tabId,
    onEdit: () => startEditing(tabId),
    onCancel: cancelEditing,
    onSave: () => handleSave(tabId),
    isSaving,
  });

  return (
    <div className="min-h-screen bg-gray-50 p-4 sm:p-6 lg:px-6 lg:py-4">
      <div className="max-w-5xl mx-auto">
        {/* Back */}
        <button
          onClick={() => navigate(-1)}
          className="mb-5 inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-[#0d9488] transition"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
          Back
        </button>

        {/* ─── Profile Header ─── */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-6 flex flex-col sm:flex-row items-center gap-5">
          <div className="h-20 w-20 rounded-full overflow-hidden border-2 border-gray-100 shadow-sm flex-shrink-0">
            {user.profile_img || user.photoURL ? (
              <img src={user.profile_img || user.photoURL} alt="profile" className="w-full h-full object-cover" />
            ) : (
              <div className="flex items-center justify-center h-full bg-teal-50 text-[#0d9488] text-xl font-bold">
                {(user.name || 'U').charAt(0).toUpperCase()}
              </div>
            )}
          </div>
          <div className="text-center sm:text-left">
            <h1 className="text-2xl font-bold text-gray-900">{user.name}</h1>
            <p className="text-sm text-gray-500 mt-0.5">{user.email}</p>
            <div className="flex flex-wrap justify-center sm:justify-start gap-2 mt-2">
              <Badge text={formatRole(user.role)} className="bg-teal-50 text-[#0d9488]" />
              <Badge
                text={user.isBlocked ? 'Blocked' : 'Active'}
                className={user.isBlocked ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}
              />
              {user.isVerified && <Badge text="Verified" className="bg-green-50 text-green-600" />}
            </div>
          </div>
        </div>

        {/* ─── Tab Navigation ─── */}
        <div className="mb-6 overflow-x-auto">
          <div className="flex border-b border-gray-200 min-w-max">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => { setActiveTab(tab.id); if (editingTab && editingTab !== tab.id) cancelEditing(); }}
                className={`px-5 py-3 text-sm font-medium whitespace-nowrap transition-colors border-b-2 -mb-px ${
                  activeTab === tab.id
                    ? 'text-[#0d9488] border-[#0d9488]'
                    : 'text-gray-500 border-transparent hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* ─── Tab Content ─── */}
        {activeTab === 'general' && <GeneralInfoTab {...tabProps('general')} />}
        {activeTab === 'role' && <RoleProfessionalTab {...tabProps('role')} />}
        {activeTab === 'system' && (
          <SystemPreferencesTab
            {...tabProps('system')}
            onBlockToggle={handleBlockToggle}
            isBlocking={isBlocking}
          />
        )}
        {activeTab === 'locations' && <LocationsTab {...tabProps('locations')} />}
        {activeTab === 'lead' && user.isLead && <LeadManagementTab user={user} />}
      </div>
    </div>
  );
};

export default UserDetailsPage;
