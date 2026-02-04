import React, { useState } from 'react';
import { toast } from 'react-toastify';
import Icon from '../../../components/Icon/Icon';
import {
  useGetAdminSupportTicketsQuery,
  useUpdateSupportTicketStatusMutation,
} from '../../../store/services/adminApi';
import TicketDetailsModal from './TicketDetailsModal';
import AdminPortalHeader from '../../../components/AdminPortalHeader';
import StatCardAdmin from '../../../components/StatCardAdmin';
import { Label } from '../../BookingOverview/ui/label';
import Button from '../../../components/common/Button';

const STATUS_OPTIONS = ['OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED'];
const PRIORITY_OPTIONS = ['LOW', 'MEDIUM', 'HIGH'];
const CATEGORY_OPTIONS = ['BOOKING_ISSUE', 'PAYMENT_DISPUTE', 'TECHNICAL_ISSUE', 'OTHER'];

const getStatusColor = (status) => {
  switch (status) {
    case 'OPEN':
      return 'bg-blue-100 text-blue-800';
    case 'IN_PROGRESS':
      return 'bg-yellow-100 text-yellow-800';
    case 'RESOLVED':
      return 'bg-green-100 text-green-800';
    case 'CLOSED':
      return 'bg-gray-100 text-gray-800';
    default:
      return 'bg-gray-100 text-gray-800';
  }
};

const getPriorityColor = (priority) => {
  switch (priority) {
    case 'HIGH':
      return 'bg-red-100 text-red-800';
    case 'MEDIUM':
      return 'bg-orange-100 text-orange-800';
    case 'LOW':
      return 'bg-green-100 text-green-800';
    default:
      return 'bg-gray-100 text-gray-800';
  }
};

const getCategoryLabel = (category) => {
  return category?.replace(/_/g, ' ') || 'N/A';
};

