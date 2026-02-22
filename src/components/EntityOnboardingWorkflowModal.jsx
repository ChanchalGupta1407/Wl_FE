import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '../features/BookingOverview/ui/button';
import Icon from './Icon/Icon';
import {
  useCreateOnboardingPaymentOrderMutation,
  useVerifyOnboardingPaymentMutation,
} from '@/store/services/entityManagerApi';
import toastService from '@/utils/toastService';

const steps = [
  {
    title: 'Complete Profile',
    desc: 'Add venue details, address, images and contact info',
    key: 'profile',
  },
  {
    title: 'Add Tables',
    desc: 'Create table layout for customer bookings',
    key: 'tables',
  },
  {
    title: 'Add Amenities',
    desc: 'WiFi, AC, Parking, Music and more',
    key: 'amenities',
  },
  {
    title: 'Add Space Types',
    desc: 'Indoor, Outdoor, Rooftop, Private Room',
    key: 'spacetypes',
  },
  {
    title: 'Pay Onboarding Fee',
    desc: 'One-time payment of ₹1000 to activate your account',
    isPaymentStep: true,
    key: 'payment',
  },
  {
    title: 'Go Live',
    desc: 'Start receiving bookings instantly',
    key: 'golive',
  },
];

/**
 * Determines which onboarding step to navigate to based on entity data.
 * Returns the path for the first incomplete step.
 */
const getNextOnboardingStep = (entityData) => {
  if (!entityData) return '/entity-manager/profile';

  // Step 1: Profile — check name, contact, address, images
  const hasProfile = entityData.name && entityData.contact_no && entityData.address;
  if (!hasProfile) return '/entity-manager/profile';

  // Step 2: Tables
  const hasTables = entityData.tables && entityData.tables.length > 0;
  if (!hasTables) return '/entity-manager/table-management';

  // Step 3: Amenities
  const hasAmenities = entityData.amenities && entityData.amenities.length > 0;
  if (!hasAmenities) return '/entity-manager/amenity';

  // Step 4: Space Types
  const hasSpaceTypes = entityData.spacetypes && entityData.spacetypes.length > 0;
  if (!hasSpaceTypes) return '/entity-manager/space';

  // All steps done — stay on profile
  return '/entity-manager/profile';
};

/**
 * Returns completed status for each step
 */
const getStepStatus = (entityData, paymentStatus) => {
  if (!entityData) return {};

  return {
    profile: !!(entityData.name && entityData.contact_no && entityData.address),
    tables: !!(entityData.tables && entityData.tables.length > 0),
    amenities: !!(entityData.amenities && entityData.amenities.length > 0),
    spacetypes: !!(entityData.spacetypes && entityData.spacetypes.length > 0),
    payment: paymentStatus === 'completed' || paymentStatus === 'waived',
  };
};

