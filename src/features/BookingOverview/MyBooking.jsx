import React, { useState } from 'react';
import { Card, CardContent } from './ui/card';
import { Button } from './ui/button';
import { X, MapPin, Calendar, Clock, Download } from 'lucide-react';
import BookingHeader from '../../components/BookingHeader';
import { jsPDF } from 'jspdf';
import { useNavigate } from 'react-router-dom';
import nodata from '../../../public/nodata.jpg';

const MyBooking = () => {
  const [tab, setTab] = useState('active');
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [filter, setFilter] = useState('individual');
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [cancelBooking, setCancelBooking] = useState(null);
  const [feedbackBooking, setFeedbackBooking] = useState(null);
  const [rating, setRating] = useState(0);
  const [feedback, setFeedback] = useState('');
  const navigate = useNavigate();

  const bookings = [
    {
      id: 'BKG12345',
      type: 'active',
      cafe: 'Cafe Mocha',
      location: '123 Main Street, Downtown',
      date: '2025-09-30',
      time: '10:00 AM - 2:00 PM',
      duration: '4 hrs',
      bookingType: 'Team',
      seatType: 'Hourly',
      user: { name: 'John Doe', email: 'john@example.com' },
      payment: {
        amount: 1200,
        taxes: 120,
        total: 1320,
        method: 'Credit Card',
        transactionId: 'TXN789456',
      },
    },
    {
      id: 'BKG98765',
      type: 'past',
      cafe: 'WorkCafe',
      location: '5th Avenue, NY',
      date: '2025-09-15',
      time: '3:00 PM - 6:00 PM',
      duration: '3 hrs',
      bookingType: 'Individual',
      seatType: 'Daily',
      user: { name: 'Alice Smith', email: 'alice@example.com' },
      payment: {
        amount: 45,
        taxes: 5,
        total: 50,
        method: 'Networking Credit',
        transactionId: 'TXN654321',
      },
    },
  ];

  const filteredBookings = bookings.filter(
    (b) => b.type === tab && (filter === 'all' || b.bookingType.toLowerCase() === filter),
  );

  return (
    <>
      <BookingHeader title="Bookings" />

      <div className="w-full  bg-gray-50 min-h-screen border rounded-lg shadow-md">
        <div className=" p-4 flex justify-end items-center">
          <div className="flex gap-3 justify-end">
            <Button
              variant={tab === 'active' ? 'default' : 'outline'}
              className="rounded-full"
              onClick={() => setTab('active')}
            >
              Active
            </Button>
            <Button
              variant={tab === 'past' ? 'default' : 'outline'}
              className="rounded-full"
              onClick={() => setTab('past')}
            >
              Past
            </Button>
          </div>
        </div>

        {/* Booking List */}
        <div className="grid md:grid-cols-2 gap-4 p-4">
          {filteredBookings.length > 0 ? (
            filteredBookings.map((b) => (
              <Card key={b.id} className="shadow-sm border rounded-lg hover:shadow-md">
                <CardContent className="p-4 space-y-2">
                  <div className="flex justify-between items-center mt-4">
                    <p className="text-sm ">
                      Booking ID: <span className="font-medium">{b.id}</span>
                    </p>
                    <span
                      className={`text-xs px-2 py-1 rounded-full ${
                        b.type === 'active'
                          ? 'bg-green-100 text-green-600'
                          : 'bg-gray-100 text-gray-600'
                      }`}
                    >
                      {b.type === 'active' ? 'Active' : 'Completed'}
                    </span>
                  </div>

                  <h3 className="font-bold text-lg">{b.cafe}</h3>

                  <div className="flex items-center gap-2 text-sm">
                    <MapPin size={14} /> {b.location}
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <Calendar size={14} /> {b.date}
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <Clock size={14} /> {b.time}
                  </div>

                  <div className="flex justify-between mt-3">
                    <p className="text-sm">
                      {b.bookingType} | {b.seatType}
                    </p>
                    <div className="flex gap-2">
                      <Button size="sm" onClick={() => setSelectedBooking(b)}>
                        View Receipt
                      </Button>
                      {b.type === 'active' ? (
                        <Button size="sm" variant="destructive" onClick={() => setCancelBooking(b)}>
                          Cancel
                        </Button>
                      ) : (
                        <Button size="sm" variant="outline" onClick={() => setFeedbackBooking(b)}>
                          Feedback
                        </Button>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          ) : (
            <div className="col-span-full flex flex-col items-center justify-center py-16 text-center">
              <img src={nodata} alt="No Bookings" className="w-40 h-40 mb-6 opacity-50" />
              <h3 className="text-2xl font-bold text-gray-700 mb-2">No Bookings Found</h3>
              <p className="text-gray-500 mb-4">
                You currently have no {tab === 'active' ? 'active' : 'past'} bookings.
              </p>
              <Button onClick={() => navigate('/booking/workspace')} variant="default">
                Create a Booking
              </Button>
            </div>
          )}
        </div>

        {cancelBooking && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center">
            <div className="bg-white rounded-lg shadow-lg p-6 w-[350px] space-y-4">
              <h3 className="font-bold text-lg">Cancel Booking?</h3>
              <p className="text-sm text-gray-600">
                Are you sure you want to cancel booking <strong>{cancelBooking.id}</strong>?
              </p>
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setCancelBooking(null)}>
                  No
                </Button>
                <Button
                  variant="destructive"
                  onClick={() => {
                    alert('Booking Cancelled!');
                    setCancelBooking(null);
                  }}
                >
                  Yes, Cancel
                </Button>
              </div>
            </div>
          </div>
        )}

        {feedbackBooking && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center pl-20">
            <div className="bg-white rounded-lg shadow-lg p-6 w-[400px] space-y-2 text-center">
              <p className="text-base mt-2">
                How was your experience with <strong>{feedbackBooking.cafe}</strong>?
              </p>
              <div className="flex gap-2 justify-center">
                {[1, 2, 3, 4, 5].map((star) => (
                  <span
                    key={star}
                    className={`cursor-pointer text-2xl ${
                      rating >= star ? 'text-yellow-500' : 'text-gray-300'
                    }`}
                    onClick={() => setRating(star)}
                  >
                    ★
                  </span>
                ))}
              </div>
              <textarea
                value={feedback}
                onChange={(e) => setFeedback(e.target.value)}
                className="w-full border rounded-md p-2 text-sm mt-8"
                rows={4}
                placeholder="Write your feedback..."
              />
              <div className="flex justify-center gap-2">
                <Button variant="outline" onClick={() => setFeedbackBooking(null)}>
                  Cancel
                </Button>
                <Button
                  onClick={() => {
                    alert(`Feedback Submitted: ${rating}⭐ - ${feedback}`);
                    setFeedbackBooking(null);
                  }}
                >
                  Submit
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* {selectedBooking && (
          <div className="fixed inset-0 bg-black/50 flex justify-end z-50">
            <div className="bg-white w-[420px] h-full shadow-xl overflow-y-auto p-6 relative">
              <button
                className="absolute top-4 right-4 text-gray-500 hover:text-black"
                onClick={() => setSelectedBooking(null)}
              >
                <X size={24} />
              </button>

              <h2 className="text-xl font-bold border-b border-gray-200 pb-3 mb-4">
                Booking Receipt
              </h2>

              <div className="space-y-3 text-sm">
                <p className="flex justify-between">
                  <span className="font-medium">Booking ID:</span> {selectedBooking.id}
                </p>
                <p className="flex justify-between">
                  <span className="font-medium">Entity:</span> {selectedBooking.cafe}
                </p>
                <p className="flex justify-between">
                  <span className="font-medium">Location:</span> {selectedBooking.location}
                </p>
                <p className="flex justify-between">
                  <span className="font-medium">Date & Time:</span> {selectedBooking.date} |{' '}
                  {selectedBooking.time}
                </p>
                <p className="flex justify-between">
                  <span className="font-medium">Duration:</span> {selectedBooking.duration}
                </p>
                <p className="flex justify-between">
                  <span className="font-medium">Seat Reserved:</span> {selectedBooking.seatType}
                </p>

                <h3 className="font-semibold mt-4 border-t border-gray-200 pt-2">
                  User Information
                </h3>
                <p className="flex justify-between">
                  <span className="font-medium">Name:</span> {selectedBooking.user.name}
                </p>
                <p className="flex justify-between">
                  <span className="font-medium">Email:</span> {selectedBooking.user.email}
                </p>

                <h3 className="font-semibold mt-4 border-t border-gray-200 pt-2">
                  Payment Details
                </h3>
                <p className="flex justify-between">
                  <span className="font-medium">Amount:</span> ₹{selectedBooking.payment.amount}
                </p>
                <p className="flex justify-between">
                  <span className="font-medium">Taxes:</span> ₹{selectedBooking.payment.taxes}
                </p>
                <p className="flex justify-between">
                  <span className="font-medium">Total Paid:</span> ₹{selectedBooking.payment.total}
                </p>
                <p className="flex justify-between">
                  <span className="font-medium">Payment Method:</span>{' '}
                  {selectedBooking.payment.method}
                </p>
                <p className="flex justify-between">
                  <span className="font-medium">Transaction ID:</span>{' '}
                  {selectedBooking.payment.transactionId}
                </p>

                <div className="border-t border-gray-200 pt-6 text-base space-y-2 text-center">
                  <p>
                    Need help? Contact{' '}
                    <span className="text-emerald-600">support@workleisure.com</span>{' '}
                  </p>
                  <p>
                    {' '}
                    <span className="text-emerald-600">Call us: (555) 123-4567</span>{' '}
                  </p>
                  <p>
                    Thank you for choosing{' '}
                    <span className="text-emerald-600">WorkLeisure!</span>{' '}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )} */}

        {selectedBooking && (
          <div className="fixed inset-0 bg-black/50 flex justify-end z-50">
            <div className="bg-white w-[420px] h-full shadow-xl overflow-y-auto p-6 relative">
              <button
                className="absolute top-4 right-4 text-gray-500 hover:text-black"
                onClick={() => setSelectedBooking(null)}
              >
                <X size={24} />
              </button>

              <div className="flex justify-start gap-8 items-center border-b border-gray-200 pb-3 mb-4">
                <h2 className="text-xl font-bold">Booking Receipt</h2>
                <Button
                  className=" bg-green-600 text-white gap-2"
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    const doc = new jsPDF();
                    doc.text('Booking Receipt', 10, 10);
                    doc.text(`Booking ID: ${selectedBooking.id}`, 10, 20);
                    doc.text(`Entity: ${selectedBooking.cafe}`, 10, 30);
                    doc.text(`Location: ${selectedBooking.location}`, 10, 40);
                    doc.text(
                      `Date & Time: ${selectedBooking.date} | ${selectedBooking.time}`,
                      10,
                      50,
                    );
                    doc.text(`Duration: ${selectedBooking.duration}`, 10, 60);
                    doc.text(`Seat Reserved: ${selectedBooking.seatType}`, 10, 70);

                    doc.text('User Information:', 10, 80);
                    doc.text(`Name: ${selectedBooking.user.name}`, 10, 90);
                    doc.text(`Email: ${selectedBooking.user.email}`, 10, 100);

                    doc.text('Payment Details:', 10, 110);
                    doc.text(`Amount: ₹${selectedBooking.payment.amount}`, 10, 120);
                    doc.text(`Taxes: ₹${selectedBooking.payment.taxes}`, 10, 130);
                    doc.text(`Total Paid: ₹${selectedBooking.payment.total}`, 10, 140);
                    doc.text(`Payment Method: ${selectedBooking.payment.method}`, 10, 150);
                    doc.text(`Transaction ID: ${selectedBooking.payment.transactionId}`, 10, 160);

                    doc.save(`${selectedBooking.id}_receipt.pdf`);
                  }}
                >
                  Download
                  <Download />
                </Button>
              </div>

              <div className="space-y-3 text-sm">
                <p className="flex justify-between">
                  <span className="font-medium">Booking ID:</span> {selectedBooking.id}
                </p>
                <p className="flex justify-between">
                  <span className="font-medium">Entity:</span> {selectedBooking.cafe}
                </p>
                <p className="flex justify-between">
                  <span className="font-medium">Location:</span> {selectedBooking.location}
                </p>
                <p className="flex justify-between">
                  <span className="font-medium">Date & Time:</span> {selectedBooking.date} |{' '}
                  {selectedBooking.time}
                </p>
                <p className="flex justify-between">
                  <span className="font-medium">Duration:</span> {selectedBooking.duration}
                </p>
                <p className="flex justify-between">
                  <span className="font-medium">Seat Reserved:</span> {selectedBooking.seatType}
                </p>

                <h3 className="font-semibold mt-4 border-t border-gray-200 pt-2">
                  User Information
                </h3>
                <p className="flex justify-between">
                  <span className="font-medium">Name:</span> {selectedBooking.user.name}
                </p>
                <p className="flex justify-between">
                  <span className="font-medium">Email:</span> {selectedBooking.user.email}
                </p>

                <h3 className="font-semibold mt-4 border-t border-gray-200 pt-2">
                  Payment Details
                </h3>
                <p className="flex justify-between">
                  <span className="font-medium">Amount:</span> ₹{selectedBooking.payment.amount}
                </p>
                <p className="flex justify-between">
                  <span className="font-medium">Taxes:</span> ₹{selectedBooking.payment.taxes}
                </p>
                <p className="flex justify-between">
                  <span className="font-medium">Total Paid:</span> ₹{selectedBooking.payment.total}
                </p>
                <p className="flex justify-between">
                  <span className="font-medium">Payment Method:</span>{' '}
                  {selectedBooking.payment.method}
                </p>
                <p className="flex justify-between">
                  <span className="font-medium">Transaction ID:</span>{' '}
                  {selectedBooking.payment.transactionId}
                </p>

                <div className="border-t border-gray-200 pt-6 text-base space-y-2 text-center">
                  <p>
                    Need help? Contact{' '}
                    <span className="text-emerald-600">support@workleisure.com</span>
                  </p>
                  <p>
                    <span className="text-emerald-600">Call us: (555) 123-4567</span>
                  </p>
                  <p>
                    Thank you for choosing <span className="text-emerald-600">WorkLeisure!</span>
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
};

export default MyBooking;
