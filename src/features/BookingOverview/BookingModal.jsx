import { Cancel } from '@mui/icons-material';
import React, { useEffect, useRef, useState } from 'react';
import { useCreateBookingMutation } from '../../store/services/bookingApi';
import { toast } from 'react-toastify';
import { getCurrentUser } from '../../utils/helperFunctions';
const InputCard = React.memo(function InputCard({ label, children }) {
  return (
    <div className="flex flex-col space-y-2 p-4 bg-gray-50 rounded-xl border h-28 justify-between shadow-sm">
      <label className="font-medium">{label}</label>
      {children}
    </div>
  );
});

const loadRazorpayScript = (src) => {
  return new Promise((resolve) => {
    const script = document.createElement('script');
    script.src = src;
    script.onload = () => {
      resolve(true);
    };
    script.onerror = () => {
      resolve(false);
    };
    document.body.appendChild(script);
  });
};

const BookingPopup = ({ onClose, workspace }) => {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    booking_type: 'table',
    booking_name: '',
    booking_start_date: '',
    booking_end_date: '',
    booking_start_time: '',
    booking_end_time: '',
    table_no: '1',
    no_of_guests: '1',
    booking_purpose: '',
    special_request: '',
    payment_method: 'razorpay',
    payment_id: '',
    user_id: '',
    entity_id: '',
  });

  // Set entity_id when workspace is available
  useEffect(() => {
    if (workspace?._id) {
      setFormData(prev => ({
        ...prev,
        entity_id: workspace._id
      }));
    } else {
      console.error('No workspace ID provided to BookingPopup');
      toast.error('Error: No workspace information available. Please try again.');
      onClose();
    }
  }, [workspace, onClose]);
  const [bookingConfirmed, setBookingConfirmed] = useState(false);
  const scrollRef = useRef(null);
  const [createBooking, { isLoading, isSuccess, isError, error }] = useCreateBookingMutation();

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

  const handleChange = (e) => {
    const container = scrollRef.current;
    const prevTop = container ? container.scrollTop : null;

    setFormData((d) => ({ ...d, [e.target.name]: e.target.value }));

    if (prevTop != null) {
      requestAnimationFrame(() => {
        if (container) container.scrollTop = prevTop;
      });
    }
  };

  const [transactionHistory, setTransactionHistory] = useState([]);

  // Load transaction history on component mount
  useEffect(() => {
    const loadTransactionHistory = async () => {
      try {
        const response = await fetch('/api/transactions');
        if (response.ok) {
          const data = await response.json();
          setTransactionHistory(data);
        }
      } catch (error) {
        console.error('Failed to load transaction history:', error);
      }
    };
    
    loadTransactionHistory();
  }, []);

  const handlePayment = async (bookingResponse) => {
    try {
      const res = await loadRazorpayScript('https://checkout.razorpay.com/v1/checkout.js');
      
      if (!res) {
        toast.error('Razorpay SDK failed to load. Are you online?');
        return;
      }

      // Calculate amount (you may want to calculate this based on your pricing logic)
      const amount = 50000; // 500.00 INR (in paise)
      const orderId = bookingResponse.data.orderId;
      const bookingId = bookingResponse.data.bookingId;

      const options = {
        key: 'YOUR_RAZORPAY_KEY', // Replace with your Razorpay key
        amount: amount.toString(),
        currency: 'INR',
        name: workspace?.name || 'Workspace Booking',
        description: `Booking for ${formData.bookingType} (${formData.durationType})`,
        order_id: orderId,
        handler: async function (response) {
          try {
            // Store transaction details
            const transactionData = {
              bookingId,
              orderId,
              paymentId: response.razorpay_payment_id,
              amount: amount / 100, // Convert back to rupees
              currency: 'INR',
              status: 'pending_verification',
              timestamp: new Date().toISOString(),
              workspace: workspace?.name || 'Unknown Workspace',
              bookingType: formData.bookingType,
              durationType: formData.durationType
            };

            // Verify payment on your server
            const verifyResponse = await fetch('/api/verify-payment', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_order_id: response.razorpay_order_id,
                razorpay_signature: response.razorpay_signature,
                bookingId,
                transactionData
              }),
            });

            const result = await verifyResponse.json();
            
            if (result.success) {
              // Update transaction status to completed
              transactionData.status = 'completed';
              
              // Add to local state
              setTransactionHistory(prev => [transactionData, ...prev]);
              
              setBookingConfirmed(true);
              toast.success('Payment successful! Booking confirmed.');
            } else {
              throw new Error(result.message || 'Payment verification failed');
            }
          } catch (error) {
            console.error('Payment verification failed:', error);
            toast.error('Payment verification failed. Please contact support.');
            
            // Update transaction status to failed
            if (transactionData) {
              transactionData.status = 'failed';
              setTransactionHistory(prev => [transactionData, ...prev]);
            }
          }
        },
        prefill: {
          name: 'Customer Name', // You might want to get this from user profile
          email: 'customer@example.com', // You might want to get this from user profile
          contact: '+919876543210', // You might want to get this from user profile
        },
        theme: {
          color: '#10B981', // emerald-500
        },
      };

      const paymentObject = new window.Razorpay(options);
      paymentObject.on('payment.failed', function (response) {
        toast.error(`Payment failed: ${response.error.description}`);
      });
      paymentObject.open();
    } catch (error) {
      console.error('Payment processing error:', error);
      toast.error('Failed to process payment. Please try again.');
    }
  };

  // Helper function to calculate end time based on start time and duration in hours
  const calculateEndTime = (startTime, durationHours) => {
    if (!startTime) return '';
    
    const [hours, minutes] = startTime.split(':').map(Number);
    const date = new Date();
    date.setHours(hours + durationHours, minutes, 0, 0);
    
    // Format back to HH:MM
    return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
  };

  const handleSubmit = async () => {
    try {
        const user = getCurrentUser();
      
      // Validate required fields
      if (!formData.entity_id) {
        throw new Error('No workspace information available. Please try again.');
      }
      
      if (!user?._id) {
        throw new Error('User not authenticated. Please log in to make a booking.');
      }

      // Format the booking data according to backend requirements
      const bookingData = {
        user_id: user._id,
        entity_id: formData.entity_id,
        booking_name: `Booking for ${workspace?.name || 'Workspace'}`,
        booking_start_date: formData.booking_start_date,
        booking_end_date: formData.booking_end_date || formData.booking_start_date, // Same as start date if not specified
        booking_start_time: formData.booking_start_time,
        booking_end_time: formData.booking_end_time || calculateEndTime(formData.booking_start_time, 2), // Default 2 hours duration
        table_no: formData.table_no || '1',
        no_of_guests: formData.no_of_guests || 1,
        booking_purpose: formData.booking_purpose || 'General',
        special_request: formData.special_request || '',
        payment_method: formData.payment_method || 'razorpay',
        payment_id: '', // Will be updated after successful payment
        status: 'pending_payment',
      };

      // First create the booking
      const result = await createBooking(bookingData).unwrap();
      
      // If payment is required, proceed with payment
      if (formData.payment_method === 'razorpay') {
        await handlePayment(result);
      } else {
        // For other payment methods or if no payment is required
        setBookingConfirmed(true);
      }
    } catch (err) {
      console.error('Booking creation failed:', err);
      toast.error(err?.data?.message || 'Failed to create booking. Please try again.');
    }
  };

  const nextStep = () => {
    if (step === 2) {
      handleSubmit();
    } else {
      setStep(step + 1);
    }
  };

  const prevStep = () => setStep((s) => Math.max(1, s - 1));

  const handleClose = () => {
    setStep(1);
    setBookingConfirmed(false);
    if (onClose) onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-white/50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl border-2 shadow-2xl w-full max-w-lg max-h-[90vh] flex flex-col relative">
        <button onClick={handleClose} className="absolute top-2 right-2 text-emerald-600 text-xl">
          <Cancel />
        </button>

        <div
          ref={scrollRef}
          className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-6 space-y-3"
        >
          {!bookingConfirmed ? (
            <>
              <h2 className="text-2xl font-bold text-center">Step {step} of 2</h2>
              <h2 className="text-2xl font-bold text-center text-emerald-600 hover:underline">
                {workspace?.name || 'Booking'}
              </h2>

              {step === 1 && (
                <div className="grid grid-cols-1 gap-4">
                  <InputCard label="Booking Type">
                    <select
                      name="bookingType"
                      value={formData.bookingType}
                      onChange={handleChange}
                      className="w-full border rounded p-2"
                    >
                      <option value="">Select</option>
                      <option value="individual">Individual</option>
                      <option value="team">Team</option>
                    </select>
                  </InputCard>

                  <InputCard label="Duration Type">
                    <select
                      name="durationType"
                      value={formData.durationType}
                      onChange={handleChange}
                      className="w-full border rounded p-2"
                    >
                      <option value="">Select</option>
                      <option value="hourly">Hourly</option>
                      <option value="daily">Daily</option>
                      <option value="monthly">Monthly</option>
                    </select>
                  </InputCard>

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
              )}

              {step === 2 && (
                <div className="space-y-4">
                  <h3 className="font-semibold text-lg text-center">Booking Summary & Payment</h3>

                  <div className="grid grid-cols-1 gap-4">
                    <InputCard label="Space Type" name="bookingType">
                      <p>{formData.bookingType}</p>
                    </InputCard>

                    <InputCard label="Seats" name="no_of_guests">
                      <p>{formData.no_of_guests}</p>
                    </InputCard>

                    <InputCard label="Duration" name="durationType">
                      <p>{formData.durationType}</p>
                    </InputCard>

                    <InputCard label="Date" name="booking_start_date">
                      <p>{formData.booking_start_date}</p>
                    </InputCard>

                    <InputCard label="Time" name="booking_start_time">
                      <p>{formData.booking_start_time}</p>
                    </InputCard>

                    <InputCard label="Payment Method">
                      <div className="w-full border rounded p-2 bg-gray-50">
                        Razorpay (Credit/Debit Card, UPI, Netbanking)
                        <input type="hidden" name="paymentMethod" value="razorpay" />
                      </div>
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
                      onClick={nextStep}
                      disabled={isLoading}
                      className="bg-emerald-600 text-white py-2 px-4 rounded-xl hover:bg-emerald-400 transition disabled:opacity-60"
                    >
                      {isLoading ? 'Confirming...' : 'Confirm Booking'}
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
                      // You can implement a function to view full transaction history
                      // or navigate to a dedicated transactions page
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
