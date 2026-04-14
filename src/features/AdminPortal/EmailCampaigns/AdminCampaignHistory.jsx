import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AdminCampaignsTable from './AdminCampaignsTable';
import { mockCampaignsData } from './mockCampaigns';
import AdminPortalHeader from '@/components/AdminPortalHeader';
import Icon from '../../../components/Icon/Icon';
import toastService from '../../../utils/toastService';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '../../BookingOverview/ui/select';

const AdminCampaignHistory = () => {
    const navigate = useNavigate();
    const [searchTerm, setSearchTerm] = useState('');
    const [filterStatus, setFilterStatus] = useState('all');
    const [page, setPage] = useState(1);
    const itemsPerPage = 10;

    // Local state to simulate backend
    const [campaigns, setCampaigns] = useState(mockCampaignsData);

    const filteredCampaigns = campaigns.filter((campaign) => {
        const matchesSearch =
            campaign.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            campaign.subject.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesStatus = filterStatus === 'all' || campaign.status === filterStatus;
        return matchesSearch && matchesStatus;
    });

    const totalCount = filteredCampaigns.length;
    const startIndex = (page - 1) * itemsPerPage;
    const paginatedCampaigns = filteredCampaigns.slice(startIndex, startIndex + itemsPerPage);

    const handlePageChange = (newPage) => {
        setPage(newPage);
    };

    const handleCreate = () => {
        navigate('/admin/email-campaigns/create');
    };

    const handleDelete = (campaign) => {
        setCampaigns(prev => prev.filter(c => c._id !== campaign._id));
        toastService.success(`Campaign "${campaign.name}" deleted.`);
    };

    const handleClone = (campaign) => {
        const cloned = {
            ...campaign,
            _id: `C-${Date.now()}`,
            name: `${campaign.name} (Copy)`,
            status: 'Draft',
            createdDate: new Date().toISOString(),
            sentTime: null,
            metrics: { totalRecipients: 0, opens: 0, clicks: 0 }
        };
        setCampaigns([cloned, ...campaigns]);
        toastService.success('Campaign cloned successfully.');
    };

    return (
        <>
            <AdminPortalHeader title="Email Campaigns" />

            <div className="p-4 sm:p-6 lg:p-4 overflow-x-hidden">
                <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center mb-4 space-y-4 sm:space-y-0 text-sm">
                    <p className="text-gray-600">
                        Manage your marketing and outreach campaigns. Send announcements to venues, corporate accounts, or individual users.
                    </p>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center gap-3 mb-4 w-full">
                    {/* Search — grows to fill left side */}
                    <div className="relative flex-grow">
                        <Icon name="Search" className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Search by campaign name or subject..."
                            className="form-input pl-10 pr-4 py-2 border rounded-md w-full"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>

                    {/* Controls pinned to the right */}
                    <div className="flex items-center gap-3 flex-shrink-0">
                        <Select
                            variant="modern"
                            value={filterStatus}
                            onValueChange={(val) => setFilterStatus(val)}
                        >
                            <SelectTrigger className="form-select px-4 py-2 border rounded-md w-44">
                                <SelectValue placeholder="All Statuses" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All Statuses</SelectItem>
                                <SelectItem value="Draft">Draft</SelectItem>
                                <SelectItem value="Scheduled">Scheduled</SelectItem>
                                <SelectItem value="Sent">Sent</SelectItem>
                            </SelectContent>
                        </Select>
                        <button
                            className="bg-[#0d9488] text-white py-2 px-4 rounded hover:bg-opacity-90 transition-colors"
                            onClick={() => {
                                setSearchTerm('');
                                setFilterStatus('all');
                                setPage(1);
                            }}
                        >
                            Reset
                        </button>

                        <button
                            className="bg-[#0d9488] flex gap-2 text-white py-2 px-6 rounded items-center justify-center text-nowrap hover:bg-opacity-90 transition-colors"
                            onClick={handleCreate}
                        >
                            <Icon name="PlusWhite" className="w-5 h-5" />
                            <span>New Campaign</span>
                        </button>
                    </div>
                </div>

                <div className="mt-4 bg-white shadow rounded-lg p-2 border border-gray-100">
                    <AdminCampaignsTable
                        campaigns={paginatedCampaigns}
                        onView={(row) => alert(`Details for ${row.name} would be shown here.`)}
                        onClone={handleClone}
                        onDelete={handleDelete}
                        page={page}
                        itemsPerPage={itemsPerPage}
                        totalCount={totalCount}
                        onPageChange={handlePageChange}
                    />
                </div>
            </div>
        </>
    );
};

export default AdminCampaignHistory;
