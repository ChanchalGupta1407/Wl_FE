import React, { useState } from 'react';
import { toast } from 'react-toastify';
import Icon from '../../../components/Icon/Icon';
import { useRespondToSupportTicketMutation } from '../../../store/services/adminApi';

const STATUS_OPTIONS = ['OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED'];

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

const TicketDetailsModal = ({ ticket, onClose, onUpdate }) => {
  const [response, setResponse] = useState('');
  const [status, setStatus] = useState(ticket.status);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [respondToTicket] = useRespondToSupportTicketMutation();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!response.trim()) {
      toast.error('Please enter a response');
      return;
    }

    setIsSubmitting(true);
    try {
      await respondToTicket({
        ticketId: ticket._id,
        adminResponse: response.trim(),
        status,
      }).unwrap();
      toast.success('Response sent successfully');
      onUpdate();
      onClose();
    } catch (err) {
      toast.error(err?.data?.message || 'Failed to send response');
    } finally {
      setIsSubmitting(false);
    }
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

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-3xl w-full max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="p-6 border-b flex justify-between items-start">
          <div>
            <h2 className="text-xl font-bold text-gray-800">{ticket.subject}</h2>
            <div className="flex gap-2 mt-2">
              <span
                className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(ticket.status)}`}
              >
                {ticket.status.replace('_', ' ')}
              </span>
              <span
                className={`px-2 py-1 text-xs font-medium rounded-full ${getPriorityColor(ticket.priority)}`}
              >
                {ticket.priority}
              </span>
              <span className="px-2 py-1 text-xs font-medium rounded-full bg-gray-100 text-gray-800">
                {ticket.category?.replace(/_/g, ' ')}
              </span>
            </div>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <Icon name="Cancel" className="w-6 h-6" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {/* User Info */}
          <div className="mb-6 p-4 bg-gray-50 rounded-lg">
            <h3 className="font-medium text-gray-800 mb-2">Submitted By</h3>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-gray-500">Name:</span>{' '}
                <span className="text-gray-800">{ticket.userId?.name || 'N/A'}</span>
              </div>
              <div>
                <span className="text-gray-500">Email:</span>{' '}
                <span className="text-gray-800">{ticket.userId?.email || 'N/A'}</span>
              </div>
              <div>
                <span className="text-gray-500">Phone:</span>{' '}
                <span className="text-gray-800">{ticket.userId?.phone || 'N/A'}</span>
              </div>
              <div>
                <span className="text-gray-500">Submitted:</span>{' '}
                <span className="text-gray-800">{formatDate(ticket.createdAt)}</span>
              </div>
            </div>
          </div>

          {/* Booking Info (if available) */}
          {ticket.bookingId && (
            <div className="mb-6 p-4 bg-blue-50 rounded-lg">
              <h3 className="font-medium text-gray-800 mb-2">Related Booking</h3>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-gray-500">Venue:</span>{' '}
                  <span className="text-gray-800">
                    {ticket.bookingId?.entity_id?.name || 'N/A'}
                  </span>
                </div>
                <div>
                  <span className="text-gray-500">Date:</span>{' '}
                  <span className="text-gray-800">
                    {ticket.bookingId?.booking_start_date
                      ? formatDate(ticket.bookingId.booking_start_date)
                      : 'N/A'}
                  </span>
                </div>
                <div>
                  <span className="text-gray-500">Status:</span>{' '}
                  <span className="text-gray-800">{ticket.bookingId?.booking_status || 'N/A'}</span>
                </div>
              </div>
            </div>
          )}

          {/* Description */}
          <div className="mb-6">
            <h3 className="font-medium text-gray-800 mb-2">Description</h3>
            <p className="text-gray-600 whitespace-pre-wrap">{ticket.description}</p>
          </div>

          {/* Images */}
          {ticket.images && ticket.images.length > 0 && (
            <div className="mb-6">
              <h3 className="font-medium text-gray-800 mb-2">Attached Images</h3>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {ticket.images.map((image, index) => (
                  <a
                    key={index}
                    href={image}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block"
                  >
                    <img
                      src={image}
                      alt={`Attachment ${index + 1}`}
                      className="w-full h-32 object-cover rounded-lg border hover:opacity-90 transition-opacity"
                    />
                  </a>
                ))}
              </div>
            </div>
          )}

          {/* Previous Admin Response */}
          {ticket.adminResponse && (
            <div className="mb-6 p-4 bg-green-50 rounded-lg">
              <h3 className="font-medium text-gray-800 mb-2">Previous Response</h3>
              <p className="text-gray-600 whitespace-pre-wrap">{ticket.adminResponse}</p>
              {ticket.adminId && (
                <p className="text-sm text-gray-500 mt-2">
                  Responded by: {ticket.adminId?.name || 'Admin'}
                </p>
              )}
            </div>
          )}

          {/* Response Form */}
          <form onSubmit={handleSubmit} className="mt-6">
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">Update Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
              >
                {STATUS_OPTIONS.map((s) => (
                  <option key={s} value={s}>
                    {s.replace('_', ' ')}
                  </option>
                ))}
              </select>
            </div>

            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">Admin Response</label>
              <textarea
                value={response}
                onChange={(e) => setResponse(e.target.value)}
                rows={4}
                placeholder="Type your response to the user..."
                className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 resize-none"
              />
            </div>

            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 border rounded-lg hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-4 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
              >
                {isSubmitting ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    Sending...
                  </>
                ) : (
                  <>
                    <Icon name="Send" className="w-4 h-4" />
                    Send Response
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default TicketDetailsModal;
