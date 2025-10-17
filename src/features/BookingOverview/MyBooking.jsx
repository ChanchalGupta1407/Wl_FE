import React, { useState } from 'react';
import { useSelector } from 'react-redux';
import { Card, CardContent } from './ui/card';
import { Button } from './ui/button';
import { jsPDF } from 'jspdf';
import { toast } from 'react-toastify';
import {
  useGetUserBookingsQuery,
  useCancelBookingMutation,
  useSubmitFeedbackMutation,
} from '../../store/services/bookingApi';
import BookingHeader from '../../components/BookingHeader';
import { CalendarDays, FileText, MessageCircle, XCircle } from 'lucide-react';

const MyBooking = () => {
  const userId = useSelector((store) => store.auth.user?.id);
  const [feedbackText, setFeedbackText] = useState('');
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [feedbackModalOpen, setFeedbackModalOpen] = useState(false);

  const {
    data: bookingData,
    isLoading,
    error,
    refetch,
  } = useGetUserBookingsQuery(userId, { skip: !userId });

  const [cancelBooking] = useCancelBookingMutation();
  const [submitFeedback] = useSubmitFeedbackMutation();

  if (!userId) return <p>User not found</p>;
  if (isLoading) return <p>Loading bookings...</p>;
  if (error) return <p>Error loading bookings: {error.message}</p>;

  const bookings = bookingData?.bookings || [];

  //Cancel Booking
  const handleCancel = async (bookingId) => {
    try {
      await cancelBooking({ userId, bookingId }).unwrap();
      toast.success('Booking cancelled successfully!');
      refetch();
    } catch (err) {
      toast.error('Failed to cancel booking. Please try again.');
      console.error(err);
    }
  };

  // Submit Feedback
  const handleSubmitFeedback = async () => {
    if (!feedbackText.trim()) {
      toast.warning('Please enter feedback before submitting.');
      return;
    }
    try {
      await submitFeedback({
        userId,
        bookingId: selectedBooking,
        feedback: feedbackText,
      }).unwrap();
      toast.success('Feedback submitted successfully!');
      setFeedbackText('');
      setFeedbackModalOpen(false);
      refetch();
    } catch (err) {
      toast.error('Failed to submit feedback. Please try again.');
      console.error(err);
    }
  };

  // Download PDF Receipt
  const handleDownloadReceipt = (booking) => {
    const doc = new jsPDF();
    doc.setFontSize(16);
    doc.text('Booking Receipt', 20, 20);
    doc.setFontSize(12);
    doc.text(`Booking Name: ${booking.bookingName}`, 20, 40);
    doc.text(`Booking Type: ${booking.bookingType}`, 20, 50);
    doc.text(`Start Date: ${new Date(booking.bookingStartDate).toLocaleDateString()}`, 20, 60);
    doc.text(`End Date: ${new Date(booking.bookingEndDate).toLocaleDateString()}`, 20, 70);
    doc.text(`Amount: ₹${booking.bookingAmount}`, 20, 80);
    doc.save(`Booking_${booking.bookingName}.pdf`);
  };

  return (
    <>
      <BookingHeader title="My Bookings" />

      <div className="min-h-screen bg-gray-50 overflow-x-hidden">
        <div className="bg-emerald-100 text-black px-4 py-4 text-base text-center shadow-sm">
          <p className="max-sm:px-2">
            View your bookings, manage cancellations, and download receipts easily.
          </p>
        </div>

        <main className="max-sm:p-4 max-sm:mx-auto max-sm:max-w-[420px] sm:p-6 sm:grid sm:grid-cols-12 sm:gap-6">
          <section className="bg-white rounded-xl shadow p-6 sm:col-span-8 max-sm:p-4">
            <div className="flex justify-between items-center mb-4 max-sm:flex-col max-sm:gap-2">
              <h3 className="font-semibold text-xl flex items-center gap-4 max-sm:text-lg">
                Booking History <CalendarDays className="w-6 h-6 text-emerald-600" />
              </h3>
              <button
                onClick={refetch}
                className="text-white text-sm font-medium bg-emerald-600 rounded-md 
                px-3 py-1 shadow-lg hover:bg-emerald-500 max-sm:w-36"
              >
                Refresh
              </button>
            </div>

            <div className="divide-y">
              {bookings.length > 0 ? (
                bookings.map((item) => (
                  <div
                    key={item.bookingId}
                    className="flex justify-between items-center py-3 max-sm:flex-col max-sm:items-center max-sm:gap-1"
                  >
                    <div className="max-sm:w-full">
                      <p className="font-medium tracking-wide text-base break-words">
                        {item.bookingName} - {item.bookingType}
                      </p>
                      <p className="text-emerald-600 text-sm">
                        {new Date(item.bookingStartDate).toLocaleDateString()} -{' '}
                        {new Date(item.bookingEndDate).toLocaleDateString()}
                      </p>
                      <p className="text-gray-500 text-xs">Amount: ₹{item.bookingAmount}</p>
                    </div>

                    <div className="flex items-center gap-3 max-sm:flex-wrap max-sm:justify-center">
                      <button
                        onClick={() => handleDownloadReceipt(item)}
                        className="flex items-center gap-1 text-sm bg-blue-500 text-white px-3 py-1 rounded-md hover:bg-blue-400"
                      >
                        <FileText className="w-4 h-4" /> Receipt
                      </button>
                      <button
                        onClick={() => {
                          setSelectedBooking(item.bookingId);
                          setFeedbackModalOpen(true);
                        }}
                        className="flex items-center gap-1 text-sm bg-yellow-500 text-white px-3 py-1 rounded-md hover:bg-yellow-400"
                      >
                        <MessageCircle className="w-4 h-4" /> Feedback
                      </button>
                      <button
                        onClick={() => handleCancel(item.bookingId)}
                        className="flex items-center gap-1 text-sm bg-red-500 text-white px-3 py-1 rounded-md hover:bg-red-400"
                      >
                        <XCircle className="w-4 h-4" /> Cancel
                      </button>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-center py-4 text-gray-500">No bookings found</p>
              )}
            </div>
          </section>

          <section className="sm:col-span-4 sm:space-y-6 max-sm:mt-4 max-sm:space-y-4">
            <div className="bg-emerald-100 text-black rounded-xl p-6 shadow text-center max-sm:p-4">
              <h3 className="font-semibold text-2xl max-sm:text-lg">Booking Management</h3>
              <ul className="list-disc list-inside space-y-2 text-base max-sm:text-sm text-left max-sm:mx-2">
                <li>View all your bookings in one place</li>
                <li>Cancel bookings anytime before start date</li>
                <li>Submit feedback for completed bookings</li>
                <li>Download detailed PDF receipts</li>
              </ul>
              <p className="text-base opacity-90 mt-2 text-black max-sm:text-sm">
                Manage your reservations quickly and effortlessly.
              </p>
            </div>
          </section>
        </main>
      </div>

      {/* Feedback Modal */}
      {feedbackModalOpen && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
          <div className="bg-white rounded-lg shadow-lg p-6 w-[90%] max-w-md">
            <h2 className="text-xl font-semibold mb-3">Submit Feedback</h2>
            <textarea
              value={feedbackText}
              onChange={(e) => setFeedbackText(e.target.value)}
              className="w-full border border-gray-300 rounded-md p-2 mb-4 resize-none focus:ring-2 focus:ring-emerald-500"
              rows="4"
              placeholder="Write your feedback..."
            />
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setFeedbackModalOpen(false)}
                className="px-4 py-2 bg-gray-300 rounded-md hover:bg-gray-400"
              >
                Cancel
              </button>
              <button
                onClick={handleSubmitFeedback}
                className="px-4 py-2 bg-emerald-600 text-white rounded-md hover:bg-emerald-500"
              >
                Submit
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default MyBooking;
