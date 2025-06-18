import React, { useState } from "react";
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
} from "react-icons/fi";
import { Link } from "react-router-dom";

export default function Subscription() {
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState(null); // Initialize selectedPlan with null or a default plan ID

  const features = [
    {
      icon: FiWifi,
      text: "Free Wi-Fi",
      standard: true,
      economic: true,
      advance: true,
    },
    {
      icon: FiDroplet,
      text: "200ml Mineral Water Bottle",
      standard: true,
      economic: true,
      advance: true,
    },
    {
      icon: FiTag,
      text: "10% discount on additional days",
      standard: false,
      economic: true,
      advance: false,
    },
    {
      icon: FiCoffee,
      text: "Free Hot Coffee",
      standard: false,
      economic: true,
      advance: false,
    },
    {
      icon: FiMonitor,
      text: "Free AC",
      standard: true,
      economic: true,
      advance: true,
    },
    {
      icon: FiZap,
      text: "Charging Plug",
      standard: true,
      economic: true,
      advance: true,
    },
  ];

  const plans = [
    {
      id: "standard",
      name: "Standard",
      price: "₹ 1050",
      recommended: false,
    },
    {
      id: "economic",
      name: "Economic",
      price: "₹ 1450",
      recommended: true,
    },
    {
      id: "advance",
      name: "Advance",
      price: "₹ 1850",
      recommended: false,
    },
  ];

  return (
    <div className="">
      {/* Main Subscription Page */}
      <div className="">
        {/* Header */}
        {/* <div className="flex justify-end mb-8">
          <button
            onClick={() => setShowUpgradeModal(true)}
            className="bg-teal-600 hover:bg-teal-700 text-white px-6 py-2 rounded-lg font-medium flex items-center gap-2 transition-colors"
          >
            Upgrade Now
            <span>→</span>
          </button>
        </div> */}

        {/* Mobile Plan Selection */}
        <div className="lg:hidden space-y-4 mb-6">
          <div className="bg-white rounded-lg p-4 shadow-sm border">
            <div className="flex flex-col gap-3">
              <h3 className="font-semibold text-lg mb-2">Select Plan Type</h3>
              <div className="flex flex-wrap gap-3">
                <label className="flex items-center gap-2">
                  <input type="checkbox" defaultChecked className="rounded" />
                  <span className="font-medium text-sm">Startups</span>
                </label>
                <label className="flex items-center gap-2">
                  <input type="checkbox" className="rounded" />
                  <span className="font-medium text-sm">Individual</span>
                </label>
                <label className="flex items-center gap-2">
                  <input type="checkbox" className="rounded" />
                  <span className="font-medium text-sm">Teams</span>
                </label>
              </div>
            </div>
          </div>

          {/* Mobile Plan Cards */}
          <div className="space-y-3">
            {plans.map((plan) => (
              <div
                key={plan.id}
                className={`bg-white rounded-lg border-2 p-4 cursor-pointer transition-all ${
                  selectedPlan === plan.id
                    ? "border-teal-500 bg-teal-50"
                    : "border-gray-200 hover:border-gray-300"
                }`}
                onClick={() => setSelectedPlan(plan.id)}
              >
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <h3 className="font-semibold text-lg">{plan.name}</h3>
                    {plan.recommended && (
                      <p className="text-xs text-teal-600">(Recommended)</p>
                    )}
                    <p className="text-gray-600">{plan.price}</p>
                  </div>
                  <div
                    className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                      selectedPlan === plan.id
                        ? "border-teal-500 bg-teal-500"
                        : "border-gray-300"
                    }`}
                  >
                    {selectedPlan === plan.id && (
                      <FiCheck className="w-3 h-3 text-white" />
                    )}
                  </div>
                </div>

                {/* Features for selected plan */}
                {selectedPlan === plan.id && (
                  <div className="border-t pt-3 space-y-2">
                    {features.map((feature, index) => {
                      const hasFeature = feature[plan.id];
                      return (
                        <div key={index} className="flex items-center gap-3">
                          <div className="flex items-center justify-center w-5 h-5">
                            {hasFeature ? (
                              <FiCheck className="w-4 h-4 text-teal-600" />
                            ) : (
                              <span className="text-gray-400 text-xs">
                                ••••
                              </span>
                            )}
                          </div>
                          <feature.icon className="w-4 h-4 text-teal-600" />
                          <span
                            className={`text-sm ${
                              hasFeature ? "text-gray-900" : "text-gray-400"
                            }`}
                          >
                            {feature.text}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Mobile Join Button */}
          <button className="w-full bg-teal-600 hover:bg-teal-700 text-white py-3 rounded-lg font-medium flex items-center justify-center gap-2 transition-colors">
            Join Now
            <span>→</span>
          </button>
        </div>

        {/* Plan Selection */}
        <div className="hidden lg:block bg-white rounded-lg shadow-sm border overflow-hidden">
          {/* Plan Types Header */}
          <div className="grid grid-cols-4 border-b">
            <div className="p-4 bg-gray-50">
              <div className="flex gap-4 flex-wrap">
                <label className="flex items-center gap-2">
                  <input type="checkbox" checked className="rounded" />
                  <span className="font-medium">Startups</span>
                </label>
                <label className="flex items-center gap-2">
                  <input type="checkbox" className="rounded" />
                  <span className="font-medium">Individual</span>
                </label>
                <label className="flex items-center gap-2">
                  <input type="checkbox" className="rounded" />
                  <span className="font-medium">Teams</span>
                </label>
              </div>
            </div>
            <div className="p-4 text-center border-l border-r">
              <h3 className="font-semibold text-lg mb-1">Standard</h3>
              {/* <p className="text-gray-600">₹ 1050</p> */}
              <span className="text-4xl font-bold text-gray-900">₹ 1050</span>
              <span className="text-gray-500">/month</span>
            </div>
            <div className="p-4 text-center border-r bg-teal-50">
              <div>
                <h3 className="font-semibold text-lg mb-1">Economic</h3>
                {/* <p className="text-xs text-teal-600 mb-1">(Recommended)</p> */}

                <span className=" bg-teal-500 text-white px-4 py-1 rounded-full text-xs font-semibold">
                  Recommended
                </span>
              </div>
              {/* <p className="text-gray-600">₹ 1450</p> */}
              <span className="text-4xl font-bold text-gray-900">₹ 1450</span>
              <span className="text-gray-500">/month</span>
            </div>
            <div className="p-4 text-center">
              <h3 className="font-semibold text-lg mb-1">Advance</h3>
              {/* <p className="text-gray-600">₹ 1850</p> */}
              <span className="text-4xl font-bold text-gray-900">₹ 1850</span>
              <span className="text-gray-500">/month</span>
            </div>
          </div>

          {/* Features List */}
          {features.map((feature, index) => (
            <div
              key={index}
              className="grid grid-cols-4 border-b last:border-b-0"
            >
              <div className="p-4 flex items-center gap-3 bg-gray-50">
                <feature.icon className="w-5 h-5 text-teal-600" />
                <span className="font-medium">{feature.text}</span>
              </div>
              <div className="p-4 text-center border-l border-r flex items-center justify-center">
                {feature.standard ? (
                  <FiCheck className="w-5 h-5 text-teal-600" />
                ) : (
                  <span className="text-gray-400">••••</span>
                )}
              </div>
              <div className="p-4 text-center border-r flex items-center justify-center bg-teal-50">
                {feature.economic ? (
                  <FiCheck className="w-5 h-5 text-teal-600" />
                ) : (
                  <span className="text-gray-400">••••</span>
                )}
              </div>
              <div className="p-4 text-center flex items-center justify-center">
                {feature.advance ? (
                  <FiCheck className="w-5 h-5 text-teal-600" />
                ) : (
                  <span className="text-gray-400">••••</span>
                )}
              </div>
            </div>
          ))}

          {/* Action Buttons */}
          <div className="grid grid-cols-4">
            <div className="p-4 bg-gray-50"></div>
            <div className="p-4 text-center border-l border-r">
              <Link to="/register">
                <button className="bg-teal-600 hover:bg-teal-700 text-white px-6 py-2 rounded-lg font-medium flex items-center gap-2 mx-auto transition-colors">
                  Join Now
                  <span>→</span>
                </button>
              </Link>
            </div>
            <div className="p-4 text-center border-r bg-teal-50">
              <Link to="/register">
                <button className="bg-teal-600 hover:bg-teal-700 text-white px-6 py-2 rounded-lg font-medium flex items-center gap-2 mx-auto transition-colors">
                  Join Now
                  <span>→</span>
                </button>
              </Link>
            </div>
            <div className="p-4 text-center">
              <Link to="/register">
                <button className="bg-teal-600 hover:bg-teal-700 text-white px-6 py-2 rounded-lg font-medium flex items-center gap-2 mx-auto transition-colors">
                  Join Now
                  <span>→</span>
                </button>
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Upgrade Modal */}
      {showUpgradeModal && (
        <div className="fixed inset-0 bg-[#121112c9] flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-xl w-full p-6 relative">
            {/* Modal Header */}
            <div className="flex items-center gap-3 mb-6">
              <button
                onClick={() => setShowUpgradeModal(false)}
                className="flex items-center gap-2 text-gray-600 hover:text-gray-800"
              >
                <FiArrowLeft className="w-4 h-4" />
                <span>Back</span>
              </button>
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
            <button className="w-full bg-teal-600 hover:bg-teal-700 text-white py-3 rounded-lg font-medium flex items-center justify-center gap-2 transition-colors">
              Button text
              <span>→</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
