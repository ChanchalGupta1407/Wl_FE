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
        className={`relative rounded-3xl p-8 shadow-xl border-2 transition-all duration-500`}
        style={{
          backgroundColor: plan.displayColor ? `${plan.displayColor}20` : '#ffffff',
          borderColor: plan.displayColor || '#e5e7eb',
        }}
      >
        {/* Badge */}
        {plan.badge && (
          <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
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
          <div className="flex items-center gap-2 mb-4">
            <div className="flex-1 h-px bg-gradient-to-r from-transparent via-emerald-300 to-transparent"></div>
            <span className="text-teal-primary font-medium text-sm flex items-center gap-1">
              <Icon name="Users" className="w-4 h-4" />
              Most Popular
            </span>
            <div className="flex-1 h-px bg-gradient-to-r from-transparent via-emerald-300 to-transparent"></div>
          </div>
        )}

        {/* Plan name and description */}
        <div className="text-center mb-6">
          <h3 className="text-xl font-bold mb-2">{plan.name}</h3>
          <p className="text-gray">{plan.description || plan.desc}</p>
        </div>

        {/* Pricing */}
        <div className="text-center mb-8">
          {plan.isCustomPricing ? (
            <div className="flex items-center justify-center gap-2 mb-2">
              <span className="text-2xl font-bold">Contact Us for Pricing</span>
            </div>
          ) : (
            <>
              <div className="flex items-center justify-center gap-2 mb-2">
                <span className="text-2xl font-bold">₹{plan.planPrice}</span>
                <span className="text-gray">{plan.period === 'day' ? '/ One Time' : `/${plan.period}`}</span>
              </div>
              {plan.originalPrice && (
                <div className="flex items-center justify-center gap-2">
                  <span className="text-lg text-gray line-through">{plan.originalPrice}</span>
                </div>
              )}
            </>
          )}
        </div>

        {/* Key features */}
        <div className="space-y-3 mb-8">
          {((isFeaturesExpanded ? plan.features : plan.features?.slice(0, 3)) || []).map(
            (feature, idx) => (
              <div key={idx} className="flex items-center gap-3 justify-center">
                <div
                  style={{ backgroundColor: plan.displayColor }}
                  className={`w-7 h-7 rounded-full flex-shrink-0 flex items-center justify-center`}
                >
                  <Icon name="CheckmarkWhite" className="w-8 h-8" />
                </div>
                <span className="text-gray flex-grow">{feature}</span>
              </div>
            ),
          )}
          {plan.features?.length > 3 && (
            <Button
              onClick={toggleFeatures}
              className="text-sm text-teal-primary hover:underline w-full"
            >
              {isFeaturesExpanded ? 'Show less features' : 'Show all features'}
            </Button>
          )}
        </div>

        {/* CTA Button */}
        {/* In preview mode, disable the button or make it do nothing */}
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
          className={`w-full py-2 rounded-2xl font-semibold text-lg transition-all duration-300 transform ${!isPreview && !isCurrentPlan && 'hover:scale-105'} focus:outline-none focus:ring-4 ${
            isCurrentPlan
              ? 'bg-gray-200 text-gray-500 cursor-not-allowed shadow-none border-gray-200'
              : plan.recommended
                ? `white-text shadow-lg ${!isPreview && 'hover:shadow-xl'} focus:ring-[var(--color-gray)]`
                : `border-2 border-gray text-teal-primary ${!isPreview && 'hover:border-gray'} white-bg ${!isPreview && 'hover:bg-gray'} focus:ring-[var(--color-gray)]`
          }`}
          style={plan.recommended && !isCurrentPlan ? { backgroundColor: plan.displayColor } : {}}
        >
          {isCurrentPlan ? 'Current Plan' : plan.isCustomPricing
            ? 'Contact Us'
            : plan.recommended
              ? '🚀 Get Started Now'
              : 'Choose Plan'}
        </Button>
      </div>
    </div>
  );
};

