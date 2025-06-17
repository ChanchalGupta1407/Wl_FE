import React, { useState } from 'react';
// import { Check, Wifi, Coffee, Droplets, Tag, Zap, Monitor, X, ArrowLeft } from 'lucide-react';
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


export default function Subscription() {
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);

  const features = [
    { icon: FiWifi, text: "Free Wi-Fi", standard: true, economic: true, advance: true },
    { icon: FiDroplet, text: "200ml Mineral Water Bottle", standard: true, economic: true, advance: true },
    { icon: FiTag, text: "10% discount on additional days", standard: false, economic: true, advance: false },
    { icon: FiCoffee, text: "Free Hot Coffee", standard: false, economic: true, advance: false },
    { icon: FiMonitor, text: "Free AC", standard: true, economic: true, advance: true },
    { icon: FiZap, text: "Charging Plug", standard: true, economic: true, advance: true }
  ];

  return (
    <div className="">
      {/* Main Subscription Page */}
      <div className="">
        {/* Header */}
        <div className="flex justify-end mb-8">
          <button 
            onClick={() => setShowUpgradeModal(true)}
            className="bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-lg font-medium flex items-center gap-2 transition-colors"
          >
            Upgrade Now
            <span>→</span>
          </button>
        </div>

        {/* Plan Selection */}
        <div className="bg-white rounded-lg shadow-sm border overflow-hidden">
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
              <p className="text-gray-600">₹ 1050</p>
            </div>
            <div className="p-4 text-center border-r bg-green-50">
              <h3 className="font-semibold text-lg mb-1">Economic</h3>
              <p className="text-xs text-green-600 mb-1">(Recommended)</p>
              <p className="text-gray-600">₹ 1450</p>
            </div>
            <div className="p-4 text-center">
              <h3 className="font-semibold text-lg mb-1">Advance</h3>
              <p className="text-gray-600">₹ 1850</p>
            </div>
          </div>

          {/* Features List */}
          {features.map((feature, index) => (
            <div key={index} className="grid grid-cols-4 border-b last:border-b-0">
              <div className="p-4 flex items-center gap-3 bg-gray-50">
                <feature.icon className="w-5 h-5 text-gray-600" />
                <span className="font-medium">{feature.text}</span>
              </div>
              <div className="p-4 text-center border-l border-r flex items-center justify-center">
                {feature.standard ? (
                  <FiCheck className="w-5 h-5 text-green-600" />
                ) : (
                  <span className="text-gray-400">••••</span>
                )}
              </div>
              <div className="p-4 text-center border-r flex items-center justify-center bg-green-50">
                {feature.economic ? (
                  <FiCheck className="w-5 h-5 text-green-600" />
                ) : (
                  <span className="text-gray-400">••••</span>
                )}
              </div>
              <div className="p-4 text-center flex items-center justify-center">
                {feature.advance ? (
                  <FiCheck className="w-5 h-5 text-green-600" />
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
              <button className="bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-lg font-medium flex items-center gap-2 mx-auto transition-colors">
                Join Now
                <span>→</span>
              </button>
            </div>
            <div className="p-4 text-center border-r bg-green-50">
              <button className="bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-lg font-medium flex items-center gap-2 mx-auto transition-colors">
                Join Now
                <span>→</span>
              </button>
            </div>
            <div className="p-4 text-center">
              <button className="bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-lg font-medium flex items-center gap-2 mx-auto transition-colors">
                Join Now
                <span>→</span>
              </button>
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
              Upgrade to get more out of<br />your subscription
            </h2>

            {/* Features in Modal */}
            <div className="space-y-3 mb-6 bg-gray-50 rounded-lg p-4">
              {features.map((feature, index) => (
                <div key={index} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <feature.icon className="w-4 h-4 text-gray-600" />
                    <span className="text-sm">{feature.text}</span>
                  </div>
                  <FiCheck className="w-4 h-4 text-green-600" />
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
              <div className="border-2 border-green-500 rounded-lg p-3">
                <p className="text-xs text-gray-500 mb-1">UPGRADE TO</p>
                <p className="font-semibold">Economic Plan</p>
                <p className="text-sm text-gray-600">₹ 1450/Month</p>
              </div>
            </div>

            {/* Payment Summary */}
            <div className="text-center mb-6">
              <p className="text-lg font-semibold">Your pay</p>
              <p className="text-xl font-bold">₹ 450 <span className="text-gray-400 line-through">₹ 1450</span></p>
            </div>

            {/* Action Button */}
            <button className="w-full bg-green-600 hover:bg-green-700 text-white py-3 rounded-lg font-medium flex items-center justify-center gap-2 transition-colors">
              Button text
              <span>→</span>
            </button>
          </div>
        </div>
      )}

      {/* Sidebar (visible in modal background) */}
      {showUpgradeModal && (
        <div className="fixed left-0 top-0 h-full w-64 bg-gray-800 text-white p-4 z-40">
          <div className="flex items-center gap-2 mb-8">
            <FiX className="w-6 h-6" />
            <span className="font-semibold">WorkLeisure</span>
          </div>
          <nav className="space-y-2">
            <div className="text-sm text-green-400 py-2">Dashboard</div>
            <div className="text-sm text-gray-300 py-2">My Referrals</div>
            <div className="text-sm text-gray-300 py-2">Subscriptions</div>
            <div className="text-sm text-gray-300 py-2">Wallet</div>
          </nav>
          <div className="absolute bottom-4 left-4">
            <div className="text-sm text-gray-400">Logout</div>
          </div>
        </div>
      )}
    </div>
  );
}

