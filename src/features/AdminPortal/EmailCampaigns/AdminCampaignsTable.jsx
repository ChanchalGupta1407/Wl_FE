import React from 'react';
import DataTable from '../../../components/DataTable';
import Icon from '../../../components/Icon/Icon';
import ActionMenu from '../../../components/common/ActionMenu';

const AdminCampaignsTable = ({
    campaigns,
    onView,
    onClone,
    onDelete,
    page,
    itemsPerPage,
    totalCount,
    onPageChange
}) => {
    const renderStatusBadge = (status) => {
        const map = {
            Draft: 'bg-gray-200 text-gray-700',
            Scheduled: 'bg-blue-100 text-blue-700',
            Sending: 'bg-yellow-100 text-yellow-700',
            Sent: 'bg-green-100 text-green-700',
        };

        return (
            <span
                className={`px-3 py-1 rounded-full text-xs font-semibold ${map[status] || 'bg-gray-200 text-gray-700'
                    }`}
            >
                {status}
            </span>
        );
    };

    const actionItems = [
        {
            label: 'View Details',
            icon: <Icon name="EyeVisible" className="w-10 h-10" />,
            onClick: (row) => onView(row),
        },
        {
            label: 'Clone',
            icon: <Icon name="Reset" className="w-10 h-10" />, // Closest commonly available icon
            onClick: (row) => onClone(row),
        },
        {
            label: 'Delete',
            icon: <Icon name="Delete" className="w-10 h-10" />,
            onClick: (row) => onDelete(row),
        },
    ];

    const columns = [
        { label: 'Name', key: 'name' },
        { label: 'Subject', key: 'subject' },
        {
            label: 'Audience',
            key: 'audienceDefinition',
            render: (val) => <span className="text-xs truncate max-w-xs inline-block">{val}</span>
        },
        {
            label: 'Metrics',
            key: 'metrics',
            render: (m) => (
                <div className="flex flex-col text-xs text-gray-600">
                    <span>Recipients: {m.totalRecipients}</span>
                    <span>Opens: {m.opens}</span>
                    <span>Clicks: {m.clicks}</span>
                </div>
            )
        },
        {
            label: 'Created',
            key: 'createdDate',
            render: (value) => new Date(value).toLocaleDateString(),
        },
        {
            label: 'Status',
            key: 'status',
            render: (value) => renderStatusBadge(value),
        },
        {
            label: 'Actions',
            key: 'actions',
            render: (_, row) => <ActionMenu row={row} actions={actionItems} />,
        },
    ];

    return (
        <DataTable
            columns={columns}
            data={campaigns}
            keyField="_id"
            page={page}
            itemsPerPage={itemsPerPage}
            totalCount={totalCount}
            onPageChange={onPageChange}
        />
    );
};

export default AdminCampaignsTable;
