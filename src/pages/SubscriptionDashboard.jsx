import React, { useState } from 'react';
import Subscription from '../components/Subscription';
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
import DashboardHeader from '../components/DashboardHeader';
import Button from '../components/common/Button';

function SubscriptionDashboard() {
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);

  const features = [
    { icon: FiWifi, text: 'Free Wi-Fi' },
    { icon: FiDroplet, text: '200ml Mineral Water Bottle' },
    { icon: FiTag, text: '10% discount on additional days' },
    { icon: FiCoffee, text: 'Free Hot Coffee' },
    { icon: FiMonitor, text: 'Free AC' },
    { icon: FiZap, text: 'Charging Plug' },
  ];

  return (
    <div>
      <DashboardHeader title="My Subscription" />
      <div className="p-6">
        <Subscription userType="entity" />

        {showUpgradeModal && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fadeIn">
            <div className="bg-white/90 backdrop-blur-md rounded-3xl shadow-2xl max-w-3xl w-full p-10 relative transform animate-scaleIn border border-white/20">
              {/* Modal Header */}
              <div className="flex items-center justify-between mb-8">
                <Button
                  onClick={() => setShowUpgradeModal(false)}
                  className="flex items-center gap-2 text-gray-500 hover:text-gray-800 transition-colors"
                  title="Back"
                >
                  <FiArrowLeft className="w-5 h-5" />
                  <span>Back</span>
                </Button>
                <h2 className="text-3xl font-extrabold bg-gradient-to-r from-green-600 to-teal-500 bg-clip-text text-transparent">
                  Upgrade Your Experience 🚀
                </h2>
              </div>

              {/* Features */}
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-10">
                {features.map((feature, index) => (
                  <div
                    key={index}
                    className="flex items-center gap-3 bg-white rounded-xl p-3 shadow-md hover:shadow-lg transition-transform hover:scale-105"
                  >
                    <div className="p-2 bg-green-100 rounded-full">
                      <feature.icon className="w-5 h-5 text-green-600" />
                    </div>
                    <span className="text-sm font-medium text-gray-700">{feature.text}</span>
                    <FiCheck className="w-4 h-4 text-green-500 ml-auto" />
                  </div>
                ))}
              </div>

              {/* Plan Comparison */}
              <div className="grid grid-cols-3 gap-6 mb-10">
                <div className="border rounded-2xl p-5 bg-gray-50 text-center shadow-inner">
                  <p className="text-xs text-gray-500 mb-1">CURRENT PLAN</p>
                  <h3 className="font-bold text-gray-800 text-lg">Standard</h3>
                  <p className="text-sm text-gray-600">₹ 1050/Month</p>
                </div>
                <div className="border-2 border-green-500 rounded-2xl p-5 bg-gradient-to-b from-green-50 to-white text-center shadow-lg scale-105">
                  <p className="text-xs text-green-600 mb-1 font-semibold">UPGRADE TO</p>
                  <h3 className="font-bold text-gray-800 text-lg">Economic</h3>
                  <p className="text-sm text-gray-600">₹ 1450/Month</p>
                </div>
                <div className="border rounded-2xl p-5 bg-gray-50 text-center shadow-inner">
                  <p className="text-xs text-gray-500 mb-1">NEXT LEVEL</p>
                  <h3 className="font-bold text-gray-800 text-lg">Advance</h3>
                  <p className="text-sm text-gray-600">₹ 1850/Month</p>
                </div>
              </div>

              {/* Payment Summary */}
              <div className="text-center mb-10">
                <p className="text-lg font-medium text-gray-700">You Pay Only</p>
                <p className="text-4xl font-extrabold text-green-600 mt-1">
                  ₹ 450 <span className="text-gray-400 line-through text-xl ml-2">₹ 1450</span>
                </p>
                <p className="text-sm text-gray-500 mt-2">*Limited time upgrade discount applied</p>
              </div>

              {/* CTA */}
              <Button
                className="w-full bg-gradient-to-r from-green-600 to-teal-500 hover:from-green-700 hover:to-teal-600 white-text py-4 rounded-2xl font-bold text-lg flex items-center justify-center gap-2 shadow-xl hover:shadow-2xl transition-transform hover:scale-105"
                title="Confirm Upgrade"
              >
                Confirm Upgrade
                <span className="text-xl">→</span>
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default SubscriptionDashboard;
