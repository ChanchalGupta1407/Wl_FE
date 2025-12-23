// import { useEffect, useState } from "react";
// import PricingCard from "../../components/ref partner/PricingCard";
import {
  useGetAllSubscriptionsQuery,
  useSelectSubscriptionMutation,
} from '@/store/services/referralPartnerApi';
// import ConfirmationModal from "../../components/ConfirmationModal";
import { useCheckoutMutation, useGetKeyQuery } from '@/store/services/paymentApi';
// import { useNavigate } from "react-router-dom";
// import { useGetCurrentUserDetailsQuery } from "@services/userApi";
import React, { useState } from 'react';
import Subscription from '../../components/Subscription';
import Button from '../../components/common/Button';
import {
  FiCheck,
  FiWifi,
  FiCoffee,
  FiDroplet,
  FiTag,
  FiZap,
  FiMonitor,
  FiArrowLeft,
} from 'react-icons/fi';

function RefSubscription() {
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);

  const features = [
    {
      icon: FiWifi,
      text: 'Free Wi-Fi',
      standard: true,
      economic: true,
      advance: true,
    },
    {
      icon: FiDroplet,
      text: '200ml Mineral Water Bottle',
      standard: true,
      economic: true,
      advance: true,
    },
    {
      icon: FiTag,
      text: '10% discount on additional days',
      standard: false,
      economic: true,
      advance: false,
    },
    {
      icon: FiCoffee,
      text: 'Free Hot Coffee',
      standard: false,
      economic: true,
      advance: false,
    },
    {
      icon: FiMonitor,
      text: 'Free AC',
      standard: true,
      economic: true,
      advance: true,
    },
    {
      icon: FiZap,
      text: 'Charging Plug',
      standard: true,
      economic: true,
      advance: true,
    },
  ];
  const showButton = false;

  return (
    <div className="w-full min-h-screen flex justify-center bg-gray pt-6 sm:pt-10 pb-10 overflow-y-auto">
      <div className="w-full max-w-5xl px-3 sm:px-6">
        <div className="flex justify-end mb-6 sm:mb-8">
          <Button
            onClick={() => setShowUpgradeModal(true)}
            bgColor="bg-teal-600 hover:bg-teal-700"
            textColor="white-text"
            className="px-4 sm:px-6 py-2 rounded-lg font-medium flex items-center gap-2"
          >
            Upgrade Now →
          </Button>
        </div>

        <div className="w-full flex justify-center">
          <Subscription userType="individual" />
        </div>

        {showUpgradeModal && (
          <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
            <div className="white-bg rounded-lg w-full max-w-lg sm:max-w-xl p-4 sm:p-6 shadow-xl overflow-y-auto max-h-[90vh]">
              <div className="flex items-center gap-3 mb-4 sm:mb-6">
                <Button
                  onClick={() => setShowUpgradeModal(false)}
                  className="flex items-center gap-2 bg-primary px-4 py-1 rounded-md"
                >
                  <FiArrowLeft className="w-4 h-4" />
                  <span>Back</span>
                </Button>
              </div>

              <h2 className="text-lg sm:text-xl font-semibold text-center text-teal-primary mb-4 sm:mb-6 leading-snug">
                Upgrade to get more out of <br className="hidden sm:block" />
                your subscription
              </h2>

              <div className="space-y-3 mb-4 sm:mb-6 bg-gray rounded-lg p-3 sm:p-4">
                {features.map((feature, index) => (
                  <div key={index} className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <feature.icon className="w-4 h-4 text-teal-primary" />
                      <span className="text-sm">{feature.text}</span>
                    </div>
                    <FiCheck className="w-4 h-4 text-teal-primary" />
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4 sm:mb-6">
                <div className="border rounded-lg p-3 text-center sm:text-left">
                  <p className="text-xs text-gray mb-1">CURRENT PLAN</p>
                  <p className="font-semibold">Standard</p>
                  <p className="text-sm text-gray">₹ 1050/Month</p>
                </div>

                <div className="border-2 border-primary rounded-lg p-3 text-center sm:text-left">
                  <p className="text-xs text-gray mb-1">UPGRADE TO</p>
                  <p className="font-semibold">Economic Plan</p>
                  <p className="text-sm text-gray">₹ 1450/Month</p>
                </div>
              </div>

              <div className="text-center mb-4 sm:mb-6">
                <p className="text-lg font-semibold">Your pay</p>
                <p className="text-xl sm:text-2xl font-bold">
                  ₹ 450 <span className="text-gray line-through text-base sm:text-lg">₹ 1450</span>
                </p>
              </div>

              <div className="flex justify-center">
                <Button className="bg-primary white-text py-1.5 px-8 rounded-lg font-medium flex items-center justify-center gap-2">
                  Confirm Upgrade →
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default RefSubscription;
