import React, { useEffect, useRef, useState, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import Icon from '../../components/Icon/Icon';
import { toast } from 'react-toastify';
import {
  useCreateBookingMutation,
  useCreatePaymentOrderMutation,
  useVerifyPaymentAndCreateBookingMutation,
  useGetUserCreditBalanceQuery,
} from '../../store/services/bookingApi';
import { useGetTablesForEntityQuery } from '@/store/services/entityManagerApi';
import { useSelector } from 'react-redux';
import Button from '../../components/common/Button';

// Reusable InputCard component for consistent styling
// eslint-disable-next-line react/display-name
const InputCard = React.memo(({ label, children }) => (
  <div className="flex flex-col space-y-2 p-4 bg-gray-50 rounded-xl border h-28 justify-between shadow-sm">
    <label className="font-medium">{label}</label>
    {children}
  </div>
));

// Load Razorpay script dynamically
const loadRazorpayScript = (src) =>
  new Promise((resolve) => {
    if (document.querySelector(`script[src="${src}"]`)) return resolve(true);
    const script = document.createElement('script');
    script.src = src;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });

const BookingPopup = ({ onClose, workspace, prefilledData }) => {
  const navigate = useNavigate();
  // User data fetching
  const userId = useSelector((store) => store.auth.user?.id);

  // State management
  const [step, setStep] = useState(1);
  const [bookingConfirmed, setBookingConfirmed] = useState(false);
  const [transactionHistory, setTransactionHistory] = useState([]);
  const [useCreditPoints, setUseCreditPoints] = useState(false);
  const [creditPointsToUse, setCreditPointsToUse] = useState(0);
  const [payableAmount, setPayableAmount] = useState(500); // Default amount
  const [formData, setFormData] = useState({
    booking_type: prefilledData?.booking_type || 'Daily',
    booking_name: prefilledData?.booking_name || 'Individual',
    booking_start_date: prefilledData?.booking_start_date || '',
    booking_end_date: prefilledData?.booking_end_date || '',
    booking_start_time: prefilledData?.booking_start_time || '',
    booking_end_time: prefilledData?.booking_end_time || '',
    table_no: prefilledData?.table_no || [], // Changed to an empty array for multiple selections
    no_of_guests: prefilledData?.no_of_guests || '1',
    booking_purpose: prefilledData?.booking_purpose || '',
    specialRequest: prefilledData?.specialRequest || '',
    payment_method: 'razorpay',
    entity_id: workspace?.entity_id || '',
    durationType: prefilledData?.durationType || 'hourly',
  });

  const scrollRef = useRef(null);
  const [errors, setErrors] = useState({});

  // API mutations and queries
  const [createBooking, { isLoading, isError, error }] = useCreateBookingMutation();
  const [createPaymentOrder] = useCreatePaymentOrderMutation();
  const [verifyPaymentAndCreateBooking] = useVerifyPaymentAndCreateBookingMutation();

  // Fetch user credit points
  const { data: creditPointsData } = useGetUserCreditBalanceQuery(userId, {
    skip: !userId,
  });

  const userCreditPoints = creditPointsData?.creditBalance || 0; // Accessing creditBalance

  const baseAmount = useMemo(() => {
    const {
      booking_type,
      durationType,
      booking_start_date,
      booking_end_date,
      booking_start_time,
      booking_end_time,
    } = formData;
    let calculatedAmount = 0;

    if (!workspace) return 0;

    const hourlyRate = workspace.pricePerHour || 0;
    const dailyRate = workspace.pricePerDay || 0;
    const monthlyRate = workspace.pricePerMonth || 0;

    // Helper to parse time to minutes
    const parseTime = (time) => {
      if (!time) return 0;
      const [hours, minutes] = time.split(':').map(Number);
      return hours * 60 + minutes;
    };

    const startDateTime = new Date(`${booking_start_date}T${booking_start_time}:00`);
    const endDateTime = new Date(
      `${booking_end_date || booking_start_date}T${booking_end_time}:00`,
    );

    if (isNaN(startDateTime.getTime()) || isNaN(endDateTime.getTime())) return 0;

    const durationMs = endDateTime.getTime() - startDateTime.getTime();
    const durationHours = durationMs / (1000 * 60 * 60);
    const durationDays = durationMs / (1000 * 60 * 60 * 24);

    if (durationType === 'hourly') {
      calculatedAmount = hourlyRate * Math.ceil(durationHours);
    } else if (durationType === 'daily') {
      calculatedAmount = dailyRate * Math.ceil(durationDays);
    } else if (durationType === 'monthly') {
      // Assuming monthly rate is for a fixed period, or needs more complex calculation
      // For simplicity, if booking_type is Weekly, it's 7 days, if Daily, it's less than 7 days.
      // Monthly rate might apply if duration is close to a month.
      // This part might need further refinement based on business logic.
      calculatedAmount = monthlyRate; // Placeholder, needs actual logic for monthly duration
    }

    return Math.max(0, calculatedAmount);
  }, [formData, workspace]);

  // Calculate payable amount when credit points usage changes
  useEffect(() => {
    if (useCreditPoints && creditPointsToUse > 0) {
      const amountAfterCredit = Math.max(0, baseAmount - creditPointsToUse);
      setPayableAmount(amountAfterCredit);
    } else {
      setPayableAmount(baseAmount);
      setCreditPointsToUse(0);
    }
  }, [useCreditPoints, creditPointsToUse, baseAmount]);

  const { data: tablesData } = useGetTablesForEntityQuery(formData.entity_id);
  const tables = tablesData?.data || [];

  // Filter available tables based on number of guests
  const availableTables = tables.filter(
    (table) => table.isAvailable && table.occupancy >= Number(formData.no_of_guests),
  );

  // Auto-select first available table when guests change or tables are loaded
  useEffect(() => {
    if (availableTables.length > 0) {
      const currentSelectedTableIds = Array.isArray(formData.table_no)
        ? formData.table_no
        : [formData.table_no];
      const currentTableExists = availableTables.some((table) =>
        currentSelectedTableIds.includes(table._id),
      );

      if (!currentTableExists && currentSelectedTableIds.length === 0) {
        // Only auto-select if nothing is selected
        const defaultTableId = availableTables[0]?._id;
        setFormData((prev) => ({
          ...prev,
          table_no: defaultTableId ? [defaultTableId] : [], // Ensure it's always an array of IDs
        }));
      }
    }
  }, [formData.no_of_guests, availableTables, formData.table_no]);

  // Set entity_id from workspace prop
  useEffect(() => {
    if (!workspace?.entity_id) {
      toast.error('Workspace info missing');
      return onClose?.();
    }
    setFormData((prev) => ({ ...prev, entity_id: workspace.entity_id }));
  }, [workspace, onClose]);

  // Auto-calculate end date based on booking type
  useEffect(() => {
    const today = new Date();
    const formattedToday = today.toISOString().split('T')[0];

    if (formData.booking_type === 'Daily') {
      const startDate = formData.booking_start_date || formattedToday;
      setFormData((prev) => ({
        ...prev,
        booking_start_date: startDate,
        booking_end_date: startDate, // Prefill end date with start date
      }));
    } else if (formData.booking_type === 'Weekly') {
      const startDate = formData.booking_start_date ? new Date(formData.booking_start_date) : today;

      // Prevent selecting past dates
      if (startDate < today) {
        startDate.setDate(today.getDate());
      }

      const endDate = new Date(startDate);
      endDate.setDate(startDate.getDate() + 6);

      setFormData((prev) => ({
        ...prev,
        booking_start_date: startDate.toISOString().split('T')[0],
        booking_end_date: endDate.toISOString().split('T')[0],
      }));
    }
  }, [formData.booking_type, formData.booking_start_date]);

  // Form validation function
  const validateForm = () => {
    const newErrors = {};
    if (!formData.booking_type) newErrors.booking_type = 'Booking type is required.';
    if (!formData.booking_name) newErrors.booking_name = 'Booking name is required.';
    if (!formData.booking_start_date) newErrors.booking_start_date = 'Start date is required.';
    if (formData.booking_type === 'Daily' && !formData.booking_end_date) {
      newErrors.booking_end_date = 'End date is required for Daily bookings.';
    }
    if (!formData.booking_start_time) newErrors.booking_start_time = 'Start time is required.';
    if (!formData.booking_end_time) newErrors.booking_end_time = 'End time is required.';
    if (!formData.durationType) newErrors.durationType = 'Duration type is required.';
    if (!formData.no_of_guests || formData.no_of_guests < 1) {
      newErrors.no_of_guests = 'Please enter a valid number of seats.';
    }
    if (formData.specialRequest?.length > 200) {
      newErrors.specialRequest = 'Special requests cannot exceed 200 characters.';
    }
    if (!formData.booking_purpose) newErrors.booking_purpose = 'Booking purpose is required.';

    // Prevent booking for a past time on the same day
    const todayStr = new Date().toISOString().split('T')[0];
    if (formData.booking_start_date === todayStr) {
      const now = new Date();
      const [startHour, startMin] = (formData.booking_start_time || '').split(':').map(Number);
      const [endHour, endMin] = (formData.booking_end_time || '').split(':').map(Number);

      if (
        formData.booking_start_time &&
        (startHour < now.getHours() || (startHour === now.getHours() && startMin <= now.getMinutes()))
      ) {
        newErrors.booking_start_time = 'Start time must be in the future.';
      }
      if (
        formData.booking_end_time &&
        formData.booking_start_time &&
        (endHour < startHour || (endHour === startHour && endMin <= startMin))
      ) {
        newErrors.booking_end_time = 'End time must be after start time.';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Handle credit points input change
  const handleCreditPointsChange = (e) => {
    const value = Math.max(0, Math.min(userCreditPoints, parseInt(e.target.value) || 0));
    setCreditPointsToUse(value);
  };

  // Handle use all credit points
  const handleUseAllCreditPoints = () => {
    const maxUsable = Math.min(userCreditPoints, baseAmount);
    setCreditPointsToUse(maxUsable);
  };
  const handleChange = useCallback((e) => {
    const { name, value, options } = e.target;
    const container = scrollRef.current;
    const prevTop = container?.scrollTop;

    setFormData((prev) => {
      let newValue = value;
      if (name === 'table_no' && options) {
        newValue = Array.from(options)
          .filter((option) => option.selected)
          .map((option) => option.value);
      }

      // Deep compare for arrays to prevent unnecessary re-renders
      if (name === 'table_no') {
        if (JSON.stringify(prev[name]) === JSON.stringify(newValue)) return prev;
      } else if (prev[name] === newValue) return prev;

      return { ...prev, [name]: newValue };
    });

    // Clear error for this field if it exists
    setErrors((prev) => {
      if (!prev[name]) return prev;
      const newErrors = { ...prev };
      delete newErrors[name];
      return newErrors;
    });

    // Maintain scroll position after state update
    if (prevTop != null) {
      requestAnimationFrame(() => {
        if (container) container.scrollTop = prevTop;
      });
    }
  }, []);

  // Navigation between steps
  const nextStep = () => {
    if (!validateForm()) return;
    if (step === 2) handleSubmit();
    else setStep(step + 1);
  };

  const prevStep = () => setStep((s) => Math.max(1, s - 1));

  // Payment processing with Razorpay
  const handlePayment = async () => {
    try {
      if (!formData.entity_id || !userId) {
        throw new Error('Booking info missing or user not authenticated.');
      }

      const pointsToRedeem = useCreditPoints ? creditPointsToUse : 0;
      const amountToPay = payableAmount; // Use payableAmount after redemption

      const { order, transactionId, finalAmount, redeemPointsValue } = await createPaymentOrder({
        amount: amountToPay, // Pass the payableAmount
        originalAmount: baseAmount, // Pass the original base amount
        workspace: workspace?.name,
        bookingType: formData.booking_type,
        durationType: formData.durationType,
        bookingData: formData,
        pointsToRedeem,
      }).unwrap();

      // If full amount is covered by points, directly verify and create booking
      if (finalAmount === 0) {
        const result = await verifyPaymentAndCreateBooking({
          orderId: order.id,
          paymentId: 'CREDIT_ONLY', // Indicate credit-only payment
          signature: 'N/A', // No signature for credit-only
          transactionId,
          bookingData: {
            ...formData,
            payment_id: 'CREDIT_ONLY', // Indicate credit-only payment
            points_redeemed: pointsToRedeem,
            paid_amount: 0,
            total_price: baseAmount,
          },
        }).unwrap();

        if (result.success) {
          setBookingConfirmed(true);
          setTransactionHistory((prev) => [result.transaction, ...prev]);
          toast.success('Booking confirmed with credits!');
          navigate('/booking/my-bookings');
          onClose?.();
        } else {
          throw new Error(result.message || 'Credit-only booking failed');
        }
        return;
      }

      // Load Razorpay script
      const scriptLoaded = await loadRazorpayScript('https://checkout.razorpay.com/v1/checkout.js');
      if (!scriptLoaded) {
        return toast.error('Razorpay SDK failed to load.');
      }

      // Razorpay checkout options
      const options = {
        key: import.meta.env.VITE_RAZORPAY_KEY_ID,
        amount: order.amount,
        currency: order.currency,
        name: workspace?.name || 'Workspace Booking',
        description: `Booking ${formData.booking_type}`,
        order_id: order.id,
        prefill: {
          name: userId?.name,
          email: userId?.email,
          contact: userId?.contact_no,
        },
        theme: { color: '#10B981' },
        handler: async (response) => {
          try {
            const result = await verifyPaymentAndCreateBooking({
              orderId: response.razorpay_order_id,
              paymentId: response.razorpay_payment_id, // Send paymentId at top level
              signature: response.razorpay_signature,
              transactionId,
              bookingData: {
                ...formData,
                payment_id: response.razorpay_payment_id, // Keep it here for the Booking model
                points_redeemed: pointsToRedeem,
                paid_amount: finalAmount,
                total_price: finalAmount,
              },
            }).unwrap();

            if (result.success) {
              setBookingConfirmed(true);
              setTransactionHistory((prev) => [result.transaction, ...prev]);
              toast.success('Payment successful! Booking confirmed.');
              navigate('/booking/my-bookings'); // Navigate to MyBookings page
              onClose?.(); // Close the modal
            } else {
              throw new Error(result.message || 'Payment verification failed');
            }
          } catch (err) {
            toast.error(err.message || 'Payment verification failed');
          }
        },
        modal: {
          ondismiss: () => toast.info('Payment cancelled. Booking not confirmed.'),
        },
      };

      const paymentObject = new window.Razorpay(options);
      paymentObject.on('payment.failed', (err) =>
        toast.error(`Payment failed: ${err.error.description}`),
      );
      paymentObject.open();
    } catch (err) {
      toast.error(err?.data?.message || err.message || 'Payment initiation failed.');
    }
  };

  // Handle form submission
  const handleSubmit = async () => {
    if (!validateForm()) return;
    try {
      if (!formData.entity_id || !userId)
        throw new Error('Booking info missing or user not authenticated.');

      const amountToPay = Math.max(0, baseAmount - (useCreditPoints ? creditPointsToUse : 0));
      // If fully paid with credits, handle directly
      if (useCreditPoints && amountToPay === 0) {
        await handlePayment();
        return;
      }

      // Prepare booking data for pending payment
      const bookingData = {
        ...formData,
        user_id: userId,
        booking_end_date: formData.booking_end_date || formData.booking_start_date,
        booking_end_time: formData.booking_end_time,
        status: 'pending_payment',
        // Add credit points info if using them
        ...(useCreditPoints && {
          credit_points_used: creditPointsToRedeem,
          pointsToRedeem: creditPointsToRedeem,
        }),
      };

      if (formData.payment_method === 'razorpay') {
        await handlePayment();
      } else {
        const bookingData = {
          ...formData,
          user_id: userId,
          booking_end_date: formData.booking_end_date || formData.booking_start_date,
          booking_end_time: formData.booking_end_time,
          status: 'confirmed',
          payment_status: amountToPay === 0 ? 'paid_with_credits' : 'PAID', // Determine payment_status
          paid_amount: amountToPay, // Actual amount paid
          points_redeemed: useCreditPoints ? creditPointsToUse : 0, // Points redeemed
          total_price: amountToPay, // Total price after redemption
        };
        await createBooking(bookingData).unwrap();
        toast.success('Booking confirmed!');
        navigate('/booking/my-bookings');
        onClose?.();
      }
    } catch (err) {
      toast.error(err?.data?.message || err.message || 'Booking failed.');
    }
  };
  // Close popup and reset state
  const handleClose = () => {
    setStep(1);
    setBookingConfirmed(false);
    setUseCreditPoints(false);
    setCreditPointsToUse(0);
    onClose?.();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/30 flex items-center justify-center p-4 sm:backdrop-blur-sm">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md max-h-[90vh] flex flex-col relative">
        {/* Header with close button */}
        <div className="flex items-center justify-between p-4 border-b">
          <h1 className="text-xl font-semibold">Book Workspace</h1>
          <Button
            onClick={handleClose}
            className="text-emerald-600"
            title="Close"
          >
            <Icon name="HiMarkRed" className="h-10 w-10" />
          </Button>
        </div>

        {/* Scrollable form content */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-5">
          {!bookingConfirmed ? (
            <>
              {/* Step 1: Booking Details Form */}
              {step === 1 ? (
                <div className="space-y-5">
                  {/* Booking Name Selection */}
                  <div className="flex gap-3">
                    {['Individual', 'Team'].map((name) => (
                      <Button
                        key={name}
                        type="button"
                        onClick={() => setFormData((d) => ({ ...d, booking_name: name }))}
                        className={`flex-1 py-2.5 rounded-lg font-medium transition ${
                          formData.booking_name === name
                            ? 'bg-gradient-to-b from-emerald-600 to-emerald-700 white-text'
                            : 'bg-white border-2 border-gray-200 text-gray-700'
                        }`}
                        title={name}
                      >
                        {name}
                      </Button>
                    ))}
                    {errors.booking_name && (
                      <p className="text-red-500 text-sm">{errors.booking_name}</p>
                    )}
                  </div>

                  {/* Booking Type Selection */}
                  <div className="space-y-2">
                    <label className=" font-medium">Booking Type</label>
                    <div className="grid grid-cols-2 gap-3">
                      {['Weekly', 'Daily'].map((type) => (
                        <Button
                          key={type}
                          type="button"
                          onClick={() => setFormData((d) => ({ ...d, booking_type: type }))}
                          className={`py-3 rounded-lg font-medium transition ${
                            formData.booking_type === type
                              ? 'bg-gradient-to-b from-emerald-600 to-emerald-700 white-text'
                              : 'bg-white border-2 border-gray-200 text-gray-600'
                          }`}
                          title={type}
                        >
                          {type}
                        </Button>
                      ))}
                    </div>
                    {errors.booking_type && (
                      <p className="text-red-500 text-sm">{errors.booking_type}</p>
                    )}
                  </div>

                  {/* Date Selection */}
                  <div className="space-y-2">
                    <label className="text-emerald-600 font-medium">Start Date</label>
                    <input
                      type="date"
                      name="booking_start_date"
                      value={formData.booking_start_date || ''}
                      onChange={handleChange}
                      min={new Date().toISOString().split('T')[0]}
                      className={`w-full p-3 border-2 rounded-lg focus:outline-none ${
                        errors.booking_start_date ? 'border-red-500' : 'border-gray-200'
                      }`}
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-emerald-600 font-medium">End Date</label>
                    <input
                      type="date"
                      name="booking_end_date"
                      value={formData.booking_end_date || ''}
                      onChange={handleChange}
                      disabled={formData.booking_type === 'Weekly'}
                      min={formData.booking_start_date || new Date().toISOString().split('T')[0]}
                      className={`w-full p-3 border-2 rounded-lg focus:outline-none ${
                        errors.booking_end_date ? 'border-red-500' : 'border-gray-200'
                      } ${formData.booking_type === 'Weekly' ? 'bg-gray-100 cursor-not-allowed' : ''}`}
                    />
                  </div>

                  {/* Time Selection */}
                  <div className="space-y-2">
                    <label className="text-emerald-600 font-medium">Working Hours</label>
                    <div className="grid grid-cols-2 gap-3">
                      <input
                        type="time"
                        name="booking_start_time"
                        value={formData.booking_start_time}
                        onChange={handleChange}
                        className={`w-full p-3 border-2 rounded-lg focus:outline-none ${
                          errors.booking_start_time ? 'border-red-500' : 'border-gray-200'
                        }`}
                      />
                      <input
                        type="time"
                        name="booking_end_time"
                        value={formData.booking_end_time}
                        onChange={handleChange}
                        className={`w-full p-3 border-2 rounded-lg focus:outline-none ${
                          errors.booking_end_time ? 'border-red-500' : 'border-gray-200'
                        }`}
                      />
                    </div>
                    {(errors.booking_start_time || errors.booking_end_time) && (
                      <p className="text-red-500 text-sm">
                        {errors.booking_start_time || errors.booking_end_time}
                      </p>
                    )}
                  </div>

                  {/* Duration Type Selection */}
                  {/* <div className="space-y-2">
                    <label className="text-emerald-600 font-medium">Duration Type</label>
                    <div className="grid grid-cols-3 gap-2">
                      {['hourly', 'daily', 'monthly'].map((type) => (
                        <button
                          key={type}
                          onClick={() => setFormData((d) => ({ ...d, durationType: type }))}
                          className={`py-2.5 rounded-lg font-medium transition capitalize ${
                            formData.durationType === type
                              ? 'bg-emerald-500 white-text'
                              : 'bg-white border-2 border-gray-200 text-gray-600'
                          }`}
                        >
                          {type}
                        </button>
                      ))}
                    </div>
                    {errors.durationType && (
                      <p className="text-red-500 text-sm">{errors.durationType}</p>
                    )}
                  </div> */}

                  {/* Number of Guests Input */}
                  <div className="space-y-2">
                    <label className="text-emerald-600 font-medium">Number of Seats</label>
                    <input
                      type="number"
                      name="no_of_guests"
                      value={formData.no_of_guests}
                      onChange={handleChange}
                      min="1"
                      className={`w-full p-3 border-2 rounded-lg focus:outline-none ${
                        errors.no_of_guests ? 'border-red-500' : 'border-gray-200'
                      }`}
                    />
                    {errors.no_of_guests && (
                      <p className="text-red-500 text-sm">{errors.no_of_guests}</p>
                    )}
                  </div>

                  {/* Booking Purpose Input */}
                  <div className="space-y-2">
                    <label className="text-emerald-600 font-medium">Booking Purpose</label>
                    <textarea
                      name="booking_purpose"
                      value={formData.booking_purpose}
                      onChange={handleChange}
                      rows="3"
                      placeholder="e.g., Team meeting, client presentation, individual work"
                      className={`w-full p-3 border-2 rounded-lg focus:outline-none ${
                        errors.booking_purpose ? 'border-red-500' : 'border-gray-200'
                      }`}
                    ></textarea>
                    {errors.booking_purpose && (
                      <p className="text-red-500 text-sm">{errors.booking_purpose}</p>
                    )}
                  </div>

                  {/* Table Selection */}
                  <div className="space-y-2">
                    <label className="text-emerald-600 font-medium">Select Table</label>
                    <select
                      name="table_no"
                      value={formData.table_no}
                      onChange={handleChange}
                      className={`w-full p-3 border-2 rounded-lg focus:outline-none ${
                        errors.table_no ? 'border-red-500' : 'border-gray-200'
                      }`}
                      disabled={availableTables.length === 0}
                      multiple // Added multiple attribute
                    >
                      {availableTables.length > 0 ? (
                        availableTables.map((table) => (
                          <option key={table._id} value={table._id}>
                            Table {table.table_no} ({table.occupancy} seats available)
                          </option>
                        ))
                      ) : (
                        <option value="">
                          {tables.length === 0
                            ? 'Loading tables...'
                            : 'No available tables for the selected number of guests'}
                        </option>
                      )}
                    </select>
                    {availableTables.length > 0 && (
                      <p className="text-sm text-gray-500">
                        {availableTables.length} table{availableTables.length !== 1 ? 's' : ''}{' '}
                        available
                      </p>
                    )}
                    {errors.table_no && <p className="text-red-500 text-sm">{errors.table_no}</p>}
                  </div>

                  {/* Next Step Button */}
                  <div className="flex justify-center pt-2">
                    <Button
                      type="button"
                      onClick={nextStep}
                      disabled={isLoading}
                      className="bg-gradient-to-b from-emerald-600 to-emerald-700 white-text font-semibold py-3 rounded-full w-full hover:bg-emerald-600 transition disabled:opacity-60 shadow-lg"
                      title="Next"
                    >
                      {isLoading ? 'Processing...' : 'Next'}
                    </Button>
                  </div>
                </div>
              ) : (
                /* Step 2: Booking Summary & Payment with Credit Points */
                <div className="space-y-4">
                  <h3 className="font-semibold text-lg text-center">Booking Summary & Payment</h3>

                  {/* Credit Points Redemption Section */}
                  {userCreditPoints > 0 && (
                    <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
                      <div className="flex items-center justify-between mb-3">
                        <div>
                          <h4 className="font-semibold text-blue-800">Credit Points Available</h4>
                          <p className="text-blue-600 text-sm">
                            You have {userCreditPoints} points (₹{userCreditPoints})
                          </p>
                        </div>
                        <Button
                          type="button"
                          onClick={() => {
                            setUseCreditPoints(!useCreditPoints);
                            if (!useCreditPoints) {
                              setCreditPointsToUse(Math.min(userCreditPoints, baseAmount));
                            } else {
                              setCreditPointsToUse(0);
                            }
                          }}
                          className={`px-4 py-2 rounded-lg font-medium transition ${
                            useCreditPoints
                              ? 'bg-blue-600 white-text'
                              : 'bg-white border border-blue-300 text-blue-600'
                          }`}
                          title={useCreditPoints ? 'Using Credits' : 'Use Credits'}
                        >
                          {useCreditPoints ? 'Using Credits' : 'Use Credits'}
                        </Button>
                      </div>

                      {useCreditPoints && (
                        <div className="mt-3 space-y-3">
                          <div className="flex items-center justify-between">
                            <label className="text-sm font-medium text-gray-700">
                              Points to use:
                            </label>
                            <Button
                              type="button"
                              onClick={handleUseAllCreditPoints}
                              className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded hover:bg-blue-200 transition"
                              title="Use Max"
                            >
                              Use Max
                            </Button>
                          </div>

                          <div className="flex items-center space-x-3">
                            <input
                              type="range"
                              min="0"
                              max={Math.min(userCreditPoints, baseAmount)}
                              value={creditPointsToUse}
                              onChange={handleCreditPointsChange}
                              className="flex-1 h-2 bg-blue-200 rounded-lg appearance-none cursor-pointer"
                            />
                            <div className="w-20">
                              <input
                                type="number"
                                min="0"
                                max={Math.min(userCreditPoints, baseAmount)}
                                value={creditPointsToUse}
                                onChange={handleCreditPointsChange}
                                className="w-full p-2 border border-gray-300 rounded text-center text-sm"
                              />
                            </div>
                          </div>

                          <div className="flex justify-between text-sm pt-2 border-t border-blue-200">
                            <span className="text-gray-600">Points value:</span>
                            <span className="font-semibold">₹{creditPointsToUse}</span>
                          </div>
                        </div>
                      )}
                    </div>
                  )}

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

                    {/* Amount Breakdown */}
                    <InputCard label="Amount Breakdown">
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span>Base Amount:</span>
                          <span>₹{baseAmount}</span>
                        </div>
                        {useCreditPoints && creditPointsToUse > 0 && (
                          <>
                            <div className="flex justify-between text-green-600">
                              <span>Credit Points Discount:</span>
                              <span>-₹{creditPointsToUse}</span>
                            </div>
                            <div className="flex justify-between text-blue-600 text-xs">
                              <span>Points used:</span>
                              <span>{creditPointsToUse} points</span>
                            </div>
                          </>
                        )}
                        <div className="flex justify-between font-semibold border-t pt-2">
                          <span>Payable Amount:</span>
                          <span className="text-lg">₹{payableAmount}</span>
                        </div>
                      </div>
                    </InputCard>

                    <InputCard label="Payment Method">
                      <div className="w-full border rounded p-2 bg-gray-50">
                        {payableAmount === 0 ? 'Paid with Credit Points' : 'Razorpay'}
                      </div>
                    </InputCard>
                  </div>

                  {/* Navigation Buttons */}
                  <div className="flex justify-between mt-4">
                    <Button
                      type="button"
                      onClick={prevStep}
                      className="bg-gray-300 text-gray-700 py-2 px-4 rounded-xl hover:bg-gray-400 transition"
                      title="Previous"
                    >
                      Previous
                    </Button>
                    <Button
                      type="button"
                      onClick={handlePayment}
                      disabled={isLoading}
                      className="bg-emerald-600 white-text py-2 px-4 rounded-xl hover:bg-emerald-400 transition disabled:opacity-60"
                      title={payableAmount === 0 ? 'Confirm Booking' : 'Pay Now'}
                    >
                      {isLoading
                        ? 'Processing...'
                        : payableAmount === 0
                          ? 'Confirm Booking'
                          : 'Pay Now'}
                    </Button>
                  </div>
                </div>
              )}
            </>
          ) : (
            /* Booking Confirmation Screen (remains the same) */
            <div className="space-y-6 p-4">
              <div className="text-center space-y-2">
                <h2 className="text-2xl font-bold text-emerald-600">Booking Confirmed!</h2>
                <p className="text-gray-600">Your booking has been successfully confirmed.</p>

                {/* Payment Details */}
                {transactionHistory[0] && (
                  <div className="mt-4 p-4 bg-green-50 rounded-lg border border-green-100">
                    <h3 className="font-semibold mb-2">Payment Details</h3>
                    <div className="grid grid-cols-2 gap-2 text-sm">
                      <span className="text-gray-600">Transaction ID:</span>
                      <span className="font-mono">{transactionHistory[0].paymentId}</span>
                      {/* Show original amount and final amount for transparency */}
                      <span className="text-gray-600">Original Amount:</span>
                      <span>₹{transactionHistory[0].amount.toFixed(2)}</span>
                      <span className="text-gray-600">Amount Paid:</span>
                      <span className="font-semibold text-green-600">
                        ₹
                        {transactionHistory[0].finalAmount?.toFixed(2) ||
                          transactionHistory[0].amount.toFixed(2)}
                      </span>
                      {/* Show points discount if applicable */}
                      {transactionHistory[0].points && (
                        <>
                          <span className="text-gray-600">Points Used:</span>
                          <span>{transactionHistory[0].points.redeemed} points</span>
                          <span className="text-gray-600">Points Discount:</span>
                          <span className="text-green-600">
                            -₹{transactionHistory[0].points.discount?.toFixed(2)}
                          </span>
                          <span className="text-gray-600">Points Earned:</span>
                          <span className="text-blue-600">
                            +{transactionHistory[0].points.earned} points
                          </span>
                        </>
                      )}

                      <span className="text-gray-600">Date:</span>
                      <span>{new Date(transactionHistory[0].timestamp).toLocaleString()}</span>
                      <span className="text-gray-600">Status:</span>
                      <span className="text-green-600 font-medium">
                        {transactionHistory[0].status === 'completed' ? 'Completed' : 'Pending'}
                      </span>
                    </div>
                  </div>
                )}

                {/* Action Buttons */}
                <div className="mt-6">
                  <Button
                    type="button"
                    onClick={handleClose}
                    className="bg-emerald-600 white-text py-2 px-6 rounded-xl hover:bg-emerald-500 transition w-full"
                    title="Close"
                  >
                    Close
                  </Button>
                  <Button
                    type="button"
                    onClick={() => {}}
                    className="mt-2 text-emerald-600 hover:underline text-sm"
                    title="View Transaction History"
                  >
                    View Transaction History
                  </Button>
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
                            {/* Show final amount instead of original amount */}
                            <p className="font-semibold">
                              ₹{(txn.finalAmount || txn.amount).toFixed(2)}
                            </p>
                            {txn.finalAmount && txn.finalAmount !== txn.amount && (
                              <p className="text-xs text-gray-500 line-through">
                                ₹{txn.amount.toFixed(2)}
                              </p>
                            )}
                            {txn.points && (
                              <p className="text-xs text-blue-600">
                                {txn.points.redeemed} pts used
                              </p>
                            )}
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

          {/* Error Display */}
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