const AdminSupportTickets = () => {
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [filters, setFilters] = useState({
    status: '',
    priority: '',
    category: '',
    search: '',
    role: '',
  });
  const [selectedTicket, setSelectedTicket] = useState(null);

  const { data, isLoading, error, refetch } = useGetAdminSupportTicketsQuery({
    page,
    limit,
    ...filters,
  });

  const [updateStatus] = useUpdateSupportTicketStatusMutation();

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters((prev) => ({ ...prev, [name]: value }));
    setPage(1);
  };

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const handleRoleFilter = (roleValue) => {
    setFilters((prev) => ({
      ...prev,
      role: prev.role === roleValue ? '' : roleValue,
    }));
    setPage(1);
  };

  const handleStatusChange = async (ticketId, newStatus) => {
    try {
      await updateStatus({ ticketId, status: newStatus }).unwrap();
      toast.success('Ticket status updated successfully');
      refetch();
    } catch (err) {
      toast.error(err?.data?.message || 'Failed to update status');
    }
  };

  const handleViewDetails = (ticket) => {
    setSelectedTicket(ticket);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-teal-500"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 text-center text-red-600">
        Error loading support tickets. Please try again.
      </div>
    );
  }

  const tickets = data?.data || [];
  const pagination = data?.pagination || {};
  const statusCounts = data?.statusCounts || {};

  return (
    <>
      <AdminPortalHeader title="Help & Support Tickets" />
      <div className="p-6">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-800">Help & Support Tickets</h1>
          <p className="text-gray-600 mt-1">Manage and respond to user support tickets</p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          {STATUS_OPTIONS.map((status) => {
            const isActive = filters.status === status;

            const statusUIMap = {
              OPEN: {
                icon: 'ClipboardList',
                accent: 'bg-blue-500',
              },
              IN_PROGRESS: {
                icon: 'LoaderCircle',
                accent: 'bg-yellow-500',
              },
              RESOLVED: {
                icon: 'CheckCircle2',
                accent: 'bg-green-500',
              },
              CLOSED: {
                icon: 'XCircle',
                accent: 'bg-red-500',
              },
            };

            const ui = statusUIMap[status] || { icon: 'Ticket', accent: 'bg-teal-500' };

            return (
              <Button
                key={status}
                type="button"
                onClick={() =>
                  setFilters((prev) => ({
                    ...prev,
                    status: prev.status === status ? '' : status,
                  }))
                }
                className={`w-full text-left cursor-pointer transition-all duration-300 rounded-xl ${
                  isActive ? 'ring-0 ring-teal-500 scale-[1.02]' : 'hover:scale-[1.01]'
                }`}
              >
                <StatCardAdmin
                  iconName={ui.icon}
                  value={statusCounts[status] || 0}
                  label={status.replace(/_/g, ' ')}
                  accentColor={ui.accent}
                  animation="fade"
                  className={`bg-white ${
                    isActive ? 'border-teal-500 shadow-md' : 'border-border/40'
                  }`}
                />
              </Button>
            );
          })}
        </div>

        {/* Filters */}
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm px-5 py-4 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-2">
            {/* Search */}
            <div>
              <Label className="block text-xs font-semibold text-gray-600 mb-1">Search</Label>

              <div className="relative">
                <input
                  type="text"
                  name="search"
                  value={filters.search}
                  onChange={handleFilterChange}
                  placeholder="Search..."
                  className="w-full pl-10 pr-3 py-2.5 border border-gray-200 rounded-xl bg-gray-50 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                />

                <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                  <Icon name="Search" className="w-4 h-4" />
                </div>
              </div>
            </div>

            {/* Status */}
            <div>
              <Label className="block text-xs font-semibold text-gray-600 mb-1">Status</Label>
              <select
                name="status"
                value={filters.status}
                onChange={handleFilterChange}
                className="w-full px-3 py-2.5 border border-gray-200 rounded-xl bg-gray-50 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent"
              >
                <option value="">All Status</option>
                {STATUS_OPTIONS.map((status) => (
                  <option key={status} value={status}>
                    {status.replace(/_/g, ' ')}
                  </option>
                ))}
              </select>
            </div>

            {/* Priority */}
            <div>
              <Label className="block text-xs font-semibold text-gray-600 mb-1">Priority</Label>
              <select
                name="priority"
                value={filters.priority}
                onChange={handleFilterChange}
                className="w-full px-3 py-2.5 border border-gray-200 rounded-xl bg-gray-50 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent"
              >
                <option value="">All Priority</option>
                {PRIORITY_OPTIONS.map((priority) => (
                  <option key={priority} value={priority}>
                    {priority}
                  </option>
                ))}
              </select>
            </div>

            {/* Category */}
            <div>
              <Label className="block text-xs font-semibold text-gray-600 mb-1">Category</Label>
              <select
                name="category"
                value={filters.category}
                onChange={handleFilterChange}
                className="w-full px-3 py-2.5 border border-gray-200 rounded-xl bg-gray-50 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent"
              >
                <option value="">All Category</option>
                {CATEGORY_OPTIONS.map((category) => (
                  <option key={category} value={category}>
                    {getCategoryLabel(category)}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="flex items-center justify-end mb-0">
            {/* ✅ Optional: Clear Filters Button (no logic changed) */}
            <button
              type="button"
              onClick={() =>
                setFilters({
                  status: '',
                  priority: '',
                  category: '',
                  search: '',
                  role: '',
                })
              }
              className="text-xs font-medium text-teal-600 hover:text-teal-700 px-3 py-1.5 rounded-lg hover:bg-teal-50 transition"
            >
              Clear Filters
            </button>
          </div>

          {/* ✅ Optional Active Filter Chips (UI only) */}
          {(filters.search || filters.status || filters.priority || filters.category) && (
            <div className="flex flex-wrap gap-2 mt-4">
              {filters.search && (
                <span className="px-3 py-1 rounded-full text-xs bg-teal-50 text-teal-700 border border-teal-100">
                  Search: {filters.search}
                </span>
              )}
              {filters.status && (
                <span className="px-3 py-1 rounded-full text-xs bg-blue-50 text-blue-700 border border-blue-100">
                  Status: {filters.status.replace(/_/g, ' ')}
                </span>
              )}
              {filters.priority && (
                <span className="px-3 py-1 rounded-full text-xs bg-orange-50 text-orange-700 border border-orange-100">
                  Priority: {filters.priority}
                </span>
              )}
              {filters.category && (
                <span className="px-3 py-1 rounded-full text-xs bg-purple-50 text-purple-700 border border-purple-100">
                  Category: {getCategoryLabel(filters.category)}
                </span>
              )}
            </div>
          )}
        </div>

        {/* Tickets Table */}
        {/* Tickets Table */}
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
          {/* Top Table Header Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 px-4 sm:px-6 py-4 border-b bg-gray-50">
            <div>
              <h2 className="text-base font-semibold text-gray-800">Support Tickets</h2>
              <p className="text-xs text-gray-500 mt-0.5">
                Total: {pagination?.total || tickets.length || 0}
              </p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead className="bg-white sticky top-0 z-10 border-b border-gray-200">
                <tr className="text-left">
                  <th className="px-4 sm:px-6 py-3 text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Ticket
                  </th>
                  <th className="px-4 sm:px-6 py-3 text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    User
                  </th>
                  <th className="px-4 sm:px-6 py-3 text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Role
                  </th>
                  <th className="px-4 sm:px-6 py-3 text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Category
                  </th>
                  <th className="px-4 sm:px-6 py-3 text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Priority
                  </th>
                  <th className="px-4 sm:px-6 py-3 text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-4 sm:px-6 py-3 text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Created
                  </th>
                  <th className="px-4 sm:px-6 py-3 text-xs font-semibold text-gray-600 uppercase tracking-wider text-right">
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {tickets.length === 0 ? (
                  <tr>
                    <td colSpan="8" className="px-6 py-10 text-center text-gray-500">
                      <div className="flex flex-col items-center gap-2">
                        <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center">
                          <Icon name="Inbox" className="w-6 h-6 text-gray-400" />
                        </div>
                        <p className="text-sm font-medium">No support tickets found</p>
                        <p className="text-xs text-gray-400">
                          Try changing filters or search something else
                        </p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  tickets.map((ticket) => (
                    <tr key={ticket._id} className="hover:bg-gray-50/80 transition-colors">
                      {/* Ticket */}
                      <td className="px-4 sm:px-6 py-4">
                        <div className="flex flex-col gap-1">
                          <div className="text-sm font-semibold text-gray-900 line-clamp-1">
                            {ticket.subject}
                          </div>

                          <div className="text-xs text-gray-500 line-clamp-1">
                            {ticket.description?.substring(0, 60)}...
                          </div>

                          {/* ✅ Mobile-friendly extra row info */}
                          <div className="sm:hidden mt-2 flex flex-wrap gap-2">
                            <span className="px-2 py-1 text-[11px] rounded-full bg-gray-100 text-gray-700">
                              {getCategoryLabel(ticket.category)}
                            </span>
                            <span
                              className={`px-2 py-1 text-[11px] rounded-full ${getPriorityColor(
                                ticket.priority,
                              )}`}
                            >
                              {ticket.priority}
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* User */}
                      <td className="px-4 sm:px-6 py-4">
                        <div className="flex flex-col">
                          <div className="text-sm font-medium text-gray-900">
                            {ticket.userId?.name || 'N/A'}
                          </div>
                          <div className="text-xs text-gray-500 truncate max-w-[180px]">
                            {ticket.userId?.email || ''}
                          </div>
                        </div>
                      </td>

                      {/* Role */}
                      <td className="px-4 sm:px-6 py-4 hidden sm:table-cell">
                        <span
                          className={`inline-flex items-center px-3 py-1 text-xs font-semibold rounded-full border ${
                            ticket.role === 'entity_manager'
                              ? 'bg-blue-50 text-blue-700 border-blue-100'
                              : 'bg-purple-50 text-purple-700 border-purple-100'
                          }`}
                        >
                          {ticket.role === 'entity_manager' ? 'Entity' : 'Working Professional'}
                        </span>
                      </td>

                      {/* Category */}
                      <td className="px-4 sm:px-6 py-4 hidden md:table-cell">
                        <span className="text-sm text-gray-700 font-medium">
                          {getCategoryLabel(ticket.category)}
                        </span>
                      </td>

                      {/* Priority */}
                      <td className="px-4 sm:px-6 py-4 hidden md:table-cell">
                        <span
                          className={`inline-flex items-center px-3 py-1 text-xs font-semibold rounded-full ${getPriorityColor(
                            ticket.priority,
                          )}`}
                        >
                          {ticket.priority}
                        </span>
                      </td>

                      {/* Status */}
                      <td className="px-4 sm:px-6 py-4">
                        <select
                          value={ticket.status}
                          onChange={(e) => handleStatusChange(ticket._id, e.target.value)}
                          className={`px-3 py-1.5 text-xs font-semibold rounded-full cursor-pointer outline-none transition border border-transparent hover:border-gray-200 ${getStatusColor(
                            ticket.status,
                          )}`}
                        >
                          {STATUS_OPTIONS.map((status) => (
                            <option key={status} value={status}>
                              {status.replace(/_/g, ' ')}
                            </option>
                          ))}
                        </select>
                      </td>

                      {/* Created */}
                      <td className="px-4 sm:px-6 py-4 hidden lg:table-cell">
                        <span className="text-sm text-gray-500">
                          {formatDate(ticket.createdAt)}
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="px-4 sm:px-6 py-4">
                        <div className="flex justify-end">
                          <button
                            onClick={() => handleViewDetails(ticket)}
                            className="inline-flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-semibold text-teal-700 bg-teal-50 hover:bg-teal-100 transition"
                          >
                            <Icon name="Eye" className="w-4 h-4" />
                            <span className="hidden sm:inline">View</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {pagination.pages > 1 && (
            <div className="bg-white px-4 sm:px-6 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-t">
              <div className="text-xs sm:text-sm text-gray-500">
                Showing{' '}
                <span className="font-semibold text-gray-800">{(page - 1) * limit + 1}</span> to{' '}
                <span className="font-semibold text-gray-800">
                  {Math.min(page * limit, pagination.total)}
                </span>{' '}
                of <span className="font-semibold text-gray-800">{pagination.total}</span> tickets
              </div>

              <div className="flex items-center gap-2 justify-end">
                <button
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className="px-4 py-2 border rounded-xl text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 transition"
                >
                  Previous
                </button>

                <span className="px-3 py-2 text-sm text-gray-600">
                  Page <span className="font-semibold">{page}</span> /{' '}
                  <span className="font-semibold">{pagination.pages}</span>
                </span>

                <button
                  onClick={() => setPage((p) => Math.min(pagination.pages, p + 1))}
                  disabled={page === pagination.pages}
                  className="px-4 py-2 border rounded-xl text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 transition"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Ticket Details Modal */}
        {selectedTicket && (
          <TicketDetailsModal
            ticket={selectedTicket}
            onClose={() => setSelectedTicket(null)}
            onUpdate={refetch}
          />
        )}
      </div>
    </>
  );
};

export default AdminSupportTickets;
