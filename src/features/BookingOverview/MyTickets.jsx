import React, { useState } from 'react';
import { useSelector } from 'react-redux';
import Icon from '../../components/Icon/Icon';
import { useGetUserSupportTicketsQuery } from '../../store/services/supportTicketApi';
import RaiseTicketModal from './RaiseTicketModal';
import DashboardHeader from '../../components/DashboardHeader';

const STATUS_OPTIONS = ['OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED'];

const getStatusColor = (status) => {
  switch (status) {
    case 'OPEN':
      return 'bg-blue-100 text-blue-800 border-blue-200';
    case 'IN_PROGRESS':
      return 'bg-yellow-100 text-yellow-800 border-yellow-200';
    case 'RESOLVED':
      return 'bg-green-100 text-green-800 border-green-200';
    case 'CLOSED':
      return 'bg-gray-100 text-gray-800 border-gray-200';
    default:
      return 'bg-gray-100 text-gray-800 border-gray-200';
  }
};

const getPriorityColor = (priority) => {
  switch (priority) {
    case 'HIGH':
      return 'text-red-600';
    case 'MEDIUM':
      return 'text-orange-600';
    case 'LOW':
      return 'text-green-600';
    default:
      return 'text-gray-600';
  }
};

const getCategoryLabel = (category) => {
  return category?.replace(/_/g, ' ') || 'N/A';
};

