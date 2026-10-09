import React, { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import toastService from '../utils/toastService';
import {
  useGetOnboardingPaymentDetailsViaTokenQuery,
  useCreateOnboardingOrderViaTokenMutation,
  useVerifyOnboardingPaymentViaTokenMutation,
  useGetSubscriptionPlansQuery,
} from '../store/services/entityManagerApi';
import { useDispatch } from 'react-redux';
import { updateUser } from '../store/slices/authSlice';
import { PlanCard, FreeTrialOfferDetails, isPricingOptionFreeTrial } from '../components/Subscription';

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
  const dispatch = useDispatch();

  const { data: detailsRes, isLoading, error, refetch } = useGetOnboardingPaymentDetailsViaTokenQuery(token, {
    skip: !token,
  });

  const [createOrder, { isLoading: isCreatingOrder }] = useCreateOnboardingOrderViaTokenMutation();
  const [verifyPayment, { isLoading: isVerifying }] = useVerifyOnboardingPaymentViaTokenMutation();

  const { data: plansData, isLoading: isPlansLoading } = useGetSubscriptionPlansQuery('entity');
  const dynamicPlans = plansData?.data || [];

  const [selectedPlan, setSelectedPlan] = useState(null);
  const [selectedDuration, setSelectedDuration] = useState(null);
  const [paymentProcessing, setPaymentProcessing] = useState(false);

  useEffect(() => {
    if (dynamicPlans.length > 0 && !selectedPlan) {
      const initialPlan = dynamicPlans[0];
      setSelectedPlan(initialPlan);
      if (initialPlan.pricingOptions?.length > 0) {
        setSelectedDuration(0);
      }
    }
  }, [dynamicPlans, selectedPlan]);

  const currentOption = selectedPlan?.pricingOptions?.[selectedDuration];
  const currentPrice = currentOption ? currentOption.price : (selectedPlan?.planPrice || 0);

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
    if (!selectedPlan) {
      toastService.error('Please select a plan');
      return;
    }
    if (selectedDuration === null || selectedDuration === undefined) {
      toastService.error('Please select a duration');
      return;
    }
    if (paymentProcessing || isCreatingOrder || isVerifying || !token) return;
    setPaymentProcessing(true);

    try {
      const orderPayload = {
        token,
        planId: selectedPlan._id,
      };
      if (currentOption) {
        orderPayload.selectedDuration = currentOption.duration;
        if (currentOption._id) {
          orderPayload.pricingOptionId = currentOption._id;
        }
      }
      const response = await createOrder(orderPayload).unwrap();
      const {
        orderId,
        amount,
        currency = 'INR',
        isFree,
        isRecurring,
        razorpaySubscriptionId,
      } = response.data;
      const entityName = detailsRes?.data?.name;
      const entityDetails = detailsRes?.data;

      if (isFree) {
        toastService.success('Free trial activated successfully!');
        dispatch(updateUser({ isNewUser: false }));
        refetch();
        setPaymentProcessing(false);
        navigate('/entity-manager/subscriptions');
        return;
      }

      const isSubscriptionCheckout = Boolean(isRecurring && razorpaySubscriptionId);

      const options = {
        key: import.meta.env.VITE_RAZORPAY_KEY_ID,
        amount: Math.round((amount || currentPrice) * 100),
        currency,
        name: entityName || 'WorkLeisure',
        description: isSubscriptionCheckout
          ? `Auto-renew subscription - ${selectedPlan.name}${currentOption ? ` (${currentOption.label})` : ''}`
          : `Onboarding Fee - ${selectedPlan.name}${currentOption ? ` (${currentOption.label})` : ''}`,
        ...(isSubscriptionCheckout
          ? { subscription_id: razorpaySubscriptionId }
          : { order_id: orderId }),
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
              razorpay_subscription_id: paymentResponse.razorpay_subscription_id,
              signature: paymentResponse.razorpay_signature,
            }).unwrap();
            
            toastService.success('Payment successful!');
            dispatch(updateUser({ isNewUser: false }));
            refetch();
            navigate('/entity-manager/subscriptions');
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

  if (isLoading || isPlansLoading) {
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
  const isUpgrading = searchParams.get('upgrade') === 'true';
  const isCompleted = (entityData.status === 'completed' || entityData.status === 'waived') && !isUpgrading;

  return (
    <div className="min-h-screen flex flex-col items-center py-10 bg-gray-50 p-4 font-sans relative">
      <button 
        onClick={() => navigate('/entity-manager')}
        className="absolute top-4 left-4 md:top-4 md:left-8 px-4 py-2 bg-[#0d9488]  border border-gray-200 shadow-sm rounded-lg text-[#FFFFFF] font-medium hover:bg-[#0d9488] flex items-center gap-2 transition-colors"
      >
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18"></path></svg>
        Back
      </button>
      <div className="bg-white p-6 md:p-8 rounded-2xl shadow-xl w-full max-w-6xl border border-gray-100 mt-8 md:mt-8">
        {/* <div className="flex justify-center mb-6">
          <img src="/latestLogo.webp" alt="WorkLeisure Logo" className="h-[120px] object-contain" />
        </div> */}
        
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-teal-50 text-teal-500 rounded-full flex items-center justify-center mx-auto mb-4 text-2xl">
            {isCompleted ? '🎉' : '💳'}
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Complete Onboarding</h1>
          <p className="text-gray-500 text-base">
            Select a plan to activate <span className="font-semibold text-[#0d9488] text-lg underline">{entityData.name}</span> on WorkLeisure.
          </p>
        </div>

        {isCompleted ? (
          <div className="flex flex-col items-center">
            <div className="w-full max-w-md bg-green-50 border border-green-200 text-green-700 px-6 py-4 rounded-xl flex items-start shadow-sm mb-6">
              <svg className="w-6 h-6 mr-3 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd"/>
              </svg>
              <div>
                <p className="font-bold text-lg">Payment Successful</p>
                <p className="text-sm mt-1 text-green-700">This entity's onboarding fee has already been paid. Your venue is ready!</p>
              </div>
            </div>
            <button 
              onClick={() => navigate('/entity-manager')}
              className="px-8 py-3 bg-teal-600 text-white rounded-xl font-bold hover:bg-teal-700 transition-colors shadow-md"
            >
              Go to Dashboard
            </button>
          </div>
        ) : (
          <div className="flex flex-wrap justify-center gap-8 mb-8">
            {dynamicPlans.map((plan) => (
              <div 
                key={plan._id} 
                onClick={() => {
                  if (selectedPlan?._id !== plan._id) {
                    setSelectedPlan(plan);
                    if (plan.pricingOptions?.length > 0) {
                      setSelectedDuration(0);
                    } else {
                      setSelectedDuration(null);
                    }
                  }
                }}
                className={`transition-all duration-300 ${selectedPlan?._id === plan._id ? 'ring-4 ring-offset-4 ring-opacity-60 scale-105 rounded-3xl' : 'opacity-90 hover:opacity-100 cursor-pointer'}`}
                style={{
                  '--tw-ring-color': plan.displayColor || '#14b8a6',
                }}
              >
                <PlanCard 
                  plan={plan}
                  isPreview={true}
                  isCurrentPlan={false}
                  showOptions={true}
                  selectedDuration={selectedPlan?._id === plan._id ? selectedDuration : null}
                  onDurationSelect={(duration) => {
                    setSelectedPlan(plan);
                    setSelectedDuration(duration);
                  }}
                />
              </div>
            ))}
          </div>
        )}


        {!isCompleted && (
          <div className="max-w-md mx-auto">
            {selectedPlan && (
              <div className="bg-gray-50 rounded-xl p-5 mb-6 border border-gray-200 shadow-sm">
                <div className="flex justify-between items-center mb-3">
                  <span className="text-gray-600 font-medium">Selected Plan</span>
                  <span className="font-bold text-gray-800">
                    {selectedPlan.name}
                    {currentOption && (
                      <span className="block text-sm text-gray-500 font-medium mt-0.5">
                        {currentOption.label}
                      </span>
                    )}
                  </span>
                </div>
                {selectedPlan.description?.trim() && !currentOption?.description?.trim() && (
                  <p className="text-sm text-gray-600 leading-relaxed mt-3 pt-3 border-t border-gray-200">
                    {selectedPlan.description.trim()}
                  </p>
                )}
                {currentOption?.description?.trim() && (
                  <p className="text-sm text-gray-600 leading-relaxed mt-3 pt-3 border-t border-gray-200">
                    {currentOption.description.trim()}
                  </p>
                )}
                <div className="flex justify-between items-center pt-3 border-t border-gray-200 mt-3">
                  <span className="text-gray-800 font-semibold text-lg">Total Payable</span>
                  <span className="text-2xl font-black text-teal-600">
                    {currentPrice === 0 ? 'FREE' : formatCurrency(currentPrice)}
                  </span>
                </div>
                {currentOption && isPricingOptionFreeTrial(currentOption) && (
                  <FreeTrialOfferDetails
                    pricingOption={currentOption}
                    plan={selectedPlan}
                    className="mt-4"
                    compact
                  />
                )}
                {(!currentOption && selectedPlan.period !== 'one_time' && selectedPlan.period) && (
                  <p className="text-xs text-gray-500 mt-3 text-center">
                    This is a {selectedPlan.period}ly plan.
                  </p>
                )}
                {selectedPlan.billingType === 'recurring' &&
                  currentPrice > 0 &&
                  !(currentOption && isPricingOptionFreeTrial(currentOption)) && (
                    <p className="text-xs text-teal-800 bg-teal-50 border border-teal-100 rounded-lg p-3 mt-3 leading-relaxed">
                      This is an <strong>auto-renew</strong> subscription. When you pay, Razorpay will
                      securely save your UPI/card mandate for automatic debits each billing cycle.
                    </p>
                  )}
              </div>
            )}

            <button
              className="w-full h-14 text-lg font-bold shadow-md bg-teal-600 text-white rounded-xl hover:bg-teal-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              onClick={handlePayment}
              disabled={paymentProcessing || isCreatingOrder}
            >
              {(paymentProcessing || isCreatingOrder) ? 'Processing...' : (currentPrice === 0 ? 'Activate Plan' : `Pay ${formatCurrency(currentPrice)}`)}
            </button>
            
            <p className="text-center text-xs text-gray-400 mt-4 flex items-center justify-center">
              <svg className="w-4 h-4 mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"/>
              </svg>
              Secured by Razorpay
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default OnboardingPaymentPage;
