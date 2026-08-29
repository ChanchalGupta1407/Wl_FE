import React, { useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate, useLocation, Outlet } from 'react-router-dom';
import {
  useGetEntityDetailsQuery,
  useCreateOnboardingPaymentOrderMutation,
  useVerifyOnboardingPaymentMutation,
  useUpdateEntityDetailsMutation,
} from '@/store/services/entityManagerApi';
import { updateUser } from '@/store/slices/authSlice';
import toastService from '@/utils/toastService';

const ONBOARDING_STEPS = [
  { key: 'profile', label: 'Profile', path: '/entity-manager/profile', shortLabel: 'Profile' },
  {
    key: 'tables',
    label: 'Tables',
    path: '/entity-manager/table-management',
    shortLabel: 'Tables',
  },
  {
    key: 'amenities',
    label: 'Amenities',
    path: '/entity-manager/amenity',
    shortLabel: 'Amenities',
  },
  { key: 'spaces', label: 'Space Types', path: '/entity-manager/space', shortLabel: 'Spaces' },
  { key: 'audit', label: 'Audit', path: '/entity-manager/audit', shortLabel: 'Audit' },
  { key: 'payment', label: 'Payment', path: null, shortLabel: 'Pay', isPayment: true },
];

const getStepStatus = (entityData, paymentStatus) => {
  if (!entityData) return {};

  const hasProfile = !!(
    entityData.name &&
    entityData.contact_no &&
    entityData.address &&
    entityData.images &&
    entityData.images.length > 0
  );
  // Every entity starts with 1 default table (A1), so require > 1
  const hasTables = Array.isArray(entityData.tables) && entityData.tables.length > 1;
  const hasAmenities = Array.isArray(entityData.amenities) && entityData.amenities.length > 0;
  const hasSpaces = Array.isArray(entityData.spacetypes) && entityData.spacetypes.length > 0;

  // Audit is only "done" if all prior steps are done AND entity has been submitted
  // (prevents false positive from default audit_status: 'Pending')
  const allPriorDone = hasProfile && hasTables && hasAmenities && hasSpaces;
  const hasAudit =
    allPriorDone &&
    (entityData.audit_status === 'Approved' || entityData.audit_status === 'Pending');

  return {
    profile: hasProfile,
    tables: hasTables,
    amenities: hasAmenities,
    spaces: hasSpaces,
    audit: hasAudit,
    payment: paymentStatus === 'completed' || paymentStatus === 'waived',
  };
};

/**
 * EntityOnboardingStepper
 *
 * A persistent top header stepper displayed on all entity pages
 * when the entity manager hasn't completed onboarding (isNewUser=true).
 * Renders as an Outlet wrapper — place it in the route tree.
 */