const MyTickets = () => {
  const user = useSelector((store) => store.auth.user);
  const [showRaiseModal, setShowRaiseModal] = useState(false);
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState('');
  const [expandedTicket, setExpandedTicket] = useState(null);

  const { data, isLoading, error, refetch } = useGetUserSupportTicketsQuery(
    { userId: user?.id, status: statusFilter || undefined, page, limit: 10 },
    { skip: !user?.id },
  );

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const tickets = data?.data || [];
  const pagination = data?.pagination || {};

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-teal-500"></div>
      </div>
    );
  }

  return (
    <>
      <DashboardHeader title="Help & Support" />
      <div className="p-2 md:px-4 md:py-4 text-sm md:text-base mt-3 pb-32 lg:pb-0">

        {/* Header Card */}
        <div className="bg-white rounded-xl shadow-sm p-4 md:p-6 mb-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 md:gap-0">
          <div>
            <h2 className="text-lg md:text-xl font-bold text-gray-800">
              Track and view your support tickets
            </h2>
            <p className="text-gray-500 mt-1 text-xs md:text-sm">
              We are here to help you with any issue you might be having.
            </p>
          </div>
          <button
            onClick={() => setShowRaiseModal(true)}
            className="px-4 py-2 text-xs md:text-sm lg:text-base text-nowrap bg-teal-600 text-white rounded-lg hover:bg-teal-700 flex items-center gap-1 md:gap-2"
          >
            <Icon name="PlusWhite" className="w-4 h-4 md:w-5 md:h-5" />
            {tickets.length === 0 ? 'Raise Your First Ticket' : 'Raise Ticket'}
          </button>
        </div>

        {/* Filter */}
        <div className="mb-6">
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setStatusFilter('')}
              className={`px-3 md:px-4 py-1.5 rounded-lg text-xs md:text-sm font-medium transition-all ${
                !statusFilter
                  ? 'bg-teal-600 text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              All
            </button>
            {STATUS_OPTIONS.map((status) => (
              <button
                key={status}
                onClick={() => setStatusFilter(status)}
                className={`px-3 md:px-4 py-1.5 rounded-lg text-xs md:text-sm font-medium transition-all ${
                  statusFilter === status
                    ? 'bg-teal-600 text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {status.replace('_', ' ')}
              </button>
            ))}
          </div>
        </div>

        {/* Error State */}
        {error && (
          <div className="p-6 text-center text-red-600 bg-red-50 rounded-lg text-xs md:text-sm">
            Error loading tickets. Please try again.
          </div>
        )}

        {/* Empty State */}
        {!error && tickets.length === 0 && (
          <div className="p-8 md:p-12 text-center bg-gray-50 rounded-lg">
            <Icon name="Feedback" className="w-14 h-14 md:w-16 md:h-16 mx-auto text-gray-300" />
            <h3 className="text-base md:text-lg font-medium text-gray-700 mt-4">
              {statusFilter
                ? `No ${statusFilter.replace('_', ' ').toLowerCase()} tickets found`
                : 'All caught up!'}
            </h3>
            <p className="text-xs md:text-sm text-gray-500 mt-2 max-w-md mx-auto leading-relaxed">
              {statusFilter
                ? 'Try changing the filter or raise a new ticket.'
                : "You have no active support tickets. Having an issue? Raise a ticket and we'll help you out."}
            </p>
            <button
              onClick={() => setShowRaiseModal(true)}
              className="mt-4 px-5 md:px-6 py-2 text-xs md:text-sm lg:text-base text-nowrap bg-teal-600 text-white rounded-lg hover:bg-teal-700"
            >
              Raise Your First Ticket
            </button>
          </div>
        )}

        {/* Tickets List */}
        {tickets.length > 0 && (
          <div className="space-y-4">
            {tickets.map((ticket) => (
              <div
                key={ticket._id}
                className={`bg-white rounded-lg shadow border overflow-hidden ${getStatusColor(ticket.status)}`}
              >
                {/* Ticket Header */}
                <div
                  className="p-4 cursor-pointer"
                  onClick={() =>
                    setExpandedTicket(expandedTicket === ticket._id ? null : ticket._id)
                  }
                >
                  <div className="flex justify-between items-start gap-2">
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <span
                          className={`px-2 py-0.5 text-xs font-medium rounded-full ${getStatusColor(ticket.status)}`}
                        >
                          {ticket.status.replace('_', ' ')}
                        </span>
                        <span className={`text-xs font-medium ${getPriorityColor(ticket.priority)}`}>
                          {ticket.priority} Priority
                        </span>
                      </div>
                      <h3 className="font-medium text-sm md:text-base text-gray-800 break-words">
                        {ticket.subject}
                      </h3>
                      <p className="text-xs md:text-sm text-gray-500 mt-1 break-words">
                        {getCategoryLabel(ticket.category)} • {formatDate(ticket.createdAt)}
                      </p>
                    </div>
                    <Icon
                      name={expandedTicket === ticket._id ? 'ChevronUp' : 'ChevronDown'}
                      className="w-4 h-4 md:w-5 md:h-5 text-gray-400 flex-shrink-0 mt-1"
                    />
                  </div>
                </div>

                {/* Expanded Content */}
                {expandedTicket === ticket._id && (
                  <div className="px-4 pb-4 border-t">
                    <div className="mt-4">
                      <h4 className="text-xs md:text-sm font-medium text-gray-700 mb-2">Description</h4>
                      <p className="text-xs md:text-sm text-gray-600 whitespace-pre-wrap break-words">
                        {ticket.description}
                      </p>
                    </div>

                    {/* Related Booking */}
                    {ticket.bookingId && (
                      <div className="mt-4 p-3 bg-blue-50 rounded-lg">
                        <h4 className="text-xs md:text-sm font-medium text-gray-700 mb-1">Related Booking</h4>
                        <p className="text-xs md:text-sm text-gray-600">
                          {ticket.bookingId?.entity_id?.name || 'Venue'} -{' '}
                          {ticket.bookingId?.starts_at
                            ? formatDate(ticket.bookingId.starts_at)
                            : 'N/A'}
                        </p>
                      </div>
                    )}

                    {/* Images */}
                    {ticket.images && ticket.images.length > 0 && (
                      <div className="mt-4">
                        <h4 className="text-xs md:text-sm font-medium text-gray-700 mb-2">Attached Images</h4>
                        <div className="grid grid-cols-3 md:grid-cols-5 gap-2">
                          {ticket.images.map((image, index) => (
                            <a key={index} href={image} target="_blank" rel="noopener noreferrer">
                              <img
                                src={image}
                                alt={`Attachment ${index + 1}`}
                                className="w-full h-16 md:h-20 object-cover rounded-lg border hover:opacity-90"
                              />
                            </a>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Admin Response */}
                    {ticket.adminResponse && (
                      <div className="mt-4 p-3 bg-green-50 rounded-lg border border-green-200">
                        <h4 className="text-xs md:text-sm font-medium text-green-800 mb-1">Admin Response</h4>
                        <p className="text-xs md:text-sm text-gray-600 whitespace-pre-wrap break-words">
                          {ticket.adminResponse}
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Pagination */}
        {pagination.pages > 1 && (
          <div className="mt-6 flex flex-wrap justify-center gap-2">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              className="px-3 md:px-4 py-2 border rounded-lg text-xs md:text-sm disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
            >
              Previous
            </button>
            <span className="px-3 md:px-4 py-2 text-xs md:text-sm">
              Page {page} of {pagination.pages}
            </span>
            <button
              onClick={() => setPage((p) => Math.min(pagination.pages, p + 1))}
              disabled={page === pagination.pages}
              className="px-3 md:px-4 py-2 border rounded-lg text-xs md:text-sm disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
            >
              Next
            </button>
          </div>
        )}

        {/* Raise Ticket Modal */}
        {showRaiseModal && (
          <RaiseTicketModal
            onClose={() => {
              setShowRaiseModal(false);
              refetch();
            }}
          />
        )}
      </div>
    </>
  );
};

export default MyTickets;