import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import AdminPortalHeader from '@/components/AdminPortalHeader';
import Icon from '../../../components/Icon/Icon';
import Button from '../../../components/common/Button';
import { mockLeadsData } from './mockLeads';
import toastService from '../../../utils/toastService';

const AdminLeadDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();

    // Use local state to simulate backend updates
    const [lead, setLead] = useState(null);
    const [newNote, setNewNote] = useState('');

    useEffect(() => {
        // In a real app this would fetch from an API
        const found = mockLeadsData.find(l => l._id === id);
        if (found) {
            setLead({ ...found });
        }
    }, [id]);

    if (!lead) {
        return (
            <div className="p-6">
                <p>Loading lead details or Lead not found...</p>
            </div>
        );
    }

    const handleAddNote = (e) => {
        e.preventDefault();
        if (!newNote.trim()) return;

        const newActivity = {
            id: Date.now(),
            type: 'note',
            text: newNote,
            date: new Date().toISOString()
        };

        setLead(prev => ({
            ...prev,
            activities: [newActivity, ...(prev.activities || [])],
        }));
        setNewNote('');
    };

    const handleConvert = (targetType) => {
        setLead(prev => ({
            ...prev,
            status: 'Converted',
            activities: [
                {
                    id: Date.now(),
                    type: 'system',
                    text: `Lead converted to ${targetType}.`,
                    date: new Date().toISOString()
                },
                ...(prev.activities || [])
            ]
        }));
        toastService.success(`Lead successfully converted to ${targetType}!`);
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
            <span className={`px-3 py-1 rounded-full text-xs font-semibold ${map[status] || 'bg-gray-200 text-gray-700'}`}>
                {status}
            </span>
        );
    };

    return (
        <>
            <AdminPortalHeader title="Lead Details" />
            <div className="p-4 sm:p-6 max-w-7xl mx-auto">

                {/* Top actions */}
                <div className="flex justify-between flex-wrap gap-4 mb-6">
                    <button
                        onClick={() => navigate(-1)}
                        className="flex items-center text-primary font-medium hover:underline"
                    >
                        ← Back to Leads
                    </button>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                    {/* Core Fields Card */}
                    <div className="lg:col-span-2 bg-white rounded-lg shadow border p-6">
                        <div className="flex justify-between items-start mb-6">
                            <div>
                                <h2 className="text-2xl font-bold">{lead.name}</h2>
                                <p className="text-gray-500">{lead.type}</p>
                            </div>
                            {renderStatusBadge(lead.status)}
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-4 gap-x-8">
                            <div>
                                <p className="text-sm text-gray-500 font-medium">Email</p>
                                <p className="text-gray-900">{lead.email}</p>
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
                                <p className="text-gray-900">{lead.source}</p>
                            </div>
                            <div>
                                <p className="text-sm text-gray-500 font-medium">Owner</p>
                                <p className="text-gray-900">{lead.owner || 'Unassigned'}</p>
                            </div>
                            <div>
                                <p className="text-sm text-gray-500 font-medium">Next Follow Up</p>
                                <p className="text-gray-900">
                                    {lead.nextFollowUp ? new Date(lead.nextFollowUp).toLocaleDateString() : 'None setup'}
                                </p>
                            </div>
                            <div className="sm:col-span-2">
                                <p className="text-sm text-gray-500 font-medium">Tags</p>
                                <div className="flex gap-2 mt-1 flex-wrap">
                                    {lead.tags && Array.isArray(lead.tags) ? lead.tags.map(t => (
                                        <span key={t} className="bg-gray-100 border border-gray-200 text-gray-700 px-2 py-1 rounded text-xs">
                                            {t}
                                        </span>
                                    )) : 'No tags'}
                                </div>
                            </div>
                            <div className="sm:col-span-2">
                                <p className="text-sm text-gray-500 font-medium">Notes</p>
                                <p className="text-gray-900 mt-1 whitespace-pre-wrap">{lead.notes || 'No general notes.'}</p>
                            </div>
                        </div>
                    </div>

                    {/* Activity Timeline Card */}
                    <div className="lg:col-span-1 bg-white rounded-lg shadow border p-6 flex flex-col h-[600px]">
                        <h3 className="text-lg font-bold mb-4">Activity Timeline</h3>

                        <form onSubmit={handleAddNote} className="mb-6 flex gap-2">
                            <input
                                type="text"
                                placeholder="Add a fast note..."
                                className="flex-grow p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-primary text-sm"
                                value={newNote}
                                onChange={e => setNewNote(e.target.value)}
                            />
                            <button
                                type="submit"
                                className="bg-primary text-white p-2 rounded-md hover:bg-opacity-90"
                            >
                                Add
                            </button>
                        </form>

                        <div className="flex-grow overflow-y-auto space-y-4 pr-2">
                            {lead.activities && lead.activities.length > 0 ? (
                                lead.activities.map((activity) => (
                                    <div key={activity.id} className="relative pl-6 border-l-2 border-gray-200 pb-2 last:pb-0">
                                        <div className="absolute -left-[9px] top-0 w-4 h-4 rounded-full bg-primary ring-4 ring-white" />
                                        <p className="text-xs text-gray-500 mb-1">
                                            {new Date(activity.date).toLocaleString()}
                                            <span className="ml-2 uppercase bg-gray-100 px-1 rounded">{activity.type}</span>
                                        </p>
                                        <p className="text-sm text-gray-800">{activity.text}</p>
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
