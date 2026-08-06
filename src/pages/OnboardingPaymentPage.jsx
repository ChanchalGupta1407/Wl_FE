import React, { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import toastService from '../utils/toastService';
import {
  useGetOnboardingPaymentDetailsViaTokenQuery,
  useCreateOnboardingOrderViaTokenMutation,
  useVerifyOnboardingPaymentViaTokenMutation,
} from '../store/services/entityManagerApi';

const formatCurrency = (amount) => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0,
  }).format(amount);
};

const OnboardingPaymentPage = () => {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');
  const navigate = useNavigate();

  const { data: detailsRes, isLoading, error, refetch } = useGetOnboardingPaymentDetailsViaTokenQuery(token, {
    skip: !token,
  });

  const [createOrder, { isLoading: isCreatingOrder }] = useCreateOnboardingOrderViaTokenMutation();
  const [verifyPayment, { isLoading: isVerifying }] = useVerifyOnboardingPaymentViaTokenMutation();

  const [paymentProcessing, setPaymentProcessing] = useState(false);

  // Load Razorpay script
  useEffect(() => {
    if (!document.querySelector('script[src="https://checkout.razorpay.com/v1/checkout.js"]')) {
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.async = true;
      try {
        document.body.appendChild(script);
      } catch (e) {
        console.warn('Script injection blocked by privacy settings', e);
      }
    }
  }, []);

  const handlePayment = async () => {
    if (paymentProcessing || isCreatingOrder || isVerifying || !token) return;
    setPaymentProcessing(true);

    try {
      const response = await createOrder(token).unwrap();
      const { orderId, amount, currency = 'INR', entityName = detailsRes?.data?.name } = response.data;
      const entityDetails = detailsRes?.data;

      const options = {
        key: import.meta.env.VITE_RAZORPAY_KEY_ID,
        amount,
        currency,
        name: entityName || 'WorkLeisure',
        description: 'Entity Onboarding Fee',
        order_id: orderId,
        prefill: {
          name: entityDetails?.name || '',
          email: entityDetails?.email || '',
          contact: entityDetails?.contact || '',
        },
        handler: async (paymentResponse) => {
          try {
            await verifyPayment({
              token,
              orderId: paymentResponse.razorpay_order_id,
              paymentId: paymentResponse.razorpay_payment_id,
              signature: paymentResponse.razorpay_signature,
            }).unwrap();
            
            toastService.success('Payment successful!');
            refetch(); // Refetch to show completed state
          } catch (err) {
            toastService.error('Payment verification failed. Please contact support.');
          } finally {
            setPaymentProcessing(false);
          }
        },
        modal: {
          ondismiss: () => setPaymentProcessing(false),
        },
        theme: { color: '#14b8a6' },
      };

      const rzp = new window.Razorpay(options);
      rzp.on('payment.failed', (response) => {
        toastService.error(response.error.description || 'Payment Failed');
        setPaymentProcessing(false);
      });
      rzp.open();
    } catch (err) {
      toastService.error(err?.data?.message || 'Failed to initialize payment.');
      setPaymentProcessing(false);
    }
  };

  if (!token) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
        <div className="bg-white p-8 rounded-xl shadow-lg max-w-md w-full text-center">
          <div className="text-red-500 mb-4 text-5xl">⚠️</div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Invalid Link</h2>
          <p className="text-gray-600 mb-6">No payment token was provided in the URL.</p>
          <button className="mt-6 px-6 py-2 bg-teal-600 text-white rounded-lg font-medium hover:bg-teal-700 transition-colors" onClick={() => navigate('/')}>Return to Home</button>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
        <div className="animate-pulse flex flex-col items-center">
          <div className="w-12 h-12 border-4 border-teal-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="mt-4 text-gray-500 font-medium">Loading payment details...</p>
        </div>
      </div>
    );
  }

  if (error || !detailsRes?.data) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
        <div className="bg-white p-8 rounded-xl shadow-lg max-w-md w-full text-center">
          <div className="text-red-500 mb-4 text-5xl">❌</div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Access Denied</h2>
          <p className="text-gray-600 mb-6">{error?.data?.message || 'The payment link is invalid or has expired.'}</p>
          <button className="mt-6 px-6 py-2 bg-teal-600 text-white rounded-lg font-medium hover:bg-teal-700 transition-colors" onClick={() => navigate('/')}>Return to Home</button>
        </div>
      </div>
    );
  }

  const entityData = detailsRes.data;
  const isCompleted = entityData.status === 'completed' || entityData.status === 'waived';

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 p-4 font-sans">
      <div className="absolute top-6 left-6">
      </div>
      
      <div className="bg-white p-8 rounded-2xl shadow-xl max-w-md w-full border border-gray-100">
        <div className="flex justify-center mb-0 mt-[-4rem]">
          <img src="/latestLogo.webp" alt="WorkLeisure Logo" className="h-[200px] md:h-[260px] w-[340px] md:w-[420px] object-contain scale-110" />
        </div>
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-teal-50 text-teal-500 rounded-full flex items-center justify-center mx-auto mb-4 text-2xl">
            {isCompleted ? '🎉' : '💳'}
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Onboarding Fee</h1>
          <p className="text-gray-500 text-sm">
            Complete your payment to activate {entityData.name} on WorkLeisure
          </p>
        </div>

        <div className="bg-gray-50 rounded-xl p-5 mb-8 border border-gray-100">
          <div className="flex justify-between mb-3 pb-3 border-b border-gray-200">
            <span className="text-gray-500 text-sm">Venue Name</span>
            <span className="font-semibold text-gray-800 text-sm text-right max-w-[60%] truncate" title={entityData.name}>
              {entityData.name}
            </span>
          </div>
          <div className="flex justify-between mb-3 pb-3 border-b border-gray-200">
            <span className="text-gray-500 text-sm">Contact Email</span>
            <span className="font-medium text-gray-800 text-sm text-right truncate">
              {entityData.email || 'Not provided'}
            </span>
          </div>
          <div className="flex justify-between items-center mt-4">
            <span className="text-gray-600 font-medium">Total Amount</span>
            <span className="text-2xl font-bold text-teal-600">
              {formatCurrency(entityData.amount)}
            </span>
          </div>
        </div>

        {isCompleted ? (
          <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-xl flex items-start">
            <svg className="w-5 h-5 mr-2 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd"/>
            </svg>
            <div>
              <p className="font-semibold text-sm">Payment Successful</p>
              <p className="text-xs mt-1 text-green-600">This fee has already been paid or waived. Your venue is ready!</p>
            </div>
          </div>
        ) : (
          <button
            className="w-full h-12 text-base font-semibold shadow-md bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            onClick={handlePayment}
            disabled={paymentProcessing || isCreatingOrder}
          >
            {(paymentProcessing || isCreatingOrder) ? 'Processing...' : `Pay ${formatCurrency(entityData.amount)}`}
          </button>
        )}

        <p className="text-center text-xs text-gray-400 mt-6 flex items-center justify-center">
          <svg className="w-3.5 h-3.5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"/>
          </svg>
          Secured by Razorpay
        </p>
      </div>
    </div>
  );
};

export default OnboardingPaymentPage;
