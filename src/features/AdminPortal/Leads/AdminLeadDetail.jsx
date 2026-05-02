import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import AdminPortalHeader from '@/components/AdminPortalHeader';
import {
  useAddAdminLeadActivityMutation,
  useGetAdminLeadByIdQuery,
} from '@/store/services/adminApi';
import toastService from '../../../utils/toastService';

const AdminLeadDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data: leadResponse, isLoading } = useGetAdminLeadByIdQuery(id, { skip: !id });
  const [addAdminLeadActivity, { isLoading: isAddingNote }] = useAddAdminLeadActivityMutation();

  const [lead, setLead] = useState(null);
  const [newNote, setNewNote] = useState('');

  useEffect(() => {
    if (leadResponse?.data) {
      setLead({ ...leadResponse.data });
    }
  }, [id, leadResponse]);

  const formatLeadDateTime = (value) => {
    if (!value) return 'N/A';
    const date = new Date(value);
    const datePart = new Intl.DateTimeFormat('en-GB', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(date);
    const timePart = new Intl.DateTimeFormat('en-GB', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    }).format(date);

    return `${datePart} ${timePart}`;
  };

  const formatLeadDate = (value) => {
    if (!value) return 'N/A';

    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return 'N/A';

    return new Intl.DateTimeFormat('en-GB', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      timeZone: 'UTC',
    }).format(date);
  };

  if (isLoading || !lead) {
    return (
      <div className="p-6">
        <p>Loading lead details or Lead not found...</p>
      </div>
    );
  }

  const handleAddNote = async (e) => {
    e.preventDefault();
    const trimmedNote = newNote.trim();
    if (!trimmedNote || !id) return;

    try {
      const response = await addAdminLeadActivity({
        leadId: id,
        text: trimmedNote,
        type: 'note',
      }).unwrap();

      if (response?.data) {
        setLead(response.data);
      }
      setNewNote('');
      toastService.success('Activity note added successfully.');
    } catch (err) {
      toastService.error(err?.data?.message || 'Unable to add activity note.');
    }
  };

  const renderStatusBadge = (status) => {
    const map = {
      New: 'bg-blue-100 text-blue-700',
      Contacted: 'bg-yellow-100 text-yellow-700',
      'Meeting/Demo': 'bg-purple-100 text-purple-700',
      Negotiation: 'bg-orange-100 text-orange-700',
      Converted: 'bg-green-100 text-green-700',
      Lost: 'bg-gray-200 text-gray-700',
    };

    return (
      <span
        className={`px-3 py-1 rounded-full text-xs font-semibold ${map[status] || 'bg-gray-200 text-gray-700'}`}
      >
        {status || 'N/A'}
      </span>
    );
  };

  return (
    <>
      <AdminPortalHeader title="Lead Details" />
      <div className="p-4 sm:p-6 max-w-7xl mx-auto">
        <div className="flex justify-between flex-wrap gap-4 mb-6">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center text-[#0d9488] font-medium hover:underline"
          >
            {'<-'} Back to Leads
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-white rounded-lg shadow border p-6">
            <div className="flex justify-between items-start mb-6 gap-4">
              <div>
                <h2 className="text-2xl font-bold break-words">{lead.name || 'N/A'}</h2>
                <p className="text-gray-500">{lead.type || 'Lead'}</p>
              </div>
              {renderStatusBadge(lead.status)}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-4 gap-x-8">
              <div>
                <p className="text-sm text-gray-500 font-medium">Email</p>
                <p className="text-gray-900 break-all">{lead.email || 'N/A'}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500 font-medium">Phone</p>
                <p className="text-gray-900">{lead.phone || 'N/A'}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500 font-medium">City</p>
                <p className="text-gray-900">{lead.city || 'N/A'}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500 font-medium">Source</p>
                <p className="text-gray-900">{lead.source || 'N/A'}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500 font-medium">Owner</p>
                <p className="text-gray-900">{lead.owner || 'N/A'}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500 font-medium">Next Follow Up</p>
                <p className="text-gray-900">{formatLeadDate(lead.nextFollowUp)}</p>
              </div>
              <div className="sm:col-span-2">
                <p className="text-sm text-gray-500 font-medium">Tags</p>
                <div className="flex gap-2 mt-1 flex-wrap">
                  {lead.tags && Array.isArray(lead.tags) && lead.tags.length > 0
                    ? lead.tags.map((tag) => (
                        <span
                          key={tag}
                          className="bg-gray-100 border border-gray-200 text-gray-700 px-2 py-1 rounded text-xs"
                        >
                          {tag}
                        </span>
                      ))
                    : 'N/A'}
                </div>
              </div>
              <div className="sm:col-span-2">
                <p className="text-sm text-gray-500 font-medium">Notes</p>
                <p className="text-gray-900 mt-1 whitespace-pre-wrap">{lead.notes || 'N/A'}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500 font-medium">Created On</p>
                <p className="text-gray-900">{formatLeadDateTime(lead.createdAt)}</p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-1 bg-white rounded-lg shadow border p-6 flex flex-col h-[600px]">
            <h3 className="text-lg font-bold mb-4">Activity Timeline</h3>

            <form onSubmit={handleAddNote} className="mb-6 flex gap-2">
              <input
                type="text"
                placeholder="Add a fast note..."
                className="flex-grow p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-primary text-sm"
                value={newNote}
                onChange={(e) => setNewNote(e.target.value)}
                disabled={isAddingNote}
              />
              <button
                type="submit"
                disabled={isAddingNote}
                className="bg-[#0d9488] text-white p-2 rounded-md hover:bg-opacity-90"
              >
                {isAddingNote ? 'Adding...' : 'Add'}
              </button>
            </form>

            <div className="flex-grow overflow-y-auto space-y-4 pr-2">
              {lead.activities && lead.activities.length > 0 ? (
                lead.activities.map((activity) => (
                  <div
                    key={activity.id}
                    className="relative pl-6 border-l-2 border-gray-200 pb-2 last:pb-0"
                  >
                    <div className="absolute -left-[9px] top-0 w-4 h-4 rounded-full bg-[#0d9488] ring-4 ring-white" />
                    <p className="text-xs text-gray-500 mb-1">
                      {formatLeadDateTime(activity.date)}
                      <span className="ml-2 uppercase bg-gray-100 px-1 rounded">
                        {activity.type || 'note'}
                      </span>
                    </p>
                    <p className="text-sm text-gray-800">{activity.text || 'N/A'}</p>
                  </div>
                ))
              ) : (
                <p className="text-gray-500 text-sm">No activity recorded yet.</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default AdminLeadDetail;