const EntityOnboardingWorkflowModal = ({ open, onClose, entityId, paymentStatus, entityData }) => {
  const navigate = useNavigate();
  const [createOrder, { isLoading: isCreatingOrder }] = useCreateOnboardingPaymentOrderMutation();
  const [verifyPayment, { isLoading: isVerifying }] = useVerifyOnboardingPaymentMutation();

  useEffect(() => {
    if (!document.querySelector('script[src="https://checkout.razorpay.com/v1/checkout.js"]')) {
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.async = true;
      document.body.appendChild(script);
    }
  }, []);

  const handlePayment = async () => {
    try {
      const response = await createOrder(entityId).unwrap();
      const { orderId, amount, currency, entityName } = response.data;

      const options = {
        key: import.meta.env.VITE_RAZORPAY_KEY_ID,
        amount: amount,
        currency: currency,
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
            
            toastService.success('Payment Successful! You are one step closer to going live.');
          } catch (err) {
            console.error('Payment verification failed:', err);
            toastService.error('Payment verification failed. Please contact support.');
          }
        },
        theme: {
          color: '#3399CC',
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.on('payment.failed', function (response) {
        toastService.error(response.error.description || 'Payment Failed');
      });
      rzp.open();
    } catch (err) {
      console.error('Error initiating payment:', err);
      toastService.error(err?.data?.message || 'Failed to initiate payment');
    }
  };

  const handleStartSetup = () => {
    const nextStep = getNextOnboardingStep(entityData);
    onClose();

    // Only navigate if we're not already on the target page
    if (nextStep !== '/entity-manager/profile') {
      navigate(nextStep);
    }
  };

  const isPaid = paymentStatus === 'completed' || paymentStatus === 'waived';
  const isPaymentCheckLoading = isCreatingOrder || isVerifying;
  const stepStatus = getStepStatus(entityData, paymentStatus);

  if (!open) return null;

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 bg-black/60 backdrop-blur-sm 
flex items-center justify-center 
z-50 px-4 py-6 overflow-y-auto
"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      >
        <motion.div
          initial={{ y: 40, opacity: 0, scale: 0.95 }}
          animate={{ y: 0, opacity: 1, scale: 1 }}
          exit={{ y: 40, opacity: 0, scale: 0.95 }}
          transition={{ duration: 0.35 }}
          className="relative w-full max-w-lg 
bg-white rounded-2xl shadow-2xl 
max-h-[90vh] flex flex-col
"
        >
          <button
            onClick={onClose}
            className="absolute top-5 p-0 right-4 z-10 bg-white/80 hover:bg-white rounded-full shadow-md transition"
          >
            <Icon name="CrossGrey" className="w-6 h-6" />
          </button>

          <div className="bg-gradient-to-r from-teal-500 to-cyan-500 text-white px-6 py-4 rounded-t-xl">
            <h2 className="text-2xl font-bold mb-2">Welcome! Let's Setup Your Venue </h2>
            <p className="text-white/90 text-sm">
              Follow these simple steps to get your venue live and start accepting bookings.
            </p>
          </div>

          <div className="px-6 py-4 overflow-y-auto flex-1">
            <div className="space-y-4">
              {steps.map((step, index) => {
                const isComplete = stepStatus[step.key];
                return (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.08 }}
                    className={`flex items-start gap-4 px-4 py-3 rounded-xl border transition ${
                      isComplete
                        ? 'border-green-500 bg-green-50'
                        : step.isPaymentStep && isPaid
                          ? 'border-green-500 bg-green-50'
                          : 'bg-gray-50 border-gray-100 hover:shadow-md'
                    }`}
                  >
                    <div className="flex-1">
                      <div className="flex justify-between items-center">
                        <div className="flex items-center gap-2">
                          {isComplete && (
                            <span className="text-green-600 text-sm">✓</span>
                          )}
                          <h4 className="font-semibold text-gray-900">{step.title}</h4>
                        </div>
                        {step.isPaymentStep && (
                          isPaid ? (
                            <span className="bg-green-100 text-green-700 text-xs px-2 py-1 rounded-full font-medium">Paid</span>
                          ) : (
                            <Button
                              onClick={handlePayment}
                              disabled={isPaymentCheckLoading}
                              className="bg-primary text-white text-xs px-3 py-1 rounded-full hover:opacity-90 transition"
                            >
                              {isPaymentCheckLoading ? 'Processing...' : 'Pay Now'}
                            </Button>
                          )
                        )}
                      </div>
                      <p className="text-sm text-gray-600 mt-1">{step.desc}</p>
                    </div>
                  </motion.div>
                );
              })}
            </div>

            <div className="px-0 pb-1 pt-6 flex justify-end">
              <Button
                onClick={handleStartSetup}
                className="bg-gradient-to-r from-teal-500 to-cyan-500 hover:opacity-90 text-white font-semibold px-6 py-2 rounded-lg shadow-lg transition"
              >
                {getNextOnboardingStep(entityData) === '/entity-manager/profile'
                  ? 'Start Setup →'
                  : 'Continue Setup →'}
              </Button>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default EntityOnboardingWorkflowModal;
