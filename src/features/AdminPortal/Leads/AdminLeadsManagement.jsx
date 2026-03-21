import React, { useState, useEffect } from 'react';
import AdminLeadsTable from './AdminLeadsTable';
import AdminLeadFormModal from './AdminLeadFormModal';
import { mockLeadsData } from './mockLeads';
import AdminPortalHeader from '@/components/AdminPortalHeader';
import Icon from '../../../components/Icon/Icon';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '../../BookingOverview/ui/select';

const AdminLeadsManagement = () => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterStatus, setFilterStatus] = useState('all');
    const [filterType, setFilterType] = useState('all');
    const [page, setPage] = useState(1);
    const itemsPerPage = 10;

    // Local state to simulate a backend for UI purposes
    const [leads, setLeads] = useState(mockLeadsData);

    // Filtering logic
    const filteredLeads = leads.filter((lead) => {
        const matchesSearch =
            lead.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            lead.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
            lead.phone.includes(searchTerm);
        const matchesStatus = filterStatus === 'all' || lead.status === filterStatus;
        const matchesType = filterType === 'all' || lead.type === filterType;
        return matchesSearch && matchesStatus && matchesType;
    });

    // Pagination logic
    const totalCount = filteredLeads.length;
    const startIndex = (page - 1) * itemsPerPage;
    const paginatedLeads = filteredLeads.slice(startIndex, startIndex + itemsPerPage);

    const handlePageChange = (newPage) => {
        setPage(newPage);
    };

    const handleDelete = (leadId) => {
        setLeads((prev) => prev.filter((l) => l._id !== leadId));
    };

    const handleStatusUpdate = (leadId, newStatus) => {
        setLeads((prev) =>
            prev.map((l) => (l._id === leadId ? { ...l, status: newStatus } : l))
        );
    };

    return (
        <>
            <AdminPortalHeader title="Leads Management" />
            <div className="p-4 sm:p-6 lg:p-4 overflow-x-hidden">
                <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center mb-4 space-y-4 sm:space-y-0">

                    <div className="flex flex-col sm:flex-row items-center space-y-4 sm:space-y-0 sm:space-x-4 w-full md:w-auto lg:w-full">
                        <div className="relative w-full md:flex-grow lg:w-full">
                            <Icon name="Search" className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                            <input
                                type="text"
                                placeholder="Search leads by name, email or phone..."
                                className="form-input pl-10 pr-4 py-2 border rounded-md w-full"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>

                        <div className="flex-grow hidden lg:block xl:block"></div>

                        <div className="flex flex-col sm:flex-row items-center space-y-4 sm:space-y-0 sm:space-x-4 w-full sm:w-auto">
                            <Select
                                variant="modern"
                                value={filterStatus || 'all'}
                                onValueChange={(val) => setFilterStatus(val)}
                            >
                                <SelectTrigger className="form-select px-4 py-2 border rounded-md w-full sm:w-40">
                                    <SelectValue placeholder="All Statuses" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">All Statuses</SelectItem>
                                    <SelectItem value="New">New</SelectItem>
                                    <SelectItem value="Contacted">Contacted</SelectItem>
                                    <SelectItem value="Meeting/Demo">Meeting/Demo</SelectItem>
                                    <SelectItem value="Negotiation">Negotiation</SelectItem>
                                    <SelectItem value="Converted">Converted</SelectItem>
                                    <SelectItem value="Lost">Lost</SelectItem>
                                </SelectContent>
                            </Select>

                            <Select
                                variant="modern"
                                value={filterType || 'all'}
                                onValueChange={(val) => setFilterType(val)}
                            >
                                <SelectTrigger className="form-select px-4 py-2 border rounded-md w-full sm:w-40">
                                    <SelectValue placeholder="All Types" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">All Types</SelectItem>
                                    <SelectItem value="Venue">Venue</SelectItem>
                                    <SelectItem value="Corporate">Corporate</SelectItem>
                                    <SelectItem value="Individual user">Individual user</SelectItem>
                                </SelectContent>
                            </Select>

                            <button
                                className="bg-primary white-text py-2 px-4 rounded w-full sm:w-auto"
                                onClick={() => {
                                    setSearchTerm('');
                                    setFilterStatus('all');
                                    setFilterType('all');
                                    setPage(1);
                                }}
                            >
                                Reset
                            </button>

                            <button
                                className="bg-primary flex gap-2 white-text py-2 px-6 rounded w-full sm:w-auto items-center justify-center text-nowrap"
                                onClick={() => setIsModalOpen(true)}
                            >
                                <Icon name="PlusWhite" className="w-6 h-6" /> Add Lead
                            </button>
                        </div>
                    </div>
                </div>

                <div className="mt-4">
                    <AdminLeadsTable
                        leads={paginatedLeads}
                        onDelete={handleDelete}
                        onUpdateStatus={handleStatusUpdate}
                        page={page}
                        itemsPerPage={itemsPerPage}
                        totalCount={totalCount}
                        onPageChange={handlePageChange}
                        refreshData={() => {
                            // Usually calls refetch from RTK Query, but here we update mock local state in the modal handlers directly or let context handle it. Let's rely on local storage or just keep it simple.
                        }}
                    />
                </div>

                {isModalOpen && (
                    <AdminLeadFormModal
                        isOpen={isModalOpen}
                        onClose={() => setIsModalOpen(false)}
                        onSuccess={(newLead) => {
                            setLeads((prev) => [{ ...newLead, _id: `L-${Date.now()}` }, ...prev]);
                            setIsModalOpen(false);
                        }}
                    />
                )}
            </div>
        </>
    );
};

export default AdminLeadsManagement;
