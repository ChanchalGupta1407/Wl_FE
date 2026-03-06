import React, { useState } from 'react';
import toastService from '../../../utils/toastService';
import Icon from '../../../components/Icon/Icon';
import { useRespondToSupportTicketMutation } from '../../../store/services/adminApi';
import { Label } from '../../BookingOverview/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../../BookingOverview/ui/select';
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

const InfoItem = ({ label, value }) => (
  <div>
    <span className="text-gray-500">{label}:</span>{' '}
    <span className="text-gray-900 font-medium">{value || 'N/A'}</span>
  </div>
);

const TicketDetailsModal = ({ ticket, onClose, onUpdate }) => {
  const [response, setResponse] = useState('');
  const [status, setStatus] = useState(ticket.status);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [respondToTicket] = useRespondToSupportTicketMutation();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!response.trim()) {
      toastService.error('Please enter a response');
      return;
    }

    setIsSubmitting(true);
    try {
      await respondToTicket({
        ticketId: ticket._id,
        adminResponse: response.trim(),
        status,
      }).unwrap();
      toastService.success('Response sent successfully');
      onUpdate();
      onClose();
    } catch (err) {
      toastService.error(err?.data?.message || 'Failed to send response');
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
    <div className="fixed inset-0 bg-black/60 backdrop-blur-md flex items-center justify-center z-50 p-4">
      <div className="bg-white/95 backdrop-blur rounded-2xl shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-hidden flex flex-col border border-white/40">
        {/* Header */}
        <div className="px-8 py-3 border-b bg-gradient-to-r from-white to-gray-50 flex justify-between items-start">
          <div>
            <h2 className="text-xl font-bold text-gray-900 tracking-tight mx-2">
              {ticket.subject}
            </h2>

            <div className="flex flex-wrap gap-2 mt-3 mx-0">
              <span
                className={`px-3 py-1 text-xs font-semibold rounded-full shadow-sm ${getStatusColor(
                  ticket.status,
                )}`}
              >
                {ticket.status.replace('_', ' ')}
              </span>

              <span
                className={`px-3 py-1 text-xs font-semibold rounded-full shadow-sm ${getPriorityColor(
                  ticket.priority,
                )}`}
              >
                {ticket.priority}
              </span>

              <span className="px-3 py-1 text-xs font-semibold rounded-full bg-gray-100 text-gray-700 shadow-sm">
                {ticket.category?.replace(/_/g, ' ')}
              </span>
            </div>
          </div>

          <button onClick={onClose}>
            <Icon name="Close" className="w-12 h-12 text-gray-500" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* User Info */}
          <div className="p-3 bg-gray-50 rounded-2xl border border-gray-100 shadow-sm">
            <h3 className="font-semibold text-gray-900 mb-3">Submitted By</h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <InfoItem label="Name" value={ticket.userId?.name} />
              <InfoItem label="Email" value={ticket.userId?.email} />
              <InfoItem label="Phone" value={ticket.userId?.phone} />
              <InfoItem label="Submitted" value={formatDate(ticket.createdAt)} />
            </div>
          </div>

          {/* Booking Info (if available) */}
          {ticket.bookingId && (
            <div className="p-3 bg-blue-50/70 rounded-2xl border border-blue-100 shadow-sm">
              <h3 className="font-semibold text-gray-900 mb-3">Related Booking</h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                <InfoItem label="Venue" value={ticket.bookingId?.entity_id?.name} />
                <InfoItem
                  label="Date"
                  value={
                    ticket.bookingId?.starts_at
                      ? formatDate(ticket.bookingId.starts_at)
                      : 'N/A'
                  }
                />
                <InfoItem label="Status" value={ticket.bookingId?.booking_status} />
              </div>
            </div>
          )}

          {/* Description */}
          <div className="p-3 bg-white rounded-2xl border border-gray-100 shadow-sm">
            <h3 className="font-semibold text-gray-900 mb-3">Description</h3>
            <p className="text-gray-600 leading-relaxed whitespace-pre-wrap">
              {ticket.description}
            </p>
          </div>

          {/* Images */}
          {ticket.images?.length > 0 && (
            <div>
              <h3 className="font-semibold text-gray-900 mb-3">Attachments</h3>

              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {ticket.images.map((image, index) => (
                  <a
                    key={index}
                    href={image}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group block rounded-xl overflow-hidden border shadow-sm hover:shadow-md transition"
                  >
                    <img
                      src={image}
                      alt={`Attachment ${index + 1}`}
                      className="w-full h-32 object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  </a>
                ))}
              </div>
            </div>
          )}

          {/* Previous Admin Response */}
          {ticket.adminResponse && (
            <div className="p-5 bg-green-50/70 rounded-2xl border border-green-100 shadow-sm">
              <h3 className="font-semibold text-gray-900 mb-2">Previous Response</h3>

              <p className="text-gray-600 whitespace-pre-wrap">{ticket.adminResponse}</p>

              {ticket.adminId && (
                <p className="text-xs text-gray-500 mt-2">
                  Responded by {ticket.adminId?.name || 'Admin'}
                </p>
              )}
            </div>
          )}

          {/* Response Form */}
          <form onSubmit={handleSubmit} className="space-y-5 pt-0">
            <div>
              <Label className="text-sm font-semibold text-gray-800 block mb-2 px-3">
                Update Status
              </Label>

              <Select
                variant="modern"
                value={status || ''}
                onValueChange={(value) => setStatus(value)}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select Status" />
                </SelectTrigger>

                <SelectContent className="z-[60]">
                  {STATUS_OPTIONS.map((s) => (
                    <SelectItem key={s} value={s}>
                      {s.replace(/_/g, ' ')}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label className="text-sm font-semibold text-gray-800 block mb-2 px-3">
                Admin Response
              </Label>

              <textarea
                value={response}
                onChange={(e) => setResponse(e.target.value)}
                rows={4}
                placeholder="Type your response to the user..."
                className="w-full px-4 py-3 border border-gray-200 rounded-xl bg-gray-50 focus:outline-none focus:ring-2 focus:ring-teal-500 resize-none"
              />
            </div>

            <div className="flex justify-center md:justify-end gap-3 pt-2 pb-6 lg:pb-0">
              <button
                type="button"
                onClick={onClose}
                className="px-3 py-1.5 border border-gray-200 rounded-lg hover:bg-gray-50 transition text-sm lg:text-base lg:font-medium"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={isSubmitting}
                className="px-3 py-1.5 bg-gradient-to-r from-teal-600 to-teal-500 text-white rounded-lg shadow hover:shadow-lg hover:scale-[1.02] disabled:opacity-50 transition flex items-center gap-2  text-nowrap text-sm lg:text-base lg:font-semibold"
              >
                {isSubmitting ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white" />
                    Sending...
                  </>
                ) : (
                  <>
                    <Icon name="SendWhite" className="w-6 h-6" />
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
