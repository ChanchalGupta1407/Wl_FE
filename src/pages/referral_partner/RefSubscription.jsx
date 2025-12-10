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
  FiX,
  FiArrowLeft,
} from 'react-icons/fi';
import DashboardHeader from '../../components/DashboardHeader';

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
    <div>
      <div className="p-6">
        <div className="flex justify-end mb-8">
          <Button
            onClick={() => setShowUpgradeModal(true)}
            bgColor="bg-teal-600 hover:bg-teal-700"
            textColor="white-text"
            className="px-6 py-2 rounded-lg font-medium flex items-center gap-2 transition-colors"
            title="Upgrade Now"
          >
            Upgrade Now
            <span>→</span>
          </Button>
        </div>
        <Subscription userType="individual" />
        {showUpgradeModal && (
          <div className="fixed inset-0 bg-[#121112c9] flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg max-w-xl w-full p-6 relative">
              {/* Modal Header */}
              <div className="flex items-center gap-3 mb-6">
                <Button
                  onClick={() => setShowUpgradeModal(false)}
                  className="flex items-center gap-2 text-gray-600 hover:text-gray-800"
                  title="Back"
                >
                  <FiArrowLeft className="w-4 h-4" />
                  <span>Back</span>
                </Button>
              </div>

              <h2 className="text-xl font-semibold text-center mb-6">
                Upgrade to get more out of
                <br />
                your subscription
              </h2>

              {/* Features in Modal */}
              <div className="space-y-3 mb-6 bg-gray-50 rounded-lg p-4">
                {features.map((feature, index) => (
                  <div key={index} className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <feature.icon className="w-4 h-4 text-teal-600" />
                      <span className="text-sm">{feature.text}</span>
                    </div>
                    <FiCheck className="w-4 h-4 text-teal-600" />
                  </div>
                ))}
              </div>

              {/* Current Plan and Upgrade Options */}
              <div className="grid grid-cols-2 gap-3 mb-6">
                <div className="border rounded-lg p-3">
                  <p className="text-xs text-gray-500 mb-1">CURRENT PLAN</p>
                  <p className="font-semibold">Standard</p>
                  <p className="text-sm text-gray-600">₹ 1050/Month</p>
                </div>
                <div className="border-2 border-teal-500 rounded-lg p-3">
                  <p className="text-xs text-gray-500 mb-1">UPGRADE TO</p>
                  <p className="font-semibold">Economic Plan</p>
                  <p className="text-sm text-gray-600">₹ 1450/Month</p>
                </div>
              </div>

              {/* Payment Summary */}
              <div className="text-center mb-6">
                <p className="text-lg font-semibold">Your pay</p>
                <p className="text-xl font-bold">
                  ₹ 450 <span className="text-gray-400 line-through">₹ 1450</span>
                </p>
              </div>

              {/* Action Button */}
              <Button
                className="w-full bg-teal-600 hover:bg-teal-700 white-text py-3 rounded-lg font-medium flex items-center justify-center gap-2 transition-colors"
                title="Upgrade"
              >
                Button text
                <span>→</span>
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default RefSubscription;
