import React, { useState, useEffect } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faCheck,
  faArrowLeft,
  faStar,
  faShieldHalved,
  faLock,
  faUsers,
  faGift,
  faTimes,
} from '@fortawesome/free-solid-svg-icons';
import { useSelector } from 'react-redux';
import { useLocation } from 'react-router-dom';
import toastService from '../utils/toastService';

import {
  useGetSubscriptionPlansQuery,
  useGetSubscriptionStatusQuery,
  useCreateSubscriptionMutation,
  useChangeSubscriptionMutation,
} from '@services/entityManagerApi';
import {
  useVerifySubscriptionPaymentMutation,
  useGetPastPaymentsQuery,
} from '../store/services/subscriptionApi';

export default function Subscription({ userType }) {
  const { isAuthenticated, token, user: authUser } = useSelector((state) => state.auth);
  const currentUser = authUser; // Use authUser as currentUser

  const {
    data: plansData,
    isLoading: isLoadingPlans,
    isError: isErrorPlans,
  } = useGetSubscriptionPlansQuery(userType);

  const {
    data: statusData,
    isLoading: isLoadingStatus,
    isError: isErrorStatus,
  } = useGetSubscriptionStatusQuery({ isAuthenticated, token });
  const [createSubscription, { isLoading: isCreatingSubscription }] =
    useCreateSubscriptionMutation();
  const [changeSubscription, { isLoading: isChangingSubscription }] =
    useChangeSubscriptionMutation();
  const [verifySubscriptionPayment] = useVerifySubscriptionPaymentMutation();
  const { data: pastPaymentsData, isLoading: isLoadingPastPayments } = useGetPastPaymentsQuery();

  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [hoveredPlan, setHoveredPlan] = useState(null);
  const [currentStep, setCurrentStep] = useState(1);
  const [showAllFeatures, setShowAllFeatures] = useState({});

  const plans = plansData?.data || [];
  const currentSubscription = statusData?.data;

  const location = useLocation();
  const pathname = location.pathname;

  const showMinimal =
    pathname === '/working-professional' ||
    pathname === '/entity/home' ||
    pathname === '/organisation';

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
      if (response.data.razorpaySubscription) {
        const { razorpaySubscription, plan, subscription } = response.data;

        const options = {
          key: import.meta.env.VITE_RAZORPAY_KEY_ID, // Your Razorpay Key ID
          amount: plan.planPrice * 100, // Amount in paise (use plan price for first payment)
          currency: 'INR',
          name: plan.name, // Plan name
          description: plan.description, // Plan description
          subscription_id: razorpaySubscription.id, // Razorpay Subscription ID
          handler: async (razorpayResponse) => {
            // This function is called upon successful payment
            try {
              const verificationResponse = await verifySubscriptionPayment({
                razorpay_payment_id: razorpayResponse.razorpay_payment_id,
                razorpay_subscription_id: razorpayResponse.razorpay_subscription_id,
                razorpay_signature: razorpayResponse.razorpay_signature,
                subscriptionId: response.data.subscription._id, // Our internal subscription ID
              }).unwrap();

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
    const expiryDate = new Date(currentSubscription?.expiryDate);
    const today = new Date();
    const diffTime = expiryDate - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays <= 7;
  };

  // helpers
  const isProfessional = userType === 'professional';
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
      const def = plans.find((p) => p.userType === 'professional' && isBasicPayAsYouGo(p));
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

  if (isLoadingPlans || isLoadingStatus) {
    return <div>Loading...</div>; // Replace with a proper spinner/skeleton component
  }

  if (isErrorPlans) {
    return <div>Error loading subscription data. Please try again later.</div>;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 p-4 md:p-8">
      {/* Hero Section */}
      <div className="text-center mb-6">
        <div className="inline-flex items-center gap-2 bg-gradient-to-r from-blue-100 to-purple-100 px-4 py-2 rounded-full text-sm font-medium text-gray-700 mb-4 mt-12 md:mt-4">
          <FontAwesomeIcon icon={faStar} className="w-4 h-4 text-yellow-500" />
          Your trust is our first milestone
        </div>
        <h2 className="text-3xl md:text-5xl font-bold bg-gradient-to-r from-gray-900 via-teal-500 to-purple-900 bg-clip-text text-transparent mb-4">
          Choose Your Perfect Plan
        </h2>
        <p className="text-xl text-gray-600 max-w-2xl mx-auto">
          Scale your business with our powerful tools and dedicated support
        </p>
      </div>
      <div className="text-center text-gray-500 text-base">
        <div className="flex justify-center items-center gap-8 flex-wrap ">
          <div className="flex items-center gap-2">
            <FontAwesomeIcon icon={faShieldHalved} className="w-4 h-4" />
            <span>30-day money back guarantee</span>
          </div>
          <div className="flex items-center gap-2">
            <FontAwesomeIcon icon={faLock} className="w-4 h-4" />
            <span>SSL secured payments</span>
          </div>
          <div className="flex items-center gap-2">
            <FontAwesomeIcon icon={faUsers} className="w-4 h-4" />
            <span>Join us at the beginning of something exciting</span>
          </div>
        </div>
      </div>
      {/* Current Subscription Card */}
      {currentSubscription && currentSubscription?.status === 'active' && (
        <div className="max-w-4xl mx-auto mb-12">
          <h2 className="text-2xl font-bold text-gray-900 mb-6 text-center">
            Your Current Subscription
          </h2>
          <div className="relative">
            {/* Current Plan Card */}
            <div
              className={`bg-white rounded-3xl p-8 shadow-xl border-2 ${
                isExpiryNear()
                  ? 'border-amber-200 shadow-amber-100'
                  : 'border-green-200 shadow-green-100'
              }`}
            >
              {/* Active Badge */}
              <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                <div
                  style={{ backgroundColor: currentSubscription?.plan.displayColor || 'gray' }}
                  className={`text-white px-6 py-2 rounded-full text-sm font-bold shadow-lg flex items-center gap-2`}
                >
                  <div className="w-2 h-2 bg-white rounded-full animate-pulse"></div>
                  ACTIVE PLAN
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-8 mt-4">
                {/* Plan Details */}
                <div>
                  <h3 className="text-3xl font-bold text-gray-900 mb-2">
                    {currentSubscription?.plan.name}
                  </h3>
                  <p className="text-gray-600 mb-4">{currentSubscription?.plan.description}</p>

                  {/* Pricing */}
                  <div className="flex items-center gap-2 mb-6">
                    <span className="text-4xl font-bold text-gray-900">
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
                          isExpiryNear() ? 'bg-amber-400' : 'bg-green-500'
                        }`}
                      ></div>
                      <span className="font-medium text-gray-900">
                        {isExpiryNear() ? 'Renewal Required' : 'Active'}
                      </span>
                    </div>
                    <p
                      className={`text-sm ${isExpiryNear() ? 'text-amber-700' : 'text-green-700'}`}
                    >
                      {isExpiryNear()
                        ? `Expires in ${getDaysUntilExpiry()} day${getDaysUntilExpiry() !== 1 ? 's' : ''}`
                        : `Valid until ${new Date(currentSubscription?.endDate).toLocaleDateString()}`}
                    </p>
                  </div>
                </div>

                {/* Actions */}
                <div>
                  <div className="space-y-4">
                    {/* Renew Button */}
                    <button
                      onClick={() => {
                        setSelectedPlan(currentSubscription?.plan);
                        setShowUpgradeModal(true);
                      }}
                      className={`w-full py-4 rounded-2xl font-semibold text-lg transition-all duration-300 transform hover:scale-105 ${
                        isExpiryNear()
                          ? 'bg-gradient-to-r from-amber-500 to-yellow-500 text-white shadow-lg hover:shadow-xl'
                          : 'bg-gradient-to-r from-green-500 to-emerald-600 text-white shadow-lg hover:shadow-xl'
                      }`}
                    >
                      {isExpiryNear() ? '🔄 Renew Now' : '🔄 Renew Plan'}
                    </button>

                    {/* Upgrade Options */}
                    <div className="space-y-2">
                      {plans
                        .filter((plan) => {
                          const currentIndex = plans.findIndex(
                            (p) => p._id === currentSubscription?.plan._id,
                          );
                          const planIndex = plans.findIndex((p) => p._id === plan._id);
                          return planIndex > currentIndex;
                        })
                        .map((upgradePlan) => (
                          <button
                            key={upgradePlan._id}
                            onClick={() => {
                              setSelectedPlan(upgradePlan);
                              setShowUpgradeModal(true);
                            }}
                            className="w-full py-3 border-2 border-green-200 text-green-700 rounded-xl hover:border-green-300 hover:bg-green-50 transition-all duration-300 font-medium"
                          >
                            ⬆️ Upgrade to {upgradePlan.name}
                          </button>
                        ))}
                    </div>

                    {/* Current Features */}
                    <div className="mt-6">
                      <h4 className="font-semibold text-gray-900 mb-3">Your Active Features:</h4>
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
                              <FontAwesomeIcon icon={faCheck} className="w-2.5 h-2.5 text-white" />
                            </div>
                            <span className="text-sm text-gray-700 flex-grow">{feature}</span>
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
                            className="text-xs text-blue-500 hover:underline ml-6"
                          >
                            {showAllFeatures[currentSubscription?.plan.planId]
                              ? 'Show less features'
                              : 'Show all features'}
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Past Payments */}
                    <div className="mt-6">
                      <h4 className="font-semibold text-gray-900 mb-3">Past Payments:</h4>
                      {isLoadingPastPayments ? (
                        <div>Loading payments...</div>
                      ) : pastPaymentsData?.data?.length > 0 ? (
                        <div className="space-y-2 max-h-40 overflow-y-auto pr-2">
                          {pastPaymentsData.data.map((payment, idx) => (
                            <div
                              key={idx}
                              className="flex justify-between items-center text-sm text-gray-700 bg-gray-50 p-2 rounded-md"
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
                        <p className="text-sm text-gray-600">No past payments found.</p>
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
        <div className="max-w-6xl mx-auto mt-4">
          <h2 className="text-2xl font-bold text-gray-900 mb-8 text-center">All Available Plans</h2>
          <div className="max-w-6xl mx-auto grid gap-8 md:grid-cols-3 mb-12">
            {[...plans]
              .sort((a, b) => a.planPrice - b.planPrice)
              .map((plan, index) => (
                <div
                  key={plan.planId}
                  className={`relative group cursor-pointer transition-all duration-500 transform hover:scale-105 ${
                    hoveredPlan === plan.planId ? 'z-10' : ''
                  }`}
                  onMouseEnter={() => setHoveredPlan(plan.planId)}
                  onMouseLeave={() => setHoveredPlan(null)}
                >
                  {/* Glowing background effect */}
                  <div
                    style={{ backgroundColor: plan.displayColor }}
                    className={`absolute inset-0 rounded-3xl opacity-0 group-hover:opacity-20 transition-opacity duration-500 blur-xl`}
                  ></div>

                  <div
                    className={`relative rounded-3xl p-8 shadow-xl border-2 transition-all duration-500`}
                    style={{
                      backgroundColor: plan.displayColor ? `${plan.displayColor}20` : '#ffffff',
                      borderColor: plan.displayColor || '#e5e7eb',
                    }} // Fallback to white background with gray border
                  >
                    {/* Badge */}
                    {plan.badge && (
                      <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                        <div
                          style={{ backgroundColor: plan.displayColor }}
                          className={`text-white px-6 py-2 rounded-full text-sm font-bold shadow-lg`}
                        >
                          {plan.badge}
                        </div>{' '}
                      </div>
                    )}

                    {/* Popular indicator */}
                    {plan.popular && (
                      <div className="flex items-center gap-2 mb-4">
                        <div className="flex-1 h-px bg-gradient-to-r from-transparent via-emerald-300 to-transparent"></div>
                        <span className="text-emerald-600 font-medium text-sm flex items-center gap-1">
                          <FontAwesomeIcon icon={faUsers} className="w-4 h-4" />
                          Most Popular
                        </span>
                        <div className="flex-1 h-px bg-gradient-to-r from-transparent via-emerald-300 to-transparent"></div>
                      </div>
                    )}

                    {/* Plan name and description */}
                    <div className="text-center mb-6">
                      <h3 className="text-xl font-bold text-gray-900 mb-2">{plan.name}</h3>
                      <p className="text-gray-600">{plan.desc}</p>
                    </div>

                    {/* Savings badge */}
                    {/*
                  <div className="flex justify-center mb-4">
                    <div className="bg-green-50 text-green-600 px-3 py-1 rounded-full text-sm font-medium">
                      <span className="font-semibold">Savings:</span> {plan.savings}
                    </div>
                  </div>
                  */}

                    {/* Pricing */}
                    <div className="text-center mb-8">
                      {plan.isCustomPricing ? (
                        <div className="flex items-center justify-center gap-2 mb-2">
                          <span className="text-2xl font-bold text-gray-900">
                            Contact Us for Pricing
                          </span>
                        </div>
                      ) : (
                        <>
                          <div className="flex items-center justify-center gap-2 mb-2">
                            <span className="text-2xl font-bold text-gray-900">
                              ₹{plan.planPrice}
                            </span>
                            <span className="text-gray-600">/{plan.period}</span>
                          </div>
                          <div className="flex items-center justify-center gap-2">
                            <span className="text-lg text-gray-400 line-through">
                              {plan.originalPrice}
                            </span>
                          </div>
                        </>
                      )}
                    </div>

                    {/* Key features */}
                    <div className="space-y-3 mb-8">
                      {(showAllFeatures[plan.planId]
                        ? plan.features
                        : plan.features.slice(0, 3)
                      ).map((feature, idx) => (
                        <div key={idx} className="flex items-center gap-3 justify-center">
                          <div
                            style={{ backgroundColor: plan.displayColor }}
                            className={`w-7 h-7 rounded-full flex-shrink-0 flex items-center justify-center`}
                          >
                            <FontAwesomeIcon icon={faCheck} className="w-3 h-3 text-white" />
                          </div>
                          <span className="text-gray-700 flex-grow">{feature}</span>
                        </div>
                      ))}
                      {plan.features.length > 3 && (
                        <button
                          onClick={() =>
                            setShowAllFeatures((prev) => ({
                              ...prev,
                              [plan.planId]: !prev[plan.planId],
                            }))
                          }
                          className="text-sm text-emerald-600 hover:underline"
                        >
                          {showAllFeatures[plan.planId]
                            ? 'Show less features'
                            : 'Show all features'}
                        </button>
                      )}
                    </div>

                    {/* CTA Button */}
                    {!(isProfessional && isBasicPayAsYouGo(plan)) && (
                      <button
                        onClick={() => {
                          if (plan.isCustomPricing) {
                            // Handle contact us action, e.g., navigate to contact page or open a form
                            // For now, let's just log it and prevent modal from opening
                            console.log('Contact us for custom pricing for plan:', plan.name);
                            // Optionally, navigate to a contact page:
                            // navigate('/contact');
                          } else {
                            setSelectedPlan(plan);
                            setShowUpgradeModal(true);
                          }
                        }}
                        className={`w-full py-2 rounded-2xl font-semibold text-lg transition-all duration-300 transform hover:scale-105 focus:outline-none focus:ring-4 ${
                          plan.recommended
                            ? `text-white shadow-lg hover:shadow-xl focus:ring-emerald-200`
                            : `border-2 border-gray-200 text-emerald-600 hover:border-gray-300 bg-white hover:bg-gray-50 focus:ring-gray-200`
                        }`}
                        style={plan.recommended ? { backgroundColor: plan.displayColor } : {}}
                      >
                        {plan.isCustomPricing
                          ? 'Contact Us'
                          : plan.recommended
                            ? '🚀 Get Started Now'
                            : 'Choose Plan'}
                      </button>
                    )}
                  </div>
                </div>
              ))}
          </div>
        </div>
      ) : (
        <div className="max-w-6xl mx-auto mb-12">
          {Object.keys(groupedPlans).map((type) => (
            <div key={type} className="mb-12">
              <h2 className="text-2xl font-bold text-gray-900 mb-8 text-center capitalize">
                {type} Plans
              </h2>
              <div className="grid gap-8 md:grid-cols-3">
                {[...groupedPlans[type]]
                  .sort((a, b) => a.planPrice - b.planPrice)
                  .map((plan) => (
                    <div
                      key={plan.planId}
                      className={`relative group cursor-pointer transition-all duration-500 transform hover:scale-105 ${
                        hoveredPlan === plan.planId ? 'z-10' : ''
                      }`}
                      onMouseEnter={() => setHoveredPlan(plan.planId)}
                      onMouseLeave={() => setHoveredPlan(null)}
                    >
                      {/* Glowing background effect */}
                      <div
                        style={{ backgroundColor: plan.displayColor }}
                        className={`absolute inset-0 rounded-3xl opacity-0 group-hover:opacity-20 transition-opacity duration-500 blur-xl`}
                      ></div>

                      <div
                        className={`relative rounded-3xl p-8 shadow-xl border-2 transition-all duration-500`}
                        style={{
                          backgroundColor: plan.displayColor ? `${plan.displayColor}20` : '#ffffff',
                          borderColor: plan.displayColor || '#e5e7eb',
                        }} // Fallback to white background with gray border
                      >
                        {/* Badge */}
                        {plan.badge && (
                          <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                            <div
                              style={{ backgroundColor: plan.displayColor }}
                              className={`text-white px-6 py-2 rounded-full text-sm font-bold shadow-lg`}
                            >
                              {plan.badge}
                            </div>{' '}
                          </div>
                        )}

                        {/* Popular indicator */}
                        {plan.popular && (
                          <div className="flex items-center gap-2 mb-4">
                            <div className="flex-1 h-px bg-gradient-to-r from-transparent via-emerald-300 to-transparent"></div>
                            <span className="text-emerald-600 font-medium text-sm flex items-center gap-1">
                              <FontAwesomeIcon icon={faUsers} className="w-4 h-4" />
                              Most Popular
                            </span>
                            <div className="flex-1 h-px bg-gradient-to-r from-transparent via-emerald-300 to-transparent"></div>
                          </div>
                        )}

                        {/* Plan name and description */}
                        <div className="text-center mb-6">
                          <h3 className="text-2xl font-bold text-gray-900 mb-2">{plan.name}</h3>
                          <p className="text-gray-600">{plan.desc}</p>
                        </div>

                        {/* Savings badge */}
                        {/*
                      <div className="flex justify-center mb-4">
                        <div className="bg-green-50 text-green-600 px-3 py-1 rounded-full text-sm font-medium">
                          <span className="font-semibold">Savings:</span> {plan.savings}
                        </div>
                      </div>
                      */}

                        {/* Pricing */}
                        <div className="text-center mb-8">
                          {plan.isCustomPricing ? (
                            <div className="flex items-center justify-center gap-2 mb-2">
                              <span className="text-4xl font-bold text-gray-900">
                                Contact Us for Pricing
                              </span>
                            </div>
                          ) : (
                            <>
                              <div className="flex items-center justify-center gap-2 mb-2">
                                <span className="text-4xl font-bold text-gray-900">
                                  ₹{plan.planPrice}
                                </span>
                                <span className="text-gray-600">/{plan.period}</span>
                              </div>
                              <div className="flex items-center justify-center gap-2">
                                <span className="text-lg text-gray-400 line-through">
                                  {plan.originalPrice}
                                </span>
                              </div>
                            </>
                          )}
                        </div>

                        {/* Key features */}
                        <div className="space-y-3 mb-8">
                          {(showAllFeatures[plan.planId]
                            ? plan.features
                            : plan.features.slice(0, 3)
                          ).map((feature, idx) => (
                            <div key={idx} className="flex items-center gap-3">
                              <div
                                style={{ backgroundColor: plan.displayColor }}
                                className={`w-5 h-5 rounded-full flex-shrink-0 flex items-center justify-center`}
                              >
                                <FontAwesomeIcon icon={faCheck} className="w-3 h-3 text-white" />
                              </div>
                              <span className="text-gray-700 flex-grow">{feature}</span>
                            </div>
                          ))}
                          {plan.features.length > 3 && (
                            <button
                              onClick={() =>
                                setShowAllFeatures((prev) => ({
                                  ...prev,
                                  [plan.planId]: !prev[plan.planId],
                                }))
                              }
                              className="text-sm text-blue-500 hover:underline"
                            >
                              {showAllFeatures[plan.planId]
                                ? 'Show less features'
                                : 'Show all features'}
                            </button>
                          )}
                        </div>

                        {/* CTA Button */}
                        {!(isProfessional && isBasicPayAsYouGo(plan)) && (
                          <button
                            onClick={() => {
                              if (plan.isCustomPricing) {
                                // Handle contact us action, e.g., navigate to contact page or open a form
                                console.log('Contact us for custom pricing for plan:', plan.name);
                                // navigate('/contact');
                              } else {
                                setSelectedPlan(plan);
                                setShowUpgradeModal(true);
                              }
                            }}
                            className={`w-full py-4 rounded-2xl font-semibold text-lg transition-all duration-300 transform hover:scale-105 focus:outline-none focus:ring-4 ${
                              plan.recommended
                                ? `text-white shadow-lg hover:shadow-xl focus:ring-emerald-200`
                                : `border-2 border-gray-200 text-gray-700 hover:border-gray-300 bg-white hover:bg-gray-50 focus:ring-gray-200`
                            }`}
                            style={plan.recommended ? { backgroundColor: plan.displayColor } : {}}
                          >
                            {plan.isCustomPricing
                              ? 'Contact Us'
                              : plan.recommended
                                ? '🚀 Get Started Now'
                                : 'Choose Plan'}
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Upgrade Modal */}
      {showUpgradeModal && selectedPlan && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fadeIn">
          <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl animate-slideUp">
            {/* Step 1: Plan Confirmation */}
            {currentStep === 1 && (
              <div className="p-8">
                {/* Header */}
                <div className="flex items-center justify-between mb-8">
                  <button
                    onClick={resetModal}
                    className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors"
                  >
                    <FontAwesomeIcon icon={faArrowLeft} className="w-5 h-5" /> Back
                  </button>
                  <button
                    onClick={resetModal}
                    className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                  >
                    <FontAwesomeIcon icon={faTimes} className="w-5 h-5" />
                  </button>
                </div>

                {/* Plan Summary */}
                <div className="text-center mb-8">
                  <div
                    style={{ backgroundColor: selectedPlan.displayColor }}
                    className={`w-20 h-20 rounded-full mx-auto mb-4 flex items-center justify-center`}
                  >
                    <FontAwesomeIcon icon={faGift} className="w-8 h-8 text-white" />
                  </div>
                  <h2 className="text-3xl font-bold text-gray-900 mb-2">
                    Upgrade to {selectedPlan.name}
                  </h2>
                  <p className="text-gray-600">You're about to unlock amazing features!</p>
                </div>

                {/* Pricing Summary */}
                <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-2xl p-6 mb-8">
                  <div className="flex justify-between items-center mb-4">
                    <span className="text-gray-700">{selectedPlan.name} Plan</span>
                    <div className="text-right">
                      {selectedPlan.isCustomPricing ? (
                        <div className="text-2xl font-bold text-gray-900">
                          Contact Us for Pricing
                        </div>
                      ) : (
                        <>
                          <div className="text-2xl font-bold text-gray-900">
                            ₹{selectedPlan.planPrice}
                          </div>
                          {selectedPlan.originalPrice && (
                            <div className="text-gray-400 line-through">
                              {selectedPlan.originalPrice}
                            </div>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                  <div className="border-t border-gray-200 pt-4">
                    <div className="flex justify-between items-center">
                      <span className="text-lg font-semibold text-gray-900">Total Today</span>
                      {selectedPlan.isCustomPricing ? (
                        <span className="text-2xl font-bold text-green-600">Contact Us</span>
                      ) : (
                        <span className="text-2xl font-bold text-green-600">
                          ₹{selectedPlan.planPrice}
                        </span>
                      )}
                    </div>
                    {selectedPlan.savings && (
                      <p className="text-sm text-gray-600 mt-2">
                        ✨ {selectedPlan.savings} limited time offer
                      </p>
                    )}
                  </div>
                </div>

                {/* Features included */}
                <div className="mb-8">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">What's included:</h3>
                  <div className="grid gap-3">
                    {selectedPlan.features.map((feature, index) => (
                      <div
                        key={index}
                        className="flex items-center gap-4 p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors"
                      >
                        <div
                          style={{ backgroundColor: selectedPlan.displayColor }}
                          className={`w-10 h-10 rounded-xl flex-shrink-0 flex items-center justify-center`}
                        >
                          <FontAwesomeIcon icon={faCheck} className="w-5 h-5 text-white" />
                        </div>
                        <div>
                          <div className="font-medium text-gray-900">{feature}</div>
                        </div>
                        <FontAwesomeIcon
                          icon={faCheck}
                          className="w-5 h-5 text-green-500 ml-auto"
                        />
                      </div>
                    ))}
                  </div>
                </div>

                <button
                  onClick={handleUpgradeClick}
                  disabled={isCreatingSubscription || isChangingSubscription}
                  className={`w-full py-4 rounded-2xl font-semibold text-lg text-white shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105`}
                  style={{ backgroundColor: selectedPlan.displayColor }}
                >
                  {isCreatingSubscription || isChangingSubscription
                    ? 'Processing...'
                    : 'Upgrade Now ✨'}
                </button>
              </div>
            )}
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
