import { useState } from 'react';
import toastService from '../utils/toastService';
import {
  useCreateEventPaymentOrderMutation,
  useVerifyEventPaymentAndRegisterMutation,
} from '../store/services/eventApi';

export const useEventPayment = () => {
  const [error, setError] = useState(null);

  const [createPaymentOrderApi, { isLoading: isCreatingOrder }] =
    useCreateEventPaymentOrderMutation();
  const [verifyPaymentAndRegisterApi, { isLoading: isVerifying }] =
    useVerifyEventPaymentAndRegisterMutation();

  const loading = isCreatingOrder || isVerifying;

  const handleFileload = (src) => {
    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = src;
      script.onload = () => resolve();
      script.onerror = () => reject(new Error(`Failed to load: ${src}`));
      try { document.body.appendChild(script); } catch (e) { console.warn('Script injection blocked by privacy settings', e); }
    });
  };

  /**
   * Creates the Razorpay order. The amount is computed server-side from the event, seat count
   * and ticket tier — it is deliberately not sent from here, so a tampered or merely stale
   * client total cannot influence what is charged.
   */
  const createPaymentOrder = async ({
    eventId,
    bookedSeats,
    couponCode = '',
    ticketCategory = '',
    ticketTierId = null,
  }) => {
    setError(null);
    try {
      const response = await createPaymentOrderApi({
        eventId,
        bookedSeats,
        couponCode,
        ticketCategory,
        ticketTierId,
      }).unwrap();

      return response;
    } catch (err) {
      const errorMsg = err?.data?.message || err?.message || 'Failed to create payment order';
      setError(errorMsg);
      toastService.error(errorMsg);
      throw err;
    }
  };

  const openRazorpayCheckout = async (order, options = {}) => {
    // Load Razorpay script if not already loaded
    if (!window.Razorpay) {
      try {
        await handleFileload('https://checkout.razorpay.com/v1/checkout.js');
      } catch (err) {
        setError('Failed to load Razorpay checkout');
        toastService.error('Failed to load payment gateway');
        throw err;
      }
    }

    return new Promise((resolve, reject) => {
      try {
        const razorpay = new window.Razorpay({
          key: import.meta.env.VITE_RAZORPAY_KEY_ID,
          order_id: order.id,
          amount: order.amount,
          currency: order.currency,
          ...options,
          ...(options.callback_url ? { callback_url: options.callback_url, redirect: true } : {
            handler: (response) => {
              resolve({
                orderId: order.id,
                paymentId: response.razorpay_payment_id,
                signature: response.razorpay_signature,
              });
            }
          }),
          modal: {
            ondismiss: () => {
              reject(new Error('Payment cancelled by user'));
            },
          },
        });

        razorpay.open();
      } catch (err) {
        setError('Failed to open payment checkout');
        reject(err);
      }
    });
  };

  const verifyPaymentAndRegister = async (paymentData, transactionId) => {
    setError(null);
    try {
      const response = await verifyPaymentAndRegisterApi({
        orderId: paymentData.orderId,
        paymentId: paymentData.paymentId,
        signature: paymentData.signature,
        transactionId,
      }).unwrap();

      return response.data; // Return registration data
    } catch (err) {
      const errorMsg = err?.data?.message || err?.message || 'Failed to verify payment';
      setError(errorMsg);
      toastService.error(errorMsg);
      throw err;
    }
  };

  const registerForFreeEvent = async (transactionId) => {
    setError(null);
    try {
      const response = await verifyPaymentAndRegisterApi({
        orderId: 'free',
        paymentId: 'FREE',
        signature: 'N/A',
        transactionId,
      }).unwrap();

      return response.data;
    } catch (err) {
      const errorMsg = err?.data?.message || err?.message || 'Failed to register for free event';
      setError(errorMsg);
      toastService.error(errorMsg);
      throw err;
    }
  };

  return {
    loading,
    error,
    createPaymentOrder,
    openRazorpayCheckout,
    verifyPaymentAndRegister,
    registerForFreeEvent,
  };
};