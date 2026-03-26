import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import DataTable from '../../../components/DataTable';
import Icon from '../../../components/Icon/Icon';
import ActionMenu from '../../../components/common/ActionMenu';
import AdminLeadFormModal from './AdminLeadFormModal';
import toastService from '../../../utils/toastService';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '../../BookingOverview/ui/select';

const AdminLeadsTable = ({
    leads,
    onDelete,
    onUpdateStatus,
    page,
    itemsPerPage,
    totalCount,
    onPageChange,
    refreshData
}) => {
    const navigate = useNavigate();
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [selectedLead, setSelectedLead] = useState(null);

    const handleView = (leadId) => {
        navigate(`/admin/leads/${leadId}`);
    };

    const handleEdit = (lead) => {
        setSelectedLead(lead);
        setIsEditModalOpen(true);
    };

    const handleDelete = (lead) => {
        onDelete(lead._id);
        toastService.success('Lead deleted successfully.');
    };

    const handleModalClose = () => {
        setIsEditModalOpen(false);
        setSelectedLead(null);
    };

    const STATUS_COLORS = {
        New: 'bg-blue-100 text-blue-700',
        Contacted: 'bg-yellow-100 text-yellow-700',
        'Meeting/Demo': 'bg-purple-100 text-purple-700',
        Negotiation: 'bg-orange-100 text-orange-700',
        Converted: 'bg-green-100 text-green-700',
        Lost: 'bg-gray-200 text-gray-700',
    };

    const STATUS_OPTIONS = ['New', 'Contacted', 'Meeting/Demo', 'Negotiation', 'Converted', 'Lost'];

    const renderStatusSelect = (status, row) => (
        <Select
            variant="modern"
            value={status}
            onValueChange={(newStatus) => onUpdateStatus && onUpdateStatus(row._id, newStatus)}
        >
            <SelectTrigger
                className={`px-3 py-1 text-xs font-semibold rounded-lg border border-transparent h-7 hover:border-gray-200 ${
                    STATUS_COLORS[status] || 'bg-gray-100 text-gray-700'
                }`}
            >
                <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
                {STATUS_OPTIONS.map((s) => (
                    <SelectItem key={s} value={s}>{s}</SelectItem>
                ))}
            </SelectContent>
        </Select>
    );

    const actionItems = [
        {
            label: 'View',
            icon: <Icon name="EyeVisible" className="w-10 h-10" />,
            onClick: (row) => handleView(row._id),
        },
        {
            label: 'Edit',
            icon: <Icon name="Edit" className="w-10 h-10" />,
            onClick: (row) => handleEdit(row),
        },
        {
            label: 'Delete',
            icon: <Icon name="Delete" className="w-10 h-10" />,
            onClick: (row) => handleDelete(row),
        },
    ];

    const columns = [
        { label: 'Name', key: 'name' },
        { label: 'Type', key: 'type' },
        { label: 'City', key: 'city' },
        { label: 'Owner', key: 'owner' },
        {
            label: 'Status',
            key: 'status',
            render: (value, row) => renderStatusSelect(value, row),
        },
        {
            label: 'Next Follow Up',
            key: 'nextFollowUp',
            render: (value) => new Date(value).toLocaleDateString(),
        },
        {
            label: 'Actions',
            key: 'actions',
            render: (_, row) => <ActionMenu row={row} actions={actionItems} />,
        },
    ];

    return (
        <>
            <DataTable
                columns={columns}
                data={leads}
                keyField="_id"
                page={page}
                itemsPerPage={itemsPerPage}
                totalCount={totalCount}
                onPageChange={onPageChange}
            />
            {isEditModalOpen && (
                <AdminLeadFormModal
                    isOpen={isEditModalOpen}
                    initialData={selectedLead}
                    onClose={handleModalClose}
                    onSuccess={() => {
                        handleModalClose();
                        refreshData();
                    }}
                />
            )}
        </>
    );
};

export default AdminLeadsTable;
