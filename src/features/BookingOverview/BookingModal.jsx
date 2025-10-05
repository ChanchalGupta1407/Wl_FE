import { Cancel } from '@mui/icons-material';
import React, { useEffect, useRef, useState } from 'react';
import { useCreateBookingMutation } from '../../store/services/bookingApi'; // adjust import path if needed

const InputCard = React.memo(function InputCard({ label, children }) {
  return (
    <div className="flex flex-col space-y-2 p-4 bg-gray-50 rounded-xl border h-28 justify-between shadow-sm">
      <label className="font-medium">{label}</label>
      {children}
    </div>
  );
});

const BookingPopup = ({ onClose, workspace }) => {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    bookingType: '',
    durationType: '',
    seats: '',
    date: '',
    time: '',
    specialRequest: '',
    paymentMethod: '',
  });
  const [bookingConfirmed, setBookingConfirmed] = useState(false);
  const scrollRef = useRef(null);

  // ✅ RTK Query mutation hook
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

  const handleSubmit = async () => {
    try {
      const payload = {
        workspaceId: workspace?._id,
        ...formData,
      };
      await createBooking(payload).unwrap();
      setBookingConfirmed(true);
    } catch (err) {
      console.error('Booking creation failed:', err);
      alert('Failed to create booking. Please try again.');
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
                      name="seats"
                      value={formData.seats}
                      onChange={handleChange}
                      className="w-full border rounded p-2"
                    />
                  </InputCard>

                  <InputCard label="Date">
                    <input
                      type="date"
                      name="date"
                      value={formData.date}
                      onChange={handleChange}
                      className="w-full border rounded p-2"
                    />
                  </InputCard>

                  <InputCard label="Time">
                    <input
                      type="time"
                      name="time"
                      value={formData.time}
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
                    <InputCard label="Space Type">
                      <p>{formData.bookingType}</p>
                    </InputCard>

                    <InputCard label="Seats">
                      <p>{formData.seats}</p>
                    </InputCard>

                    <InputCard label="Duration">
                      <p>{formData.durationType}</p>
                    </InputCard>

                    <InputCard label="Date">
                      <p>{formData.date}</p>
                    </InputCard>

                    <InputCard label="Time">
                      <p>{formData.time}</p>
                    </InputCard>

                    <InputCard label="Payment Method">
                      <select
                        name="paymentMethod"
                        value={formData.paymentMethod}
                        onChange={handleChange}
                        className="w-full border rounded p-2"
                      >
                        <option value="">Select</option>
                        <option value="card">Credit/Debit Card</option>
                        <option value="paypal">PayPal</option>
                        <option value="applepay">Apple Pay</option>
                      </select>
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
            <div className="text-center space-y-4 py-4">
              <h2 className="text-2xl font-bold">Booking Confirmed!</h2>
              <p>Your booking has been successfully confirmed.</p>
              <button
                onClick={handleClose}
                className="bg-emerald-600 text-white py-1.5 px-6 rounded-xl hover:bg-emerald-400 transition"
              >
                Close
              </button>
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
