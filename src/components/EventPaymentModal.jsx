import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { FiX, FiCreditCard, FiLock, FiShield, FiCheck } from 'react-icons/fi';
import { Button } from '../features/BookingOverview/ui/button';
import { useEventPayment } from '../hooks/useEventPayment';
import { formatCurrency } from '../pages/EventPage/eventPageUtils';
import useModalDismiss from '../hooks/useModalDismiss';

const EventPaymentModal = ({
  event,
  bookedSeats,
  seatPrice,
  payableAmount,
  couponDiscount,
  couponCode,
  selectedPaymentMethod,
  user,
  ticketCategory,
  ticketTierId,
  onSuccess,
  onCancel,
  onRemoveCoupon,
  isOpen,
}) => {
  const {
    loading,
    error,
    createPaymentOrder,
    openRazorpayCheckout,
    verifyPaymentAndRegister,
    registerForFreeEvent,
  } = useEventPayment();

  const [processing, setProcessing] = useState(false);
  const [paymentStep, setPaymentStep] = useState('confirm'); // confirm, processing, success

  // Called before the early return so the hook order stays stable across renders.
  const panelRef = useModalDismiss(isOpen && paymentStep === 'confirm', () => onCancel());

  if (!isOpen) return null;

  const totalAmount =
    typeof payableAmount === 'number' ? payableAmount : (event.price || 0) * bookedSeats;
  const isFreeEvent = totalAmount === 0;
  const effectiveSeatPrice = typeof seatPrice === 'number' ? seatPrice : Number(event.price || 0);

  const handlePayment = async () => {
    try {
      setProcessing(true);
      setPaymentStep('processing');

      // Step 1: Create payment order (amount is computed securely on backend)
      const orderData = await createPaymentOrder({
        eventId: event._id,
        bookedSeats,
        couponCode,
        ticketCategory,
        ticketTierId,
      });

      // The server is the authority on price. If its total differs from what the user just
      // reviewed, never open the gateway — the user must not be charged an amount they did not
      // see. Sending them back to re-confirm is the only safe outcome.
      if (Number(orderData.finalAmount) !== Number(totalAmount)) {
        setProcessing(false);
        setPaymentStep('confirm');
        onCancel(
          `The price for this booking is now ${formatCurrency(orderData.finalAmount)}. Please review and confirm again.`,
        );
        return;
      }

      // If free event or amount is 0
      if (orderData.finalAmount === 0) {
        await registerForFreeEvent(orderData.transactionId);
        setPaymentStep('success');
        setTimeout(() => {
          onSuccess('Registration successful!');
        }, 1500);
        return;
      }

      // Step 2: Open Razorpay checkout
      const paymentData = await openRazorpayCheckout(orderData.order, {
        callback_url: `${import.meta.env.VITE_API_BASE_URL}/payment/razorpay-callback?redirect_url=${encodeURIComponent(window.location.href)}`,
        prefill: {
          name: user?.name || 'User',
          email: user?.email || '',
          contact: user?.contact_no || user?.phone || '',
        },
        notes: {
          eventId: event._id,
          eventTitle: event.title,
          bookedSeats: bookedSeats,
          userId: user?._id,
        },
      });

      // Step 3: Verify payment and register
      const registration = await verifyPaymentAndRegister(paymentData, orderData.transactionId);

      setPaymentStep('success');
      setTimeout(() => {
        onSuccess('Registration successful!', registration);
      }, 1500);
    } catch (err) {
      console.error('Payment error:', err);
      setProcessing(false);
      setPaymentStep('confirm');
      onCancel(err.message);
    }
  };

  const renderConfirmStep = () => (
    <div className="space-y-4">
      {/* Event Details */}
      <div className="rounded-lg border border-slate-200 bg-slate-50 px-6 py-2">
        <h3 className="text-lg font-semibold text-slate-900 mb-4">Event Details</h3>
        <div className="space-y-1">
          <div className="flex justify-between">
            <span className="text-slate-600">Event:</span>
            <span className="font-medium text-slate-900">{event.title}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-600">Seats:</span>
            <span className="font-medium text-slate-900">{bookedSeats}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-600">Price per seat:</span>
            <span className="font-medium text-slate-900">
              {isFreeEvent ? 'Free' : formatCurrency(effectiveSeatPrice)}
            </span>
          </div>
          {!!couponCode && (
            <div className="flex items-center justify-between">
              <span className="text-slate-600">Coupon</span>
              <div className="flex items-center gap-2">
                <span className="font-medium text-emerald-700">{couponCode}</span>
                {typeof onRemoveCoupon === 'function' && (
                  <button
                    type="button"
                    onClick={onRemoveCoupon}
                    disabled={processing || loading}
                    className="text-xs font-semibold text-red-600 transition hover:text-red-700 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Remove
                  </button>
                )}
              </div>
            </div>
          )}
          <div className="border-t border-slate-200 pt-3 flex justify-between">
            <span className="text-lg font-semibold text-slate-900">Total:</span>
            <span className="text-lg font-bold text-slate-900">{formatCurrency(totalAmount)}</span>
          </div>
          {couponDiscount > 0 && (
            <div className="mt-2 text-sm text-emerald-700">
              Coupon discount applied: {formatCurrency(couponDiscount)}
            </div>
          )}
        </div>
      </div>
      {/* Payment Method */} {/* Security Notice */}
      <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
        <div className="flex items-start gap-3">
          <FiLock className="w-5 h-5 text-amber-600 mt-0.5" />
          <div>
            <p className="font-medium text-amber-900">Secure Payment</p>
            <p className="text-sm text-amber-700 mt-1">
              Your payment information is encrypted and processed securely by Razorpay. We do not
              store your card details.
            </p>
          </div>
        </div>
      </div>
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4">
          <p className="text-sm text-red-700">{error}</p>
        </div>
      )}
    </div>
  );

  const renderProcessingStep = () => (
    <div className="text-center space-y-6 py-8">
      <div className="relative">
        <div className="w-16 h-16 border-4 border-slate-200 border-t-[#0d9488] rounded-full animate-spin mx-auto"></div>
        <div className="absolute inset-0 flex items-center justify-center">
          <FiCreditCard className="w-6 h-6 text-[#0d9488]" />
        </div>
      </div>
      <div>
        {/* This step renders inside the white modal card — white text made the only instruction
            about finishing in the Razorpay window invisible. Matches the success step's colours. */}
        <h3 className="text-lg font-semibold text-slate-900 mb-2">
          {isFreeEvent ? 'Confirming Registration...' : 'Processing Payment...'}
        </h3>
        <p className="text-slate-600">
          {isFreeEvent
            ? 'Please wait while we confirm your seat.'
            : 'Please complete the payment in the Razorpay window.'}
        </p>
      </div>
    </div>
  );

  const renderSuccessStep = () => (
    <div className="text-center space-y-6 py-8">
      <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto">
        <FiCheck className="w-8 h-8 text-green-600" />
      </div>
      <div>
        <h3 className="text-lg font-semibold text-slate-900 mb-2">Registration Successful!</h3>
        <p className="text-slate-600">
          Your event registration has been confirmed. You will receive a confirmation email shortly.
        </p>
      </div>
    </div>
  );

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm  flex items-center justify-center z-50 p-4">
      <motion.div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="event-payment-modal-title"
        tabIndex={-1}
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        // max-h was 110vh with overflow-hidden, so on a short viewport the confirm button sat
        // below the fold with no way to scroll to it.
        className="bg-white rounded-lg max-w-md w-full max-h-[90vh] overflow-y-auto border border-primary shadow-lg"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-slate-200">
          <h2 id="event-payment-modal-title" className="text-xl font-semibold text-black">
            {paymentStep === 'confirm' &&
              (isFreeEvent ? 'Confirm Registration' : 'Complete Payment')}
            {paymentStep === 'processing' && 'Processing...'}
            {paymentStep === 'success' && 'Success!'}
          </h2>
          {paymentStep === 'confirm' && (
            <Button
              type="button"
              variant="closeButton"
              size="sm"
              aria-label="Close payment"
              onClick={() => onCancel()}
              disabled={processing}
              className="transition-colors"
            >
              <FiX className="w-5 h-5" />
            </Button>
          )}
        </div>

        {/* Content */}
        <div className="px-3 py-3 overflow-y-auto max-h-[calc(90vh-140px)]">
          {paymentStep === 'confirm' && renderConfirmStep()}
          {paymentStep === 'processing' && renderProcessingStep()}
          {paymentStep === 'success' && renderSuccessStep()}
        </div>

        {/* Footer */}
        {paymentStep === 'confirm' && (
          <div className="flex gap-3 p-3 border-t border-slate-200">
            <Button
              onClick={() => onCancel()}
              disabled={processing}
              variant="outline"
              className="flex-1 border-primary "
            >
              Cancel
            </Button>
            <Button
              variant="outline"
              onClick={handlePayment}
              disabled={processing || loading}
              className="flex-1 bg-[#0d9488] text-white hover:bg-[#0d9488]/90 disabled:bg-[#0d9488]/70 disabled:text-white/70 disabled:cursor-not-allowed transition-colors"
            >
              {processing || loading
                ? 'Processing...'
                : isFreeEvent
                  ? 'Confirm Registration'
                  : 'Pay Now'}
            </Button>
          </div>
        )}
      </motion.div>
    </div>
  );
};

export default EventPaymentModal;
