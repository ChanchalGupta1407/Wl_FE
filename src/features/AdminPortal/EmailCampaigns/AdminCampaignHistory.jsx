import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AdminCampaignsTable from './AdminCampaignsTable';
import AdminPortalHeader from '@/components/AdminPortalHeader';
import Icon from '../../../components/Icon/Icon';
import toastService from '../../../utils/toastService';
import {
  useGetAdminCampaignsQuery,
  useDeleteAdminCampaignMutation,
  useCreateAdminCampaignMutation,
} from '@/store/services/adminApi';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '../../BookingOverview/ui/select';

// ─── Campaign Detail Modal ─────────────────────────────────────────────────────
const CampaignDetailModal = ({ campaign, onClose }) => {
    const [showBody, setShowBody] = useState(false);

    if (!campaign) return null;

    const statusColor = {
        Draft: 'bg-gray-100 text-gray-700',
        Scheduled: 'bg-blue-100 text-blue-700',
        Sending: 'bg-yellow-100 text-yellow-700',
        Sent: 'bg-green-100 text-green-700',
        Failed: 'bg-red-100 text-red-700',
    };

    const DetailRow = ({ label, value }) => (
        <div className="flex justify-between items-start py-2 border-b last:border-0 gap-4">
            <span className="text-sm text-gray-500 font-medium shrink-0 w-36">{label}</span>
            <span className="text-sm text-gray-900 text-right">{value || '—'}</span>
        </div>
    );

    const audience = campaign.audienceFilter || {};
    const audienceSummary = (() => {
        if (!audience || audience.role === 'all') return 'All Users';
        const parts = [];
        if (audience.role && audience.role !== 'all') parts.push(`Role: ${audience.role}`);
        if (audience.city) parts.push(`City: ${audience.city}`);
        if (audience.lastActivityDays) parts.push(`Active ≤ ${audience.lastActivityDays} days`);
        if (audience.tags?.length) parts.push(`Tags: ${audience.tags.join(', ')}`);
        return parts.length > 0 ? parts.join(' · ') : 'All Users';
    })();

    const metrics = campaign.metrics || {};
    const openRate = metrics.totalSent > 0
        ? `${((metrics.opens / metrics.totalSent) * 100).toFixed(1)}%`
        : '—';

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-xl max-h-[90vh] flex flex-col">
                {/* Header */}
                <div className="flex items-start justify-between px-5 py-4 border-b">
                    <div>
                        <div className="flex items-center gap-2 mb-1">
                            <h3 className="text-base font-bold text-gray-900 truncate max-w-xs">{campaign.name}</h3>
                            <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${statusColor[campaign.status] || statusColor.Draft}`}>
                                {campaign.status}
                            </span>
                        </div>
                        <p className="text-xs text-gray-500">Campaign Details</p>
                    </div>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-700 transition-colors p-1 mt-0.5">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                <div className="overflow-y-auto flex-1 px-5 py-4 space-y-5">
                    {/* Metrics Row */}
                    <div className="grid grid-cols-3 gap-3">
                        {[
                            { label: 'Recipients', value: campaign.recipientsCount || 0 },
                            { label: 'Delivered', value: metrics.totalSent || 0 },
                            { label: 'Opens', value: metrics.opens || 0 },
                        ].map(({ label, value }) => (
                            <div key={label} className="bg-gray-50 rounded-lg p-3 text-center border border-gray-100">
                                <p className="text-2xl font-bold text-[#0d9488]">{value}</p>
                                <p className="text-xs text-gray-500 mt-0.5">{label}</p>
                            </div>
                        ))}
                    </div>
                    {metrics.opens > 0 && (
                        <p className="text-xs text-gray-500 text-center -mt-2">
                            Open rate: <strong>{openRate}</strong>
                        </p>
                    )}

                    {/* Campaign Info */}
                    <div className="rounded-lg border border-gray-100 px-4 py-1">
                        <DetailRow label="Subject" value={campaign.subject} />
                        <DetailRow label="From" value={campaign.fromName ? `${campaign.fromName}${campaign.fromEmail ? ` <${campaign.fromEmail}>` : ''}` : campaign.fromEmail} />
                        <DetailRow label="Reply-To" value={campaign.replyTo} />
                        <DetailRow label="Audience" value={audienceSummary} />
                        <DetailRow
                            label="Created"
                            value={campaign.createdAt ? new Date(campaign.createdAt).toLocaleString() : '—'}
                        />
                        {campaign.scheduledAt && (
                            <DetailRow
                                label="Scheduled At"
                                value={new Date(campaign.scheduledAt).toLocaleString()}
                            />
                        )}
                        {campaign.sentAt && (
                            <DetailRow
                                label="Sent At"
                                value={new Date(campaign.sentAt).toLocaleString()}
                            />
                        )}
                        {metrics.totalFailed > 0 && (
                            <DetailRow label="Delivery Failures" value={metrics.totalFailed} />
                        )}
                    </div>

                    {/* Email Body Preview Toggle */}
                    {campaign.htmlContent && (
                        <div>
                            <button
                                type="button"
                                onClick={() => setShowBody(b => !b)}
                                className="text-sm text-[#0d9488] underline underline-offset-2 font-medium hover:text-teal-700 transition-colors"
                            >
                                {showBody ? '▲ Hide email body' : '▼ Preview email body'}
                            </button>
                            {showBody && (
                                <div className="mt-3 border border-gray-200 rounded-md overflow-hidden">
                                    <div className="bg-gray-50 px-3 py-1.5 text-xs text-gray-500 border-b font-medium">
                                        Email Body Preview
                                    </div>
                                    <div
                                        className="p-4 text-sm text-gray-800 max-h-64 overflow-y-auto"
                                        dangerouslySetInnerHTML={{ __html: campaign.htmlContent }}
                                    />
                                </div>
                            )}
                        </div>
                    )}
                </div>

                <div className="px-5 py-3 border-t bg-gray-50 flex justify-end">
                    <button
                        onClick={onClose}
                        className="px-5 py-2 text-sm bg-white border border-gray-300 rounded-md hover:bg-gray-50 transition-colors font-medium"
                    >
                        Close
                    </button>
                </div>
            </div>
        </div>
    );
};

// ─── Main Component ─────────────────────────────────────────────────────────────
const AdminCampaignHistory = () => {
    const navigate = useNavigate();
    const [searchTerm, setSearchTerm] = useState('');
    const [filterStatus, setFilterStatus] = useState('all');
    const [page, setPage] = useState(1);
    const [selectedCampaign, setSelectedCampaign] = useState(null);
    const itemsPerPage = 10;

    const { data: campaignsResponse, isLoading } = useGetAdminCampaignsQuery({
        page,
        limit: itemsPerPage,
        status: filterStatus === 'all' ? undefined : filterStatus,
        search: searchTerm || undefined,
    });

    const [deleteCampaign] = useDeleteAdminCampaignMutation();
    const [createCampaign] = useCreateAdminCampaignMutation();

    const paginatedCampaigns = campaignsResponse?.data || [];
    const totalCount = campaignsResponse?.pagination?.total || 0;

    const handlePageChange = (newPage) => setPage(newPage);

    const handleCreate = () => navigate('/admin/email-campaigns/create');

    const handleDelete = async (campaign) => {
        if (window.confirm(`Are you sure you want to delete campaign "${campaign.name}"?`)) {
            try {
                await deleteCampaign(campaign._id).unwrap();
                toastService.success(`Campaign "${campaign.name}" deleted.`);
            } catch {
                toastService.error('Failed to delete campaign.');
            }
        }
    };

    const handleClone = async (campaign) => {
        try {
            const clonedData = {
                name: `${campaign.name} (Copy)`,
                subject: campaign.subject,
                htmlContent: campaign.htmlContent,
                audienceFilter: campaign.audienceFilter,
                fromName: campaign.fromName,
                fromEmail: campaign.fromEmail,
                replyTo: campaign.replyTo,
            };
            await createCampaign(clonedData).unwrap();
            toastService.success('Campaign cloned successfully.');
        } catch {
            toastService.error('Failed to clone campaign.');
        }
    };

    if (isLoading) return <div className="p-8 text-center text-gray-500">Loading campaigns...</div>;

    return (
        <>
            <AdminPortalHeader title="Email Campaigns" />

            {/* Detail Modal */}
            {selectedCampaign && (
                <CampaignDetailModal
                    campaign={selectedCampaign}
                    onClose={() => setSelectedCampaign(null)}
                />
            )}

            <div className="p-4 sm:p-6 lg:p-4 overflow-x-hidden">
                <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center mb-4 space-y-4 sm:space-y-0 text-sm">
                    <p className="text-gray-600">
                        Manage your marketing and outreach campaigns. Send announcements to venues, corporate accounts, or individual users.
                    </p>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center gap-3 mb-4 w-full">
                    {/* Search */}
                    <div className="relative flex-grow">
                        <Icon name="Search" className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Search by campaign name or subject..."
                            className="form-input pl-10 pr-4 py-2 border rounded-md w-full"
                            value={searchTerm}
                            onChange={(e) => { setSearchTerm(e.target.value); setPage(1); }}
                        />
                    </div>

                    {/* Controls */}
                    <div className="flex items-center gap-3 flex-shrink-0">
                        <Select
                            variant="modern"
                            value={filterStatus}
                            onValueChange={(val) => { setFilterStatus(val); setPage(1); }}
                        >
                            <SelectTrigger className="form-select px-4 py-2 border rounded-md w-44">
                                <SelectValue placeholder="All Statuses" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All Statuses</SelectItem>
                                <SelectItem value="Draft">Draft</SelectItem>
                                <SelectItem value="Scheduled">Scheduled</SelectItem>
                                <SelectItem value="Sending">Sending</SelectItem>
                                <SelectItem value="Sent">Sent</SelectItem>
                                <SelectItem value="Failed">Failed</SelectItem>
                            </SelectContent>
                        </Select>
                        <button
                            className="bg-gray-100 text-gray-700 border border-gray-300 py-2 px-4 rounded hover:bg-gray-200 transition-colors text-sm"
                            onClick={() => { setSearchTerm(''); setFilterStatus('all'); setPage(1); }}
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
                        onView={(row) => setSelectedCampaign(row)}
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