const EntityOnboardingStepper = () => {
  const authUser = useSelector((state) => state.auth.user);
  const navigate = useNavigate();
  const location = useLocation();
  const entityId = authUser?.entity_id;

  const { data: entityRes, refetch } = useGetEntityDetailsQuery(
    { id: entityId },
    { skip: !entityId || !authUser?.isNewUser, refetchOnMountOrArgChange: true },
  );

  const [createOrder, { isLoading: isCreatingOrder }] = useCreateOnboardingPaymentOrderMutation();
  const [verifyPayment, { isLoading: isVerifying }] = useVerifyOnboardingPaymentMutation();
  const [updateEntityDetails] = useUpdateEntityDetailsMutation();
  const dispatch = useDispatch();
  const [paymentProcessing, setPaymentProcessing] = useState(false);
  const [hasAttemptedAutoOpen, setHasAttemptedAutoOpen] = useState(false);

  // Load Razorpay script
  useEffect(() => {
    if (
      authUser?.isNewUser &&
      !document.querySelector('script[src="https://checkout.razorpay.com/v1/checkout.js"]')
    ) {
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.async = true;
      try { document.body.appendChild(script); } catch (e) { console.warn('Script injection blocked by privacy settings', e); }
    }
  }, [authUser?.isNewUser]);

  const entityData = entityRes?.data;
  const paymentStatus = entityData?.onboardingPayment?.status;
  const stepStatus = getStepStatus(entityData, paymentStatus);

  // Determine active step based on current path
  const currentPath = location.pathname;
  const activeStepIndex = ONBOARDING_STEPS.findIndex(
    (step) => step.path && currentPath.startsWith(step.path),
  );

  const handlePayment = async () => {
    if (paymentProcessing || isCreatingOrder || isVerifying) return;
    setPaymentProcessing(true);

    try {
      const response = await createOrder(entityId).unwrap();
      const { orderId, amount, currency, entityName } = response.data;

      const options = {
        key: import.meta.env.VITE_RAZORPAY_KEY_ID,
        amount,
        currency,
        name: entityName || 'WorkLeisure',
        description: 'Entity Onboarding Fee',
        order_id: orderId,
        handler: async (paymentResponse) => {
          try {
            await verifyPayment({
              entityId,
              orderId: paymentResponse.razorpay_order_id,
              paymentId: paymentResponse.razorpay_payment_id,
              signature: paymentResponse.razorpay_signature,
            }).unwrap();
            toastService.success('Payment successful! Your venue is ready to go live.');
            refetch();

            // Mark onboarding complete
            dispatch(updateUser({ isNewUser: false }));
            try {
              await updateEntityDetails({
                entityID: entityId,
                body: { isNewUser: false },
              }).unwrap();
            } catch {
              // Non-critical — Redux already updated
            }
          } catch {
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
      toastService.error(err?.data?.message || 'Failed to initiate payment');
      setPaymentProcessing(false);
    }
  };

  const handleStepClick = (step, index) => {
    if (step.isPayment) {
      if (!stepStatus.payment) {
        handlePayment();
      }
      return;
    }
    navigate(step.path);
  };

  const allPriorDone = stepStatus.profile && stepStatus.tables && stepStatus.amenities && stepStatus.spaces;
  const isOnlyPaymentPending = allPriorDone && !stepStatus.payment;

  useEffect(() => {
    if (isOnlyPaymentPending && !hasAttemptedAutoOpen) {
      setHasAttemptedAutoOpen(true);
      // Brief delay to allow UI to render first
      const timer = setTimeout(() => {
        handlePayment();
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [isOnlyPaymentPending, hasAttemptedAutoOpen]);

  // Don't render the stepper if not a new user
  if (!authUser?.isNewUser) {
    return <Outlet />;
  }

  return (
    <>
      {/* Stepper Bar */}
      <div className="bg-white border-b border-gray-200 shadow-sm px-3 py-3 md:px-6 md:py-4">
        <div className="max-w-3xl mx-auto">
          <div className="flex items-center justify-between relative">
            {/* Connecting line */}
            <div className="absolute top-4 left-0 right-0 h-0.5 bg-gray-200 z-0 mx-8" />
            <div
              className="absolute top-4 left-0 h-0.5 bg-teal-500 z-0 mx-8 transition-all duration-500"
              style={{
                width: `${(Math.max(0, activeStepIndex >= 0 ? activeStepIndex : 0) / (ONBOARDING_STEPS.length - 1)) * 100}%`,
                maxWidth: 'calc(100% - 4rem)',
              }}
            />

            {ONBOARDING_STEPS.map((step, index) => {
              const isComplete = stepStatus[step.key];
              const isActive = index === activeStepIndex;
              const isPast = activeStepIndex >= 0 && index < activeStepIndex;
              const isPaymentLoading =
                step.isPayment && (paymentProcessing || isCreatingOrder || isVerifying);

              return (
                <button
                  key={step.key}
                  onClick={() => handleStepClick(step, index)}
                  disabled={isPaymentLoading}
                  className="flex flex-col items-center relative z-10 group cursor-pointer bg-transparent border-none p-0"
                  title={
                    step.isPayment && !stepStatus.payment
                      ? 'Click to pay onboarding fee'
                      : step.label
                  }
                >
                  {/* Step circle */}
                  <div
                    className={`
                      w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold
                      transition-all duration-300 shadow-sm
                      ${
                        isComplete
                          ? 'bg-teal-500 text-white shadow-teal-200'
                          : isActive
                            ? 'bg-white border-2 border-teal-500 text-teal-600 shadow-md ring-4 ring-teal-100'
                            : isPast
                              ? 'bg-teal-100 text-teal-600 border border-teal-300'
                              : step.isPayment && !isComplete
                                ? 'bg-amber-50 text-amber-600 border-2 border-amber-400'
                                : 'bg-gray-100 text-gray-400 border border-gray-300'
                      }
                      group-hover:shadow-md group-hover:scale-110
                    `}
                  >
                    {isPaymentLoading ? (
                      <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24" fill="none">
                        <circle
                          className="opacity-25"
                          cx="12"
                          cy="12"
                          r="10"
                          stroke="currentColor"
                          strokeWidth="4"
                        />
                        <path
                          className="opacity-75"
                          fill="currentColor"
                          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                        />
                      </svg>
                    ) : isComplete ? (
                      <svg
                        className="w-4 h-4"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={3}
                          d="M5 13l4 4L19 7"
                        />
                      </svg>
                    ) : step.isPayment ? (
                      <span className="text-[10px]">₹</span>
                    ) : (
                      index + 1
                    )}
                  </div>

                  {/* Step label */}
                  <span
                    className={`
                      mt-1.5 text-[10px] md:text-xs font-medium leading-tight text-center
                      transition-colors duration-200
                      ${
                        isActive
                          ? 'text-teal-600 font-semibold'
                          : isComplete
                            ? 'text-teal-600'
                            : step.isPayment && !isComplete
                              ? 'text-amber-600 font-semibold'
                              : 'text-gray-400'
                      }
                      group-hover:text-teal-600
                    `}
                  >
                    <span className="hidden sm:inline">{step.label}</span>
                    <span className="sm:hidden">{step.shortLabel}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Persistent Banner */}
      {isOnlyPaymentPending && (
        <div className="bg-amber-50 border-l-4 border-amber-400 p-4 mb-4 mx-3 md:mx-auto max-w-3xl mt-4 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start sm:items-center">
            <div className="flex-shrink-0 mt-0.5 sm:mt-0">
              <svg className="h-5 w-5 text-amber-500" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="ml-3">
              <p className="text-sm text-amber-800 font-medium">
                Your profile is almost ready! Please pay the onboarding fee to go live.
              </p>
            </div>
          </div>
          <button
            onClick={handlePayment}
            disabled={paymentProcessing || isCreatingOrder || isVerifying}
            className="sm:ml-4 bg-amber-500 hover:bg-amber-600 text-white px-4 py-2 rounded-md text-sm font-medium transition-colors shadow-sm whitespace-nowrap self-start sm:self-auto"
          >
            {paymentProcessing || isCreatingOrder || isVerifying ? 'Processing...' : 'Pay Now'}
          </button>
        </div>
      )}

      {/* Page content */}
      <Outlet />
    </>
  );
};

export default EntityOnboardingStepper;
