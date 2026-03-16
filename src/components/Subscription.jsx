import React, { useState, useEffect } from 'react';

import { useSelector } from 'react-redux';
import Icon from './Icon/Icon';
import { useLocation, useNavigate } from 'react-router-dom';
import toastService from '../utils/toastService';

import {
  useGetSubscriptionPlansQuery,
  useCreateSubscriptionMutation,
  useChangeSubscriptionMutation,
} from '@services/entityManagerApi';
import {
  useVerifySubscriptionPaymentMutation,
  useGetPastPaymentsQuery,
  useGetSubscriptionStatusQuery,
  useCancelSubscriptionMutation,
} from '../store/services/subscriptionApi';
import { useGetCurrentUserDetailsQuery } from '@/store/services/userApi';
import Loading from './Loading';
import Button from './common/Button';

export const PlanCard = ({
  plan,
  hoveredPlan,
  setHoveredPlan = () => {},
  showAllFeatures,
  setShowAllFeatures,
  isProfessional = false,
  isBasicPayAsYouGo = () => false,
  setSelectedPlan = () => {},
  setShowUpgradeModal = () => {},
  navigate = () => {},
  isPreview = false, // Add isPreview prop
  isCurrentPlan = false,
}) => {
  // If we are in preview mode, we might want to handle state locally if not provided
  const [localShowAllFeatures, setLocalShowAllFeatures] = useState(false);

  // Determine if we should show all features.
  // If showAllFeatures/setShowAllFeatures props are provided, use them (controlled).
  // Otherwise use local state (uncontrolled/preview).
  const isFeaturesExpanded = showAllFeatures ? showAllFeatures[plan.planId] : localShowAllFeatures;

  const toggleFeatures = () => {
    if (setShowAllFeatures) {
      setShowAllFeatures((prev) => ({
        ...prev,
        [plan.planId]: !prev[plan.planId],
      }));
    } else {
      setLocalShowAllFeatures(!localShowAllFeatures);
    }
  };

  return (
    <div
      key={plan.planId}
      className={`relative group cursor-pointer transition-all duration-500 transform ${!isPreview && 'hover:scale-105'} ${
        hoveredPlan === plan.planId ? 'z-10' : ''
      }`}
      onMouseEnter={() => setHoveredPlan(plan.planId)}
      onMouseLeave={() => setHoveredPlan(null)}
      style={{
        minWidth: isPreview ? '300px' : 'auto',
        maxWidth: isPreview ? '350px' : 'auto',
        margin: isPreview ? '0 auto' : '0',
      }}
    >
      {/* Glowing background effect */}
      <div
        style={{ backgroundColor: plan.displayColor }}
        className={`absolute inset-0 rounded-3xl opacity-0 ${!isPreview && 'group-hover:opacity-20'} transition-opacity duration-500 blur-xl`}
      ></div>

      <div
        className={`relative rounded-3xl p-8 shadow-2xl border-2 transition-all duration-500 overflow-hidden group`}
        style={{
          background: plan.displayColor
            ? `linear-gradient(135deg, ${plan.displayColor}20 0%, ${plan.displayColor}05 100%)`
            : `linear-gradient(135deg, #f1f5f9 0%, #f8fafc 100%)`,
          borderColor: plan.displayColor || '#e2e8f0',
          backdropFilter: 'blur(12px)',
        }}
      >
        {/* Decorative mesh gradient */}
        <div
          className="absolute top-0 right-0 w-32 h-32 opacity-20 blur-3xl rounded-full"
          style={{ backgroundColor: plan.displayColor || '#14b8a6' }}
        ></div>
        <div
          className="absolute bottom-0 left-0 w-32 h-32 opacity-10 blur-3xl rounded-full"
          style={{ backgroundColor: plan.displayColor || '#14b8a6' }}
        ></div>

        {/* Badge */}
        {plan.badge && (
          <div className="absolute -top-4 left-1/2 transform -translate-x-1/2 z-20">
            <div
              style={{ backgroundColor: plan.displayColor }}
              className={`white-text px-6 py-2 rounded-full text-sm font-bold shadow-lg`}
            >
              {plan.badge}
            </div>
          </div>
        )}

        {/* Popular indicator */}
        {plan.popular && (
          <div className="flex items-center gap-2 mb-6 relative z-10">
            <div className="flex-1 h-px bg-gradient-to-r from-transparent via-emerald-300 to-transparent"></div>
            <span className="text-teal-primary font-bold text-xs uppercase tracking-widest flex items-center gap-1.5 bg-emerald-50 px-3 py-1 rounded-full shadow-sm border border-emerald-100">
              <Icon name="Users" className="w-4 h-4" />
              Most Popular
            </span>
            <div className="flex-1 h-px bg-gradient-to-r from-transparent via-emerald-300 to-transparent"></div>
          </div>
        )}

        <div className="text-center mb-6 relative z-10">
          <h3 className="text-2xl font-bold mb-2 text-slate-800 tracking-tight">{plan.name}</h3>
          <p className="text-slate-600 font-medium text-sm leading-relaxed">
            {plan.description || plan.desc}
          </p>
        </div>

        {/* Pricing */}
        <div className="text-center mb-8 relative z-10">
          {plan.isCustomPricing ? (
            <div className="flex items-center justify-center gap-2 mb-2">
              <span className="text-2xl font-extrabold text-slate-800">Contact Us</span>
            </div>
          ) : (
            <>
              <div className="flex items-center justify-center gap-1 mb-1">
                <span className="text-sm font-bold text-slate-400 self-start mt-1">₹</span>
                <span className="text-4xl font-extrabold text-slate-900 tracking-tight">
                  {plan.planPrice}
                </span>
                <span className="text-slate-500 font-bold self-end mb-1">/{plan.period}</span>
              </div>
              {plan.originalPrice && (
                <div className="flex items-center justify-center gap-2">
                  <span className="text-sm text-slate-400 line-through font-medium">
                    {plan.originalPrice}
                  </span>
                </div>
              )}
            </>
          )}
        </div>

        {/* Key features */}
        <div className="space-y-4 mb-10 relative z-10">
          {((isFeaturesExpanded ? plan.features : plan.features?.slice(0, 3)) || []).map(
            (feature, idx) => (
              <div key={idx} className="flex items-start gap-3 justify-start px-2">
                <div
                  style={{ backgroundColor: plan.displayColor }}
                  className={`w-5 h-5 rounded-full flex-shrink-0 flex items-center justify-center shadow-sm mt-0.5`}
                >
                  <Icon name="CheckmarkWhite" className="w-8 h-8" />
                </div>
                <span className="text-slate-700 text-sm font-medium leading-tight">{feature}</span>
              </div>
            ),
          )}
          {plan.features?.length > 3 && (
            <Button
              onClick={toggleFeatures}
              className="text-xs font-bold text-teal-primary hover:text-teal-700 transition-colors w-full flex items-center justify-center gap-1 mt-2"
            >
              {isFeaturesExpanded ? 'Show less ↑' : `+${plan.features.length - 3} more features ↓`}
            </Button>
          )}
        </div>

        {/* CTA Button */}
        <Button
          onClick={() => {
            if (isPreview || isCurrentPlan) return;
            if (plan.isCustomPricing) {
              navigate('/contact-us', { state: { planId: plan._id, planName: plan.name } });
            } else {
              setSelectedPlan(plan);
              setShowUpgradeModal(true);
            }
          }}
        />
        {/* Decorative mesh gradient */}
        <div
          className="absolute top-0 right-0 w-32 h-32 opacity-20 blur-3xl rounded-full"
          style={{ backgroundColor: plan.displayColor || '#14b8a6' }}
        ></div>
        <div
          className="absolute bottom-0 left-0 w-32 h-32 opacity-10 blur-3xl rounded-full"
          style={{ backgroundColor: plan.displayColor || '#14b8a6' }}
        ></div>

        {/* Badge */}
        {plan.badge && (
          <div className="absolute -top-4 left-1/2 transform -translate-x-1/2 z-20">
            <div
              style={{ backgroundColor: plan.displayColor }}
              className={`white-text px-6 py-2 rounded-full text-sm font-bold shadow-lg`}
            >
              {plan.badge}
            </div>
          </div>
        )}

        {/* Popular indicator */}
        {plan.popular && (
          <div className="flex items-center gap-2 mb-6 relative z-10">
            <div className="flex-1 h-px bg-gradient-to-r from-transparent via-emerald-300 to-transparent"></div>
            <span className="text-teal-primary font-bold text-xs uppercase tracking-widest flex items-center gap-1.5 bg-emerald-50 px-3 py-1 rounded-full shadow-sm border border-emerald-100">
              <Icon name="Users" className="w-4 h-4" />
              Most Popular
            </span>
            <div className="flex-1 h-px bg-gradient-to-r from-transparent via-emerald-300 to-transparent"></div>
          </div>
        )}

        <div className="text-center mb-6 relative z-10">
          <h3 className="text-2xl font-bold mb-2 text-slate-800 tracking-tight">{plan.name}</h3>
          <p className="text-slate-600 font-medium text-sm leading-relaxed">
            {plan.description || plan.desc}
          </p>
        </div>

        {/* Pricing */}
        <div className="text-center mb-8 relative z-10">
          {plan.isCustomPricing ? (
            <div className="flex items-center justify-center gap-2 mb-2">
              <span className="text-2xl font-extrabold text-slate-800">Contact Us</span>
            </div>
          ) : (
            <>
              <div className="flex items-center justify-center gap-1 mb-1">
                <span className="text-sm font-bold text-slate-400 self-start mt-1">₹</span>
                <span className="text-4xl font-extrabold text-slate-900 tracking-tight">
                  {plan.planPrice}
                </span>
                {plan.billingType !== 'one_time' && (
                  <span className="text-slate-500 font-bold self-end mb-1">/{plan.period}</span>
                )}
              </div>
              {plan.originalPrice && (
                <div className="flex items-center justify-center gap-2">
                  <span className="text-sm text-slate-400 line-through font-medium">
                    {plan.originalPrice}
                  </span>
                </div>
              )}
            </>
          )}
        </div>

        {/* Key features */}
        <div className="space-y-4 mb-10 relative z-10">
          {((isFeaturesExpanded ? plan.features : plan.features?.slice(0, 3)) || []).map(
            (feature, idx) => (
              <div key={idx} className="flex items-start gap-3 justify-start px-2">
                <div
                  style={{ backgroundColor: plan.displayColor }}
                  className={`w-5 h-5 rounded-full flex-shrink-0 flex items-center justify-center shadow-sm mt-0.5`}
                >
                  <Icon name="CheckmarkWhite" className="w-3 h-3" />
                </div>
                <span className="text-slate-700 text-sm font-medium leading-tight">{feature}</span>
              </div>
            ),
          )}
          {plan.features?.length > 3 && (
            <Button
              onClick={toggleFeatures}
              className="text-xs font-bold text-teal-primary hover:text-teal-700 transition-colors w-full flex items-center justify-center gap-1 mt-2"
            >
              {isFeaturesExpanded ? 'Show less ↑' : `+${plan.features.length - 3} more features ↓`}
            </Button>
          )}
        </div>

        {/* CTA Button */}
        <Button
          onClick={() => {
            if (isPreview || isCurrentPlan) return;
            if (plan.isCustomPricing) {
              navigate('/contact-us', { state: { planId: plan._id, planName: plan.name } });
            } else {
              setSelectedPlan(plan);
              setShowUpgradeModal(true);
            }
          }}
          disabled={isPreview || isCurrentPlan}
          className={`w-full py-3.5 rounded-2xl font-bold text-base uppercase tracking-wider transition-all duration-300 transform ${!isPreview && !isCurrentPlan && 'hover:scale-[1.02] active:scale-95'} focus:outline-none focus:ring-4 ${
            isCurrentPlan
              ? 'bg-slate-200 text-slate-400 cursor-not-allowed shadow-none border-transparent'
              : plan.recommended
                ? `white-text shadow-xl ${!isPreview && 'hover:shadow-2xl hover:brightness-110'} focus:ring-teal-200`
                : `border-2 border-teal-600 text-teal-primary ${!isPreview && 'hover:border-teal-700'} bg-emerald-50/50 ${!isPreview && 'hover:bg-emerald-100'} focus:ring-teal-100`
          }`}
          style={plan.recommended && !isCurrentPlan ? { backgroundColor: plan.displayColor } : {}}
        >
          {isCurrentPlan
            ? 'Current Plan'
            : plan.isCustomPricing
              ? 'Contact Us'
              : plan.recommended
                ? 'Get Started Now'
                : 'Choose Plan'}
        </Button>
      </div>
    </div>
  );
};

