import React, { useEffect, useRef, useState, useCallback } from 'react';
import { Cancel } from '@mui/icons-material';
import { toast } from 'react-toastify';
import {
  useCreateBookingMutation,
  useGetTransactionsQuery,
  useCreatePaymentOrderMutation,
  useVerifyPaymentAndCreateBookingMutation,
} from '../../store/services/bookingApi';
import { useGetCurrentUserDetailsQuery } from '@/store/services/userApi';
// Reusable InputCard component
const InputCard = React.memo(({ label, children }) => (
  <div className="flex flex-col space-y-2 p-4 bg-gray-50 rounded-xl border h-28 justify-between shadow-sm">
    <label className="font-medium">{label}</label>
    {children}
  </div>
));

//Load Razorpay script once
const loadRazorpayScript = (src) =>
  new Promise((resolve) => {
    if (document.querySelector(`script[src="${src}"]`)) return resolve(true);
    const script = document.createElement('script');
    script.src = src;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });

const BookingPopup = ({ onClose, workspace }) => {
  const { data: userData } = useGetCurrentUserDetailsQuery();
  const currentUser = userData?.data?.user;
  const userId = currentUser?._id || currentUser?.user_id;

  const [step, setStep] = useState(1);
  const [bookingConfirmed, setBookingConfirmed] = useState(false);
  const [transactionHistory, setTransactionHistory] = useState([]);

  const [formData, setFormData] = useState({
    booking_type: 'Daily',
    booking_name: 'Individual',
    booking_start_date: '',
    booking_end_date: '',
    booking_start_time: '',
    booking_end_time: '',
    table_no: '1',
    no_of_guests: '1',
    booking_purpose: '',
    specialRequest: '',
    payment_method: 'razorpay',
    entity_id: workspace?.entity_id || '',
    durationType: '',
  });
  const scrollRef = useRef(null);
  // Mutations
  const [createBooking, { isLoading, isError, error }] = useCreateBookingMutation();
  const [createPaymentOrder] = useCreatePaymentOrderMutation();
  const [verifyPaymentAndCreateBooking] = useVerifyPaymentAndCreateBookingMutation();
  // Query (only runs at step 2)
  const { data: transactionsData } = useGetTransactionsQuery(userId, { skip: step !== 2 });
  // Effects
  useEffect(() => {
    if (!workspace?.entity_id) {
      toast.error('Workspace info missing');
      return onClose?.();
    }
    setFormData((prev) => ({ ...prev, entity_id: workspace.entity_id }));
  }, [workspace, onClose]);

  useEffect(() => {
    if (Array.isArray(transactionsData)) setTransactionHistory(transactionsData);
  }, [transactionsData]);

  // Handlers
  const handleChange = useCallback((e) => {
    const container = scrollRef.current;
    const prevTop = container?.scrollTop;
    setFormData((d) => ({ ...d, [e.target.name]: e.target.value }));
    if (prevTop != null)
      requestAnimationFrame(() => {
        if (container) container.scrollTop = prevTop;
      });
  }, []);

  const calculateEndTime = useCallback((startTime, durationHours = 2) => {
    if (!startTime) return '';
    const [hours, minutes] = startTime.split(':').map(Number);
    const end = new Date();
    end.setHours(hours + durationHours, minutes, 0, 0);
    return `${String(end.getHours()).padStart(2, '0')}:${String(end.getMinutes()).padStart(2, '0')}`;
  }, []);

  const handlePayment = useCallback(async () => {
    try {
      if (!formData.entity_id || !userId) throw new Error('Booking info missing or user not authenticated.');
      if (!currentUser) throw new Error('User data not loaded. Please try again.');

      const amount = 500;

      const { order, transactionId } = await createPaymentOrder({
        amount,
        workspace: workspace?.name,
        bookingType: formData.booking_type,
        durationType: formData.durationType,
        bookingData: { ...formData, user_id: userId, user: currentUser },
      }).unwrap();
      const scriptLoaded = await loadRazorpayScript('https://checkout.razorpay.com/v1/checkout.js');
      if (!scriptLoaded) return toast.error('Razorpay SDK failed to load.');

      const options = {
        key: import.meta.env.VITE_RAZORPAY_KEY_ID,
        amount: order.amount,
        currency: order.currency,
        name: workspace?.name || 'Workspace Booking',
        description: `Booking ${formData.booking_type}`,
        order_id: order.id,
        prefill: {
          name: currentUser?.name,
          email: currentUser?.email,
          contact: currentUser?.contact_no,
        },
        theme: { color: '#10B981' },
        method: { upi: true, card: true, netbanking: false, wallet: false },
        handler: async (response) => {
          try {
            const result = await verifyPaymentAndCreateBooking({
              orderId: response.razorpay_order_id,
              paymentId: response.razorpay_payment_id,
              signature: response.razorpay_signature,
              transactionId,
            }).unwrap();

            if (result.success) {
              setBookingConfirmed(true);
              setTransactionHistory((prev) => [result.transaction, ...prev]);
              toast.success('Payment successful! Booking confirmed.');
            } else {
              throw new Error(result.message || 'Payment verification failed');
            }
          } catch (err) {
            toast.error(err.message || 'Payment verification failed');
          }
        },
      };

      const paymentObject = new window.Razorpay(options);
      paymentObject.on('payment.failed', (r) => toast.error(`Payment failed: ${r.error.description}`));
      paymentObject.open();
    } catch (err) {
      toast.error(err.message || 'Payment initiation failed');
    }
  }, [formData, userId, currentUser, workspace, createPaymentOrder, verifyPaymentAndCreateBooking]);

  const handleSubmit = async () => {
    try {
      if (!formData.entity_id || !userId)
        throw new Error('Booking info missing or user not authenticated.');

      const bookingData = {
        ...formData,
        user_id: userId,
        booking_end_date: formData.booking_end_date || formData.booking_start_date,
        booking_end_time: formData.booking_end_time || calculateEndTime(formData.booking_start_time, 2),
        status: 'pending_payment',
      };

      await createBooking(bookingData).unwrap();
      if (formData.payment_method === 'razorpay') await handlePayment();
      else setBookingConfirmed(true);
    } catch (err) {
      toast.error(err?.data?.message || err.message || 'Booking failed.');
    }
  };

  const handleClose = () => {
    setStep(1);
    setBookingConfirmed(false);
    onClose?.();
  };

  // Navigation
  const nextStep = () => (step === 2 ? handleSubmit() : setStep(step + 1));
  const prevStep = () => setStep((s) => Math.max(1, s - 1));

  // JSX
  return (
    <div className="fixed inset-0 z-50 bg-white/50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl border-2 shadow-2xl w-full max-w-lg max-h-[90vh] flex flex-col relative">
        <button onClick={handleClose} className="absolute top-2 right-2 text-emerald-600 text-xl">
          <Cancel />
        </button>

        <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-3">
          {!bookingConfirmed ? (
            <>
              <h2 className="text-2xl font-bold text-center">Step {step} of 2</h2>
              <h2 className="text-2xl font-bold text-center text-emerald-600 hover:underline">
                {workspace?.name || 'Booking'}
              </h2>

              {step === 1 ? (
                <div className="grid grid-cols-1 gap-4">
                  {[
                    {
                      label: 'Booking Type',
                      name: 'booking_type',
                      options: ['Daily', 'Weekly'],
                    },
                    {
                      label: 'Booking Name',
                      name: 'booking_name',
                      options: ['Individual', 'Team'],
                    },
                    {
                      label: 'Duration Type',
                      name: 'durationType',
                      options: ['', 'hourly', 'daily', 'monthly'],
                    },
                  ].map(({ label, name, options }) => (
                    <InputCard key={name} label={label}>
                      <select
                        name={name}
                        value={formData[name]}
                        onChange={handleChange}
                        className="w-full border rounded p-2"
                      >
                        {options.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt || 'Select'}
                          </option>
                        ))}
                      </select>
                    </InputCard>
                  ))}

                  <InputCard label="Seats">
                    <input
                      type="number"
                      name="no_of_guests"
                      value={formData.no_of_guests}
                      onChange={handleChange}
                      className="w-full border rounded p-2"
                    />
                  </InputCard>

                  <InputCard label="Date">
                    <input
                      type="date"
                      name="booking_start_date"
                      value={formData.booking_start_date}
                      onChange={handleChange}
                      className="w-full border rounded p-2"
                    />
                  </InputCard>

                  <InputCard label="Time">
                    <input
                      type="time"
                      name="booking_start_time"
                      value={formData.booking_start_time}
                      onChange={handleChange}
                      className="w-full border rounded p-2"
                    />
                  </InputCard>

                  <InputCard label="Special Request">
                    <textarea
                      name="specialRequest"
                      value={formData.specialRequest}
                      onChange={handleChange}
                      className="w-full border rounded p-2 resize-none h-16"
                    />
                  </InputCard>

                  <InputCard label="Booking Purpose">
                    <input
                      type="text"
                      name="booking_purpose"
                      value={formData.booking_purpose}
                      onChange={handleChange}
                      placeholder="E.g. Team meeting, Client call, etc."
                      className="w-full border rounded p-2"
                      required
                    />
                  </InputCard>

                  <div className="flex justify-center">
                    <button
                      onClick={nextStep}
                      disabled={isLoading}
                      className="bg-emerald-600 text-white font-semibold py-1.5 rounded-xl w-[50%] hover:bg-emerald-400 transition disabled:opacity-60"
                    >
                      {isLoading ? 'Processing...' : 'Next'}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <h3 className="font-semibold text-lg text-center">Booking Summary & Payment</h3>
                  <div className="grid grid-cols-1 gap-4">
                    {[
                      ['Booking Type', formData.booking_type],
                      ['Booking Name', formData.booking_name],
                      ['Seats', formData.no_of_guests],
                      ['Duration', formData.durationType],
                      ['Date', formData.booking_start_date],
                      ['Time', formData.booking_start_time],
                    ].map(([label, value]) => (
                      <InputCard key={label} label={label}>
                        <p>{value}</p>
                      </InputCard>
                    ))}
                    <InputCard label="Payment Method">
                      <div className="w-full border rounded p-2 bg-gray-50">Razorpay</div>
                    </InputCard>
                  </div>

                  <div className="flex justify-between mt-4">
                    <button
                      onClick={prevStep}
                      className="bg-gray-300 text-gray-700 py-2 px-4 rounded-xl hover:bg-gray-400 transition"
                    >
                      Previous
                    </button>
                    <button
                      onClick={handlePayment}
                      disabled={isLoading}
                      className="bg-emerald-600 text-white py-2 px-4 rounded-xl hover:bg-emerald-400 transition disabled:opacity-60"
                    >
                      {isLoading ? 'Processing...' : 'Pay Now'}
                    </button>
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="space-y-6 p-4">
              <div className="text-center space-y-2">
                <h2 className="text-2xl font-bold text-emerald-600">Booking Confirmed!</h2>
                <p className="text-gray-600">Your booking has been successfully confirmed.</p>
                {transactionHistory[0] && (
                  <div className="mt-4 p-4 bg-green-50 rounded-lg border border-green-100">
                    <h3 className="font-semibold mb-2">Payment Details</h3>
                    <div className="grid grid-cols-2 gap-2 text-sm">
                      <span className="text-gray-600">Transaction ID:</span>
                      <span className="font-mono">{transactionHistory[0].paymentId}</span>
                      <span className="text-gray-600">Amount:</span>
                      <span>₹{(transactionHistory[0].amount).toFixed(2)}</span>
                      <span className="text-gray-600">Date:</span>
                      <span>{new Date(transactionHistory[0].timestamp).toLocaleString()}</span>
                      <span className="text-gray-600">Status:</span>
                      <span className="text-green-600 font-medium">
                        {transactionHistory[0].status === 'completed' ? 'Completed' : 'Pending'}
                      </span>
                    </div>
                  </div>
                )}
                <div className="mt-6">
                  <button
                    onClick={handleClose}
                    className="bg-emerald-600 text-white py-2 px-6 rounded-xl hover:bg-emerald-500 transition w-full"
                  >
                    Close
                  </button>
                  <button
                    onClick={() => {
                      console.log('View full transaction history');
                    }}
                    className="mt-2 text-emerald-600 hover:underline text-sm"
                  >
                    View Transaction History
                  </button>
                </div>
              </div>

              {/* Transaction History Section */}
              {transactionHistory.length > 0 && (
                <div className="mt-8">
                  <h3 className="font-semibold text-lg mb-3">Recent Transactions</h3>
                  <div className="space-y-3 max-h-60 overflow-y-auto pr-2">
                    {transactionHistory.map((txn, index) => (
                      <div key={index} className="p-3 bg-gray-50 rounded-lg border">
                        <div className="flex justify-between items-start">
                          <div>
                            <p className="font-medium">{txn.workspace}</p>
                            <p className="text-sm text-gray-500">
                              {new Date(txn.timestamp).toLocaleString()}
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="font-semibold">₹{txn.amount.toFixed(2)}</p>
                            <span 
                              className={`text-xs px-2 py-1 rounded-full ${
                                txn.status === 'completed' 
                                  ? 'bg-green-100 text-green-800' 
                                  : txn.status === 'failed'
                                  ? 'bg-red-100 text-red-800'
                                  : 'bg-yellow-100 text-yellow-800'
                              }`}
                            >
                              {txn.status}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {isError && (
            <p className="text-red-600 text-center font-medium mt-2">
              {error?.data?.message || 'Something went wrong'}
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default BookingPopup;