export default function Subscription({ userType }) {

  const { isAuthenticated, token, user: authUser } = useSelector((state) => state.auth);
  
  // Fetch fresh user details for consistent pre-fill
  const { data: userDetailsData } = useGetCurrentUserDetailsQuery(undefined, { skip: !isAuthenticated });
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
          subscription_id: isOneTime ? undefined : razorpaySubscription.id,
          // For one-time orders
          order_id: isOneTime ? razorpayOrder.id : undefined,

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
        <div className="max-w-4xl mx-auto mb-12">
          <h2 className="text-2xl font-bold  mb-6 text-center">Your Current Subscription</h2>
          <div className="relative">
            {/* Current Plan Card */}
            <div
              className={`white-bg rounded-3xl p-8 shadow-xl border-2 ${
                isExpiryNear()
                  ? 'border-amber-200 shadow-amber-100'
                  : 'border-green-200 shadow-green-100'
              }`}
            >
              {/* Active Badge */}
              {!currentSubscription?.cancelled && (
                <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                  <div
                    style={{ backgroundColor: currentSubscription?.plan.displayColor || 'gray' }}
                    className={`white-text px-6 py-2 rounded-full text-sm font-bold shadow-lg flex items-center gap-2`}
                  >
                    <div className="w-2 h-2 white-bg rounded-full animate-pulse"></div>
                    ACTIVE PLAN
                  </div>
                </div>
              )}

              <div className="grid md:grid-cols-2 gap-8 mt-4">
                {/* Plan Details */}
                <div>
                  <h3 className="text-3xl font-bold  mb-2">{currentSubscription?.plan.name}</h3>
                  <p className="text-gray mb-4">{currentSubscription?.plan.description}</p>

                  {/* Pricing */}
                  <div className="flex items-center gap-2 mb-6">
                    <span className="text-4xl font-bold ">
                      ₹{currentSubscription?.plan.planPrice}/{currentSubscription?.plan.period}
                    </span>
                  </div>

                  {/* Expiry Info */}
                  <div
                    className={`p-4 rounded-xl ${
                      isExpiryNear()
                        ? 'bg-gradient-to-r from-amber-50 to-yellow-50 border border-amber-200'
                        : 'bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200'
                    }`}
                  >
                    <div className="flex items-center gap-2 mb-2">
                      <div
                        className={`w-3 h-3 rounded-full ${
                          isExpiryNear() ? 'bg-warning' : 'bg-success'
                        }`}
                      ></div>
                      <span className="font-medium ">
                        {currentSubscription?.cancelled
                          ? 'Cancelled'
                          : isExpiryNear()
                            ? 'Renewal Required'
                            : 'Active'}
                      </span>
                    </div>
                    <p className={`text-sm ${isExpiryNear() ? 'text-warning' : 'text-success'}`}>
                      {currentSubscription?.cancelled
                        ? `Benefits active until ${new Date(currentSubscription?.endDate).toLocaleDateString()}`
                        : isExpiryNear()
                          ? `Expires in ${getDaysUntilExpiry()} day${getDaysUntilExpiry() !== 1 ? 's' : ''}`
                          : `Valid until ${new Date(currentSubscription?.endDate).toLocaleString('en-IN', {
                              day: 'numeric',
                              month: 'short',
                              year: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit',
                            })}`}
                    </p>
                  </div>
                </div>

                {/* Actions */}
                <div>
                  <div className="space-y-4">
                    {/* Renewal and Usage Info */}
                    <div className="space-y-4">
                      {/* Only show Renew button if expiry is near and plan is renewable (not one-time) */}
                      {!currentSubscription?.cancelled &&
                        currentSubscription?.plan?.period !== 'day' && (
                          <Button
                            onClick={() => {
                              setSelectedPlan(currentSubscription?.plan);
                              setShowUpgradeModal(true);
                            }}
                            className={`w-full py-4 rounded-2xl font-semibold text-lg transition-all duration-300 transform hover:scale-105 ${
                              isExpiryNear()
                                ? 'bg-gradient-to-r from-amber-500 to-yellow-500 white-text shadow-lg hover:shadow-xl'
                                : 'bg-gradient-to-r from-green-500 to-emerald-600 white-text shadow-lg hover:shadow-xl'
                            }`}
                          >
                            {isExpiryNear() ? '🔄 Renew Now' : '🔄 Extend Plan'}
                          </Button>
                        )}

                      {/* Cancel Subscription Button - Hide for Day Passes / One Time Plans */}
                      {currentSubscription &&
                        currentSubscription.status === 'active' &&
                        !currentSubscription.cancelled &&
                        !currentSubscription.plan.isCustomPricing &&
                        currentSubscription.plan.period !== 'day' && (
                          <Button
                            onClick={() => setShowCancelModal(true)}
                            className="w-full py-3 border-2 border-red-200 text-red-500 rounded-xl hover:border-red-300 hover:bg-red-50 transition-all duration-300 font-medium"
                            disabled={isCancellingSubscription}
                          >
                            {isCancellingSubscription ? 'Cancelling...' : 'Cancel Subscription'}
                          </Button>
                        )}

                    </div>

                    {/* Current Features */}
                    <div className="mt-6">
                      <h4 className="font-semibold  mb-3">Your Active Features:</h4>
                      <div className="grid gap-2">
                        {(showAllFeatures[currentSubscription?.plan.planId]
                          ? currentSubscription?.plan.features
                          : currentSubscription?.plan.features.slice(0, 3)
                        ).map((feature, idx) => (
                          <div key={idx} className="flex items-center gap-2">
                            <div
                              style={{
                                backgroundColor: currentSubscription?.plan.displayColor || 'gray',
                              }}
                              className={`w-4 h-4 rounded-full flex-shrink-0 flex items-center justify-center`}
                            >
                              <Icon name="CheckmarkWhite" className="w-6 h-6" />
                            </div>
                            <span className="text-sm text-gray flex-grow">{feature}</span>
                          </div>
                        ))}
                        {currentSubscription?.plan.features.length > 3 && (
                          <Button
                            onClick={() =>
                              setShowAllFeatures((prev) => ({
                                ...prev,
                                [currentSubscription?.plan.planId]:
                                  !prev[currentSubscription?.plan.planId],
                              }))
                            }
                            className="text-xs text-blue-500 hover:underline ml-6"
                          >
                            {showAllFeatures[currentSubscription?.plan.planId]
                              ? 'Show less features'
                              : 'Show all features'}
                          </Button>
                        )}
                      </div>
                    </div>

                    {/* Past Payments */}
                    <div className="mt-6">
                      <h4 className="font-semibold  mb-3">Past Payments:</h4>
                      {isLoadingPastPayments ? (
                        <div>Loading payments...</div>
                      ) : pastPaymentsData?.data?.length > 0 ? (
                        <div className="space-y-2 max-h-40 overflow-y-auto pr-2">
                          {pastPaymentsData.data.map((payment, idx) => (
                            <div
                              key={idx}
                              className="flex justify-between items-center text-sm text-gray bg-gray-50 p-2 rounded-md"
                            >
                              <span>{new Date(payment.createdAt).toLocaleDateString()}</span>
                              <span className="font-medium">₹{payment.amount}</span>
                              <span
                                className={`px-2 py-0.5 rounded-full text-xs ${payment.status === 'captured' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}
                              >
                                {payment.status}
                              </span>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="text-sm text-gray">No past payments found.</p>
                      )}
                    </div>
                  </div>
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
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fadeIn">
          <div className="white-bg rounded-3xl max-w-md w-full max-h-[90vh] overflow-y-auto shadow-2xl animate-slideUp relative overflow-hidden">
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
                <div className="bg-white rounded-2xl shadow-lg border-2 border-transparent p-6 mb-6 text-center relative overflow-hidden group transition-all"
                     style={{ borderColor: `${selectedPlan.displayColor || '#14b8a6'}20` }}>
                  <div 
                    className="absolute inset-0 opacity-5 transition-opacity group-hover:opacity-10" 
                    style={{ backgroundColor: selectedPlan.displayColor || '#14b8a6' }}
                  ></div>
                  
                  <div className="relative z-10">
                    <h2 className="text-xl font-bold text-gray-500 uppercase tracking-wider mb-2">{selectedPlan.name}</h2>
                    <div className="flex items-baseline justify-center gap-1 mb-2">
                      <span className="text-4xl font-extrabold text-gray-900">
                        ₹{selectedPlan.planPrice}
                      </span>
                      <span className="text-gray-500 font-medium">{selectedPlan.period === 'day' ? '/ One Time' : `/${selectedPlan.period}`}</span>
                    </div>
                     {selectedPlan.savings && (
                      <span className="inline-block px-3 py-1 rounded-full text-xs font-bold bg-green-100 text-green-700 mb-2">
                        {selectedPlan.savings}
                      </span>
                    )}
                    {selectedPlan.isCustomPricing && (
                      <p className="text-sm text-blue-600 font-medium">Contact for custom pricing</p>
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
                        
                        const totalDays = Math.max(1, Math.ceil((endDate - startDate) / (1000 * 60 * 60 * 24)));
                        const remainingDays = Math.max(0, Math.ceil((endDate - now) / (1000 * 60 * 60 * 24)));
                        const proratedCredit = Math.round((oldPlan.planPrice / totalDays) * remainingDays);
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
                  <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Included Features</p>
                  {selectedPlan.features.slice(0, 5).map((feature, index) => (
                    <div key={index} className="flex items-start gap-3 text-sm text-gray-700">
                      <div className="mt-0.5 min-w-[20px] flex items-center justify-center">
                         <div className="w-6 h-6 rounded-full bg-teal-50 flex items-center justify-center">
                            <Icon name="Checkmark" className="w-4 h-4 text-teal-600" />
                         </div>
                      </div>
                      <span className="font-medium text-base">{feature}</span>
                    </div>
                  ))}
                   {selectedPlan.features.length > 5 && (
                      <p className="text-xs text-center text-gray-400 mt-2">+ {selectedPlan.features.length - 5} more features</p>
                   )}
                </div>

                {/* Action Button - NATIVE BUTTON for Style Support */}
                <button
                  onClick={handleUpgradeClick}
                  disabled={isCreatingSubscription || isChangingSubscription}
                  className={`w-full py-4 rounded-xl font-bold text-white shadow-lg shadow-teal-500/20 hover:shadow-teal-500/30 transition-all active:scale-[0.98] flex items-center justify-center gap-2 text-lg ${
                    isCreatingSubscription || isChangingSubscription ? 'opacity-70 cursor-not-allowed' : 'hover:-translate-y-0.5'
                  }`}
                  style={{ backgroundColor: selectedPlan.displayColor || '#14b8a6' }}
                >
                  {isCreatingSubscription || isChangingSubscription ? (
                    <>
                      <Icon name="Loading" className="w-6 h-6 animate-spin" /> Processing...
                    </>
                  ) : (
                    <>
                      Confirm & Pay ₹{selectedPlan.planPrice} <Icon name="RightArrow" className="w-6 h-6" />
                    </>
                  )}
                </button>
                
                <div className="flex items-center justify-center gap-2 mt-4 text-xs text-gray-400">
                  <Icon name="Lock" className="w-4 h-4" />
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