export default function Subscription({ userType }) {
  const { isAuthenticated, token, user: authUser } = useSelector((state) => state.auth);

  // Fetch fresh user details for consistent pre-fill
  const { data: userDetailsData } = useGetCurrentUserDetailsQuery(undefined, {
    skip: !isAuthenticated,
  });
  const currentUser = userDetailsData?.data?.user || authUser;

  const {
    data: plansData,
    isLoading: isLoadingPlans,
    isError: isErrorPlans,
  } = useGetSubscriptionPlansQuery(userType);

  const {
    data: statusData,
    isLoading: isLoadingStatus,
    isError: isErrorStatus,
  } = useGetSubscriptionStatusQuery(undefined, { skip: !isAuthenticated });
  const [createSubscription, { isLoading: isCreatingSubscription }] =
    useCreateSubscriptionMutation();
  const [changeSubscription, { isLoading: isChangingSubscription }] =
    useChangeSubscriptionMutation();
  const [verifySubscriptionPayment] = useVerifySubscriptionPaymentMutation();
  const { data: pastPaymentsData, isLoading: isLoadingPastPayments } = useGetPastPaymentsQuery(
    undefined, // Assuming no arguments are needed for get past payments
    { skip: !isAuthenticated },
  );
  const [cancelSubscription, { isLoading: isCancellingSubscription }] =
    useCancelSubscriptionMutation();

  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [hoveredPlan, setHoveredPlan] = useState(null);
  const [currentStep, setCurrentStep] = useState(1);
  const [showAllFeatures, setShowAllFeatures] = useState({});
  const [showAllReviewFeatures, setShowAllReviewFeatures] = useState(false);

  const plans = plansData?.data || [];
  const currentSubscription = statusData?.data;

  const location = useLocation();
  const pathname = location.pathname;

  const navigate = useNavigate();

  const showMinimal =
    pathname === '/working-professional' || pathname === '/entity' || pathname === '/organisation';

  const groupedPlans = React.useMemo(() => {
    if (!plans || plans.length === 0) return {};
    return plans.reduce((acc, plan) => {
      if (!acc[plan.userType]) {
        acc[plan.userType] = [];
      }
      acc[plan.userType].push(plan);
      return acc;
    }, {});
  }, [plans]);

  const handleUpgradeClick = async () => {
    if (!selectedPlan) return;

    try {
      let response;
      if (currentSubscription && selectedPlan._id !== currentSubscription.plan._id) {
        // Changing an existing subscription
        response = await changeSubscription({
          subscriptionId: currentSubscription._id,
          newPlanId: selectedPlan._id,
        }).unwrap();
      } else {
        // Creating a new subscription
        response = await createSubscription({ planId: selectedPlan._id }).unwrap();
      }

      // If a Razorpay subscription is provided, initiate Razorpay checkout
      if (response.data.razorpaySubscription || response.data.razorpayOrder) {
        const { razorpaySubscription, razorpayOrder, plan, subscription } = response.data;
        const isOneTime = !!razorpayOrder;

        const options = {
          key: import.meta.env.VITE_RAZORPAY_KEY_ID, // Your Razorpay Key ID
          amount: plan.planPrice * 100, // Amount in paise (use plan price for first payment)
          currency: 'INR',
          name: plan.name, // Plan name
          description: plan.description, // Plan description
          // For recurring subscriptions
          ...(isOneTime ? {} : { subscription_id: razorpaySubscription.id }),
          // For one-time orders
          ...(isOneTime ? { order_id: razorpayOrder.id } : {}),

          handler: async (razorpayResponse) => {
            // This function is called upon successful payment
            try {
              const verificationPayload = {
                razorpay_payment_id: razorpayResponse.razorpay_payment_id,
                razorpay_signature: razorpayResponse.razorpay_signature,
                subscriptionId: response.data.subscription._id, // Our internal subscription ID
              };

              if (isOneTime) {
                verificationPayload.razorpay_order_id = razorpayResponse.razorpay_order_id;
              } else {
                verificationPayload.razorpay_subscription_id =
                  razorpayResponse.razorpay_subscription_id;
              }

              const verificationResponse =
                await verifySubscriptionPayment(verificationPayload).unwrap();

              // Prefer structured status if available, fallback to message matching
              const paymentStatus =
                verificationResponse.status ||
                (verificationResponse.message &&
                verificationResponse.message.includes('Payment authorized, awaiting capture')
                  ? 'AUTHORIZED_AWAITING_CAPTURE'
                  : 'CAPTURED');

              if (paymentStatus === 'AUTHORIZED_AWAITING_CAPTURE') {
                toastService.info(
                  'Payment authorized, awaiting capture. Your subscription will be activated shortly.',
                );
              } else if (paymentStatus === 'CAPTURED') {
                toastService.success('Payment Successful! Your subscription is now active.');
              } else {
                // Fallback for unknown statuses or errors
                toastService.error('Payment verification status unknown. Please contact support.');
                console.error('Unknown payment verification status:', verificationResponse);
              }
              resetModal();
              // Optionally refetch subscription status
            } catch (err) {
              console.error('Error verifying payment:', err);
              toastService.error('Payment verification failed. Please contact support.');
            }
          },
          prefill: {
            name: currentUser?.name, // User's name
            email: currentUser?.email, // User's email
            contact: currentUser?.contact_no, // User's phone number
          },
          notes: {
            subscriptionId: subscription._id, // Pass our internal subscription ID
            planId: plan._id, // Pass our internal plan ID
          },
          theme: {
            color: selectedPlan.displayColor || '#3399CC',
          },
        };

        if (!window || !window.Razorpay) {
          console.error('Razorpay SDK not loaded. Cannot create Razorpay instance.');
          toastService.error('Payment gateway not available. Please try again later.');
          return; // Return early to prevent crash
        }

        const rzp = new window.Razorpay(options);
        rzp.open();
      } else {
        // If no order, it means the change was immediate (e.g., free plan, or prorated without immediate payment)

        resetModal();
      }
    } catch (err) {
      console.error('Failed to process subscription:', err);
      // Optionally, show an error message to the user
    }
  };

  const handleCancelSubscription = async () => {
    if (!currentSubscription) return;
    try {
      await cancelSubscription(currentSubscription._id).unwrap();
      toastService.success('Subscription cancelled successfully.');
      setShowCancelModal(false);
    } catch (error) {
      toastService.error('Failed to cancel subscription. Please try again.');
    }
  };

  const resetModal = () => {
    setShowUpgradeModal(false);
    setSelectedPlan(null);
    setShowAllReviewFeatures(false);
  };

  // Get current plan details
  const getCurrentPlan = () => {
    return (
      plans.find((plan) => plan.planId === currentSubscription?.planId) ||
      plans[1] || { color: 'from-gray-400 to-gray-500', features: [] }
    );
  };

  // Check if expiry is near (within 7 days)
  const isExpiryNear = () => {
    if (currentSubscription?.cancelled) return false;
    const expiryDate = new Date(currentSubscription?.expiryDate);
    const today = new Date();
    const diffTime = expiryDate - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays <= 7;
  };

  // helpers
  const isProfessional = userType === 'individual';
  const isBasicPayAsYouGo = (plan) => {
    const n = (plan?.name || '').toLowerCase();
    return n.includes('basic') && (n.includes('pay as you go') || n.includes('pay-as-you-go'));
  };

  // Get days until expiry
  const getDaysUntilExpiry = () => {
    if (!currentSubscription?.endDate) return 0;
    const expiryDate = new Date(currentSubscription?.endDate);
    const today = new Date();
    const diffTime = expiryDate - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  useEffect(() => {
    if (isProfessional && plans?.length) {
      const def = plans.find((p) => p.userType === 'individual' && isBasicPayAsYouGo(p));
      if (def) setSelectedPlan(def);
    }
  }, [isProfessional, plans]);

  useEffect(() => {
    let appendedScript;

    if (!document.querySelector('script[src="https://checkout.razorpay.com/v1/checkout.js"]')) {
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.async = true;
      script.onload = () => console.log('Razorpay SDK loaded successfully.');
      script.onerror = (error) => console.error('Error loading Razorpay SDK:', error);
      document.body.appendChild(script);
      appendedScript = script;
    }

    return () => {
      if (appendedScript?.parentNode) {
        appendedScript.parentNode.removeChild(appendedScript);
      }
    };
  }, []);

  if (showMinimal) {
    return null;
  }

  if (isLoadingPlans || (isAuthenticated && isLoadingStatus)) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <Loading />
      </div>
    );
  }

  if (isErrorPlans) {
    return <div>Error loading subscription data. Please try again later.</div>;
  }

  return (
    <div className="min-h-screen overflow-y-hidden bg-gradient-to-br from-slate-50 to-blue-50 p-4 md:p-8">
      {/* Hero Section */}
      <div className="text-center mb-6">
        <div className="inline-flex items-center gap-2 bg-teal-50-to-emerbeld px-4 py-1 rounded-full text-sm font-medium text-gray mb-4 mt-12 md:mt-4">
          <Icon name="StarFilled" className="w-8 h-8 text-warning" />
          Your trust is our first milestone
        </div>
        <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold gradient-primary bg-clip-text text-transparent mb-4">
          {currentSubscription?.cancelled ? 'Subscription Cancelled' : 'Choose Your Perfect Plan'}
        </h2>
        <p className="text-lg lg:text-xl text-gray max-w-2xl mx-auto">
          {currentSubscription?.cancelled
            ? `Your plan will remain active until ${new Date(
                currentSubscription?.endDate,
              ).toLocaleDateString()}. You can renew or upgrade after this date.`
            : 'Scale your business with our powerful tools and dedicated support'}
        </p>
      </div>
      <div className="text-center text-gray text-base">
        <div className="flex justify-center items-center gap-8 flex-wrap ">
          {/* <div className="flex items-center gap-2">
            <Icon name="Garantee" className="w-10 h-10" />
            <span>30-day money back guarantee</span>
          </div> */}
          <div className="flex items-center gap-2">
            <Icon name="Lock" className="w-10 h-10" />
            <span>SSL secured payments</span>
          </div>
          <div className="flex items-center gap-2 text-left md:text-center">
            <div className="shrink-0">
              <Icon name="UsersThemeColour" className="w-10 h-10" />
            </div>
            <span>Join us at the beginning of something exciting</span>
          </div>
        </div>
      </div>
      {/* Current Subscription Card */}
      {currentSubscription && currentSubscription?.status === 'active' && (
        <div className="max-w-5xl mx-auto mb-16">
          <div className="flex items-center justify-between mb-6 px-4">
            <h2 className="text-2xl font-bold text-gray-800">Your Current Subscription</h2>
            {!currentSubscription?.cancelled && (
              <div
                style={{ backgroundColor: currentSubscription?.plan.displayColor || '#10b981' }}
                className="white-text px-4 py-1.5 rounded-full text-sm font-bold shadow-md flex items-center gap-2"
              >
                <div className="w-2 h-2 white-bg rounded-full animate-pulse"></div>
                ACTIVE PLAN
              </div>
            )}
          </div>

          <div className="bg-slate-50/90 backdrop-blur-xl rounded-[2.5rem] p-6 md:p-12 shadow-2xl border border-slate-200/60 relative overflow-hidden">
            {/* Pronounced mesh background decoration */}
            <div
              className="absolute top-0 right-0 w-[400px] h-[400px] opacity-20 rounded-full blur-[100px] transform translate-x-1/4 -translate-y-1/4 pointer-events-none animate-pulse"
              style={{ backgroundColor: currentSubscription?.plan.displayColor || '#10b981' }}
            ></div>
            <div
              className="absolute bottom-0 left-0 w-[300px] h-[300px] opacity-10 rounded-full blur-[80px] transform -translate-x-1/4 translate-y-1/4 pointer-events-none"
              style={{ backgroundColor: currentSubscription?.plan.displayColor || '#10b981' }}
            ></div>

            <div className="grid md:grid-cols-12 gap-12 relative z-10">
              {/* Left Column: Plan Details & Features */}
              <div className="md:col-span-7 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-3 mb-4">
                    <span className="px-3 py-1 rounded-full bg-emerald-100/80 text-emerald-700 text-[11px] font-extrabold uppercase tracking-wider border border-emerald-200/50">
                      Current Tier
                    </span>
                  </div>
                  <h3 className="text-3xl md:text-4xl font-extrabold text-slate-900 mb-4 tracking-tight">
                    {currentSubscription?.plan.name}
                  </h3>
                  <p className="text-slate-600 text-lg mb-10 leading-relaxed max-w-lg font-medium">
                    {currentSubscription?.plan.description}
                  </p>

                  {/* Pricing with more personality */}
                  <div className="flex items-center justify-between mb-10">
                    <div className="flex items-baseline gap-2">
                      <span className="text-sm font-bold text-slate-400 self-start mt-2">INR</span>
                      <span className="text-5xl font-extrabold text-slate-900 tracking-tight">
                        {currentSubscription?.plan.planPrice}
                      </span>
                      {currentSubscription?.plan.billingType !== 'one_time' && (
                        <span className="text-xl font-bold text-slate-400">
                          /{currentSubscription?.plan.period}
                        </span>
                      )}
                    </div>

                    {/* Quota Progress Display */}
                    {currentSubscription?.totalHours !== null && (
                      <div className="flex flex-col items-end gap-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-sm font-bold text-slate-500">QUOTA</span>
                          <span
                            className={`text-lg font-black ${currentSubscription.remainingHours === 0 ? 'text-red-500' : 'text-emerald-600'}`}
                          >
                            {currentSubscription.remainingHours} / {currentSubscription.totalHours}{' '}
                            hrs
                          </span>
                        </div>
                        <div className="w-32 h-2 bg-slate-200 rounded-full overflow-hidden">
                          <div
                            className={`h-full transition-all duration-1000 ${currentSubscription.remainingHours === 0 ? 'bg-red-500' : 'bg-emerald-500'}`}
                            style={{
                              width: `${Math.min(100, (currentSubscription.remainingHours / currentSubscription.totalHours) * 100)}%`,
                            }}
                          ></div>
                        </div>
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">
                          Hours Remaining
                        </span>

                        {/* Rebuy Button for low quota day pass */}
                        {currentSubscription.plan.period === 'day' &&
                          currentSubscription.remainingHours < 2 && (
                            <Button
                              onClick={() => {
                                setSelectedPlan(currentSubscription.plan);
                                setShowUpgradeModal(true);
                              }}
                              className="mt-4 px-4 py-2 bg-slate-900 text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-800 transition-all shadow-lg hover:shadow-slate-200"
                            >
                              Rebuy Day Pass
                            </Button>
                          )}
                      </div>
                    )}
                  </div>
                </div>

                {/* Current Features with deeper styling */}
                <div className="pt-10 border-t border-slate-200/70 mt-auto">
                  <h4 className="font-bold text-slate-800 mb-6 text-lg tracking-tight flex items-center gap-2">
                    <div className="p-1.5 bg-yellow-100 rounded-lg">
                      <Icon name="StarFilled" className="w-5 h-5 text-yellow-500" />
                    </div>
                    Premium Benefits
                  </h4>
                  <div className="grid gap-5">
                    {(showAllFeatures[currentSubscription?.plan.planId]
                      ? currentSubscription?.plan.features
                      : currentSubscription?.plan.features.slice(0, 3)
                    ).map((feature, idx) => (
                      <div key={idx} className="flex items-start gap-4 group">
                        <div
                          style={{
                            backgroundColor: currentSubscription?.plan.displayColor || '#10b981',
                          }}
                          className="w-7 h-7 rounded-lg flex-shrink-0 flex items-center justify-center mt-0.5 shadow-lg shadow-emerald-200/50 group-hover:rotate-12 transition-all duration-300"
                        >
                          <Icon name="CheckmarkWhite" className="w-4 h-4" />
                        </div>
                        <span className="text-slate-700 font-semibold leading-snug text-lg">
                          {feature}
                        </span>
                      </div>
                    ))}
                    {currentSubscription?.plan.features.length > 3 && (
                      <button
                        onClick={() =>
                          setShowAllFeatures((prev) => ({
                            ...prev,
                            [currentSubscription?.plan.planId]:
                              !prev[currentSubscription?.plan.planId],
                          }))
                        }
                        className="text-sm font-bold text-teal-primary hover:text-teal-700 mt-2 flex items-center gap-2 transition-all w-max px-4 py-2 bg-teal-50 rounded-xl border border-teal-100 hover:-translate-y-0.5 active:translate-y-0"
                      >
                        {showAllFeatures[currentSubscription?.plan.planId]
                          ? 'Collapse Benefits ↑'
                          : `Reveal all ${currentSubscription?.plan.features.length} benefits ↓`}
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Right Column: High contrast Sub-panel */}
              <div className="md:col-span-5 flex flex-col justify-between space-y-10 bg-slate-900/5 backdrop-blur-md rounded-[2rem] p-6 md:p-10 border border-white/40 shadow-[inset_0_1px_1px_rgba(255,255,255,0.6)]">
                <div className="space-y-8">
                  {/* Expiry Info Card - High Visual Impact */}
                  <div
                    className={`p-5 rounded-2xl shadow-xl border-2 ${
                      isExpiryNear()
                        ? 'bg-amber-50 border-amber-300 shadow-amber-100/50'
                        : 'bg-emerald-50 border-emerald-300 shadow-emerald-100/50'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-4">
                      <span
                        className={`px-2.5 py-1 rounded-md text-xs font-extrabold tracking-wider uppercase ${isExpiryNear() ? 'bg-amber-500 text-white' : 'bg-emerald-500 text-white'}`}
                      >
                        Status
                      </span>
                      <div className="flex h-3 w-3 relative">
                        <span
                          className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${isExpiryNear() ? 'bg-amber-400' : 'bg-emerald-400'}`}
                        ></span>
                        <span
                          className={`relative inline-flex rounded-full h-3 w-3 ${isExpiryNear() ? 'bg-amber-500' : 'bg-emerald-500'}`}
                        ></span>
                      </div>
                    </div>
                    <h5 className="font-bold text-slate-800 text-base mb-1 leading-none uppercase">
                      {currentSubscription?.cancelled
                        ? 'Cancelled'
                        : isExpiryNear()
                          ? 'Renewal Pending'
                          : 'Active Sub'}
                    </h5>
                    <p
                      className={`text-sm font-bold ${isExpiryNear() ? 'text-amber-700' : 'text-emerald-700'}`}
                    >
                      {currentSubscription?.cancelled
                        ? `Till ${new Date(currentSubscription?.endDate).toLocaleDateString()}`
                        : isExpiryNear()
                          ? `${getDaysUntilExpiry()} days remaining`
                          : `${currentSubscription?.plan.billingType === 'one_time' ? 'Expires on' : 'Renews on'} ${new Date(currentSubscription?.endDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}`}
                    </p>
                  </div>

                  {/* Premium Actions */}
                  <div className="space-y-4">
                    {!currentSubscription?.cancelled &&
                      currentSubscription?.plan?.period !== 'day' && (
                        <Button
                          onClick={() => {
                            setSelectedPlan(currentSubscription?.plan);
                            setShowAllReviewFeatures(false);
                            setShowUpgradeModal(true);
                          }}
                          className={`w-full py-4 rounded-2xl font-bold text-lg transition-all duration-300 shadow-xl hover:shadow-2xl hover:-translate-y-1 active:translate-y-0 ${
                            isExpiryNear()
                              ? 'bg-gradient-to-br from-amber-400 to-orange-500 white-text border-b-4 border-orange-700'
                              : 'bg-gradient-to-br from-teal-400 to-teal-600 white-text border-b-4 border-teal-800'
                          }`}
                        >
                          {isExpiryNear() ? 'RENEW MEMBERSHIP' : 'MANAGE PLAN'}
                        </Button>
                      )}

                    {currentSubscription &&
                      currentSubscription.status === 'active' &&
                      !currentSubscription.cancelled &&
                      !currentSubscription.plan.isCustomPricing &&
                      currentSubscription.plan.period !== 'day' && (
                        <Button
                          onClick={() => setShowCancelModal(true)}
                          className="w-full py-4 bg-transparent border-2 border-slate-300 text-slate-500 rounded-2xl hover:border-red-400 hover:text-red-500 hover:bg-red-50/50 transition-all duration-300 font-bold text-xs tracking-wider uppercase shadow-sm"
                          disabled={isCancellingSubscription}
                        >
                          {isCancellingSubscription ? 'Processing...' : 'End Subscription'}
                        </Button>
                      )}
                  </div>
                </div>

                {/* Past Payments - Dark/Tinted sub-section */}
                <div className="pt-8 border-t border-slate-200/50">
                  <div className="flex items-center justify-between mb-5">
                    <h4 className="font-bold text-slate-800 uppercase text-[11px]">
                      Billing History
                    </h4>
                    <div className="p-1 bg-slate-200/50 rounded-md">
                      <Icon name="Document" className="w-4 h-4 text-slate-500" />
                    </div>
                  </div>

                  {isLoadingPastPayments ? (
                    <div className="space-y-3">
                      <div className="h-10 bg-slate-200/50 rounded-xl animate-pulse"></div>
                      <div className="h-10 bg-slate-200/50 rounded-xl animate-pulse"></div>
                    </div>
                  ) : pastPaymentsData?.data?.length > 0 ? (
                    <div className="space-y-3 max-h-52 overflow-y-auto pr-2 custom-scrollbar">
                      {pastPaymentsData.data.map((payment, idx) => (
                        <div
                          key={idx}
                          className="flex justify-between items-center bg-white/60 p-4 rounded-2xl border border-white shadow-sm hover:shadow-md hover:scale-[1.02] transition-all duration-300"
                        >
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center font-bold text-xs text-slate-400">
                              {idx + 1}
                            </div>
                            <div className="flex flex-col">
                              <span className="text-base font-bold text-slate-800 leading-none mb-1">
                                ₹{payment.amount}
                              </span>
                              <span className="text-[10px] font-medium text-slate-500 uppercase">
                                {new Date(payment.createdAt).toLocaleDateString('en-IN', {
                                  day: '2-digit',
                                  month: 'short',
                                })}
                              </span>
                            </div>
                          </div>
                          <span
                            className={`px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider ${
                              payment.status === 'captured'
                                ? 'bg-emerald-100 text-emerald-700 border border-emerald-200'
                                : 'bg-red-100 text-red-700 border border-red-200'
                            }`}
                          >
                            {payment.status}
                          </span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-10 bg-slate-200/20 rounded-3xl border-2 border-dashed border-slate-300/50 shadow-inner">
                      <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                        No transaction records
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
      {/* Pricing Cards */}
      {userType ? (
        <div className="max-w-7xl mx-auto mt-4">
          <h2 className="text-2xl font-bold  mb-8 text-center">All Available Plans</h2>
          <div className="max-w-6xl mx-auto grid gap-8 md:grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 mb-12">
            {[...plans]
              .sort((a, b) => {
                const pa = Number(a.planPrice);
                const pb = Number(b.planPrice);

                const valA = Number.isFinite(pa) ? pa : Infinity;
                const valB = Number.isFinite(pb) ? pb : Infinity;

                if (valA < valB) return -1;
                if (valA > valB) return 1;
                return 0;
              })
              .map((plan, index) => (
                <PlanCard
                  key={plan.planId}
                  plan={plan}
                  hoveredPlan={hoveredPlan}
                  setHoveredPlan={setHoveredPlan}
                  showAllFeatures={showAllFeatures}
                  setShowAllFeatures={setShowAllFeatures}
                  isProfessional={isProfessional}
                  isBasicPayAsYouGo={isBasicPayAsYouGo}
                  setSelectedPlan={setSelectedPlan}
                  setShowUpgradeModal={setShowUpgradeModal}
                  navigate={navigate}
                  isCurrentPlan={
                    currentSubscription?.plan?._id === plan._id &&
                    !currentSubscription.cancelled &&
                    currentSubscription?.status === 'active'
                  }
                />
              ))}
          </div>
        </div>
      ) : (
        <div className="max-w-6xl mx-auto mb-12">
          {Object.keys(groupedPlans).map((type) => (
            <div key={type} className="mb-12">
              <h2 className="text-2xl font-bold  mb-8 text-center capitalize">{type} Plans</h2>
              <div className="grid gap-8 md:grid-cols-3">
                {[...(groupedPlans[type] || [])]
                  .sort((a, b) => {
                    const pa = Number(a.planPrice);
                    const pb = Number(b.planPrice);

                    const valA = Number.isFinite(pa) ? pa : Infinity;
                    const valB = Number.isFinite(pb) ? pb : Infinity;

                    if (valA < valB) return -1;
                    if (valA > valB) return 1;
                    return 0;
                  })
                  .map((plan) => (
                    <PlanCard
                      key={plan.planId}
                      plan={plan}
                      hoveredPlan={hoveredPlan}
                      setHoveredPlan={setHoveredPlan}
                      showAllFeatures={showAllFeatures}
                      setShowAllFeatures={setShowAllFeatures}
                      isProfessional={isProfessional}
                      isBasicPayAsYouGo={isBasicPayAsYouGo}
                      setSelectedPlan={setSelectedPlan}
                      setShowUpgradeModal={setShowUpgradeModal}
                      navigate={navigate}
                      isCurrentPlan={
                        currentSubscription?.plan?._id === plan._id &&
                        !currentSubscription.cancelled &&
                        currentSubscription?.status === 'active'
                      }
                    />
                  ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Upgrade Modal */}
      {showUpgradeModal && selectedPlan && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fadeIn">
          <div className="bg-slate-50 rounded-3xl max-w-md w-full max-h-[90vh] overflow-y-auto shadow-2xl animate-slideUp relative overflow-hidden">
            {/* Background decoration */}
            <div
              className="absolute top-0 left-0 w-full h-40 opacity-10"
              style={{ backgroundColor: selectedPlan.displayColor || '#14b8a6' }}
            ></div>

            {/* Step 1: Plan Confirmation */}
            {currentStep === 1 && (
              <div className="p-6 relative">
                {/* Header */}
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-2xl font-bold text-gray-800 tracking-tight">Review Plan</h3>
                  <button
                    onClick={resetModal}
                    className="p-2 bg-gray-100 hover:bg-gray-200 rounded-full transition-colors text-gray-600"
                  >
                    <Icon name="Close" className="w-6 h-6" />
                  </button>
                </div>

                {/* Plan Info Card */}
                <div
                  className="bg-white rounded-2xl shadow-lg border-2 border-transparent p-6 mb-6 text-center relative overflow-hidden group transition-all"
                  style={{ borderColor: `${selectedPlan.displayColor || '#14b8a6'}20` }}
                >
                  <div
                    className="absolute inset-0 opacity-5 transition-opacity group-hover:opacity-10"
                    style={{ backgroundColor: selectedPlan.displayColor || '#14b8a6' }}
                  ></div>

                  <div className="relative z-10">
                    <h2 className="text-xl font-semibold text-gray-500 uppercase tracking-wide mb-2">
                      {selectedPlan.name}
                    </h2>
                    <div className="flex items-baseline justify-center gap-1 mb-2">
                      <span className="text-4xl font-extrabold text-gray-900">
                        ₹{selectedPlan.planPrice}
                      </span>
                      <span className="text-gray-500 font-medium">
                        {selectedPlan.billingType === 'one_time'
                          ? ' / One Time'
                          : `/${selectedPlan.period}`}
                      </span>
                    </div>
                    {selectedPlan.savings && (
                      <span className="inline-block px-3 py-1 rounded-full text-xs font-bold bg-green-100 text-green-700 mb-2">
                        {selectedPlan.savings}
                      </span>
                    )}
                    {selectedPlan.isCustomPricing && (
                      <p className="text-sm text-blue-600 font-medium">
                        Contact for custom pricing
                      </p>
                    )}
                  </div>
                </div>

                {/* Proration Calculation (Compact) */}
                {currentSubscription &&
                  currentSubscription.status === 'active' &&
                  !currentSubscription.cancelled &&
                  selectedPlan._id !== currentSubscription.plan._id &&
                  currentSubscription.plan.planPrice > 0 && (
                    <div className="bg-blue-50 p-4 rounded-xl mb-6 border border-blue-100 text-sm">
                      {(() => {
                        const oldPlan = currentSubscription.plan;
                        const startDate = new Date(currentSubscription.startDate);
                        const endDate = new Date(currentSubscription.endDate);
                        const now = new Date();

                        const totalDays = Math.max(
                          1,
                          Math.ceil((endDate - startDate) / (1000 * 60 * 60 * 24)),
                        );
                        const remainingDays = Math.max(
                          0,
                          Math.ceil((endDate - now) / (1000 * 60 * 60 * 24)),
                        );
                        const proratedCredit = Math.round(
                          (oldPlan.planPrice / totalDays) * remainingDays,
                        );
                        const newPrice = selectedPlan.planPrice;
                        const effectivePrice = Math.max(0, newPrice - proratedCredit);

                        return (
                          <div className="space-y-1">
                            <div className="flex justify-between text-gray-600">
                              <span>Credit from current plan:</span>
                              <span className="font-medium">-₹{proratedCredit}</span>
                            </div>
                            <div className="flex justify-between text-blue-900 font-bold pt-2 border-t border-blue-200 mt-2">
                              <span>Total to pay today:</span>
                              <span className="text-lg">₹{effectivePrice}</span>
                            </div>
                          </div>
                        );
                      })()}
                    </div>
                  )}

                {/* Features (Compact) */}
                <div className="mb-8 space-y-3">
                  <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider">
                    Included Features
                  </p>

                  {(showAllReviewFeatures
                    ? selectedPlan.features
                    : selectedPlan.features.slice(0, 5)
                  ).map((feature, index) => (
                    <div key={index} className="flex items-start gap-3 text-sm text-gray-700">
                      <div className="mt-0.5 min-w-[20px] flex items-center justify-center">
                        <div className="w-6 h-6 rounded-full bg-teal-50 flex items-center justify-center">
                          <Icon name="Checkmark" className="w-8 h-8 text-teal-600" />
                        </div>
                      </div>
                      <span className="font-medium text-base">{feature}</span>
                    </div>
                  ))}

                  {selectedPlan.features.length > 5 && (
                    <button
                      type="button"
                      onClick={() => setShowAllReviewFeatures((prev) => !prev)}
                      className="text-xs font-bold text-teal-primary hover:text-teal-700 transition-colors w-full flex items-center justify-center gap-1 mt-2"
                    >
                      {showAllReviewFeatures
                        ? 'Show less ↑'
                        : `+${selectedPlan.features.length - 5} more features ↓`}
                    </button>
                  )}
                </div>

                {/* Action Button - NATIVE BUTTON for Style Support */}
                <button
                  onClick={handleUpgradeClick}
                  disabled={isCreatingSubscription || isChangingSubscription}
                  className={`w-full py-4 rounded-xl font-bold text-white shadow-lg shadow-teal-500/20 hover:shadow-teal-500/30 transition-all active:scale-[0.98] flex items-center justify-center gap-2 text-lg ${
                    isCreatingSubscription || isChangingSubscription
                      ? 'opacity-70 cursor-not-allowed'
                      : 'hover:-translate-y-0.5'
                  }`}
                  style={{ backgroundColor: selectedPlan.displayColor || '#14b8a6' }}
                >
                  {isCreatingSubscription || isChangingSubscription ? (
                    <>
                      <Icon name="Loading" className="w-6 h-6 animate-spin" /> Processing...
                    </>
                  ) : (
                    <>
                      Confirm & Pay ₹{selectedPlan.planPrice}{' '}
                      <Icon name="RightArrow" className="w-6 h-6" />
                    </>
                  )}
                </button>

                <div className="flex items-center justify-center gap-2 mt-4 text-xs text-gray-400">
                  <Icon name="Lock" className="w-10 h-10" />
                  <span>Secured by Razorpay. 100% Safe.</span>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
      {showCancelModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fadeIn">
          <div className="white-bg rounded-3xl max-w-lg w-full shadow-2xl animate-slideUp">
            <div className="p-8">
              <div className="text-center mb-6">
                <h2 className="text-2xl font-bold mb-2">Cancel Subscription</h2>
                <p className="text-gray">
                  Are you sure you want to cancel your subscription? You will still have access to
                  all the benefits until your current plan expires on{' '}
                  {new Date(currentSubscription?.endDate).toLocaleDateString()}.
                </p>
              </div>
              <div className="flex justify-center gap-4">
                <Button
                  onClick={() => setShowCancelModal(false)}
                  className="py-3 px-6 border-2 border-gray-300 text-gray-700 rounded-xl hover:bg-gray-100 transition-colors"
                >
                  Keep Plan
                </Button>
                <Button
                  onClick={handleCancelSubscription}
                  className="py-3 px-6 bg-red-500 text-white rounded-xl hover:bg-red-600 transition-colors"
                  disabled={isCancellingSubscription}
                >
                  {isCancellingSubscription ? 'Cancelling...' : 'Confirm Cancel'}
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
      {/* Custom animations */}
      <style>{`
@keyframes fadeIn {
from { opacity: 0; }
to { opacity: 1; }
}
@keyframes slideUp {
from { opacity: 0; transform: translateY(20px); }
to { opacity: 1; transform: translateY(0); }
}
.animate-fadeIn { animation: fadeIn 0.3s ease-out; }
.animate-slideUp { animation: slideUp 0.4s ease-out; }
`}</style>
    </div>
  );
}
