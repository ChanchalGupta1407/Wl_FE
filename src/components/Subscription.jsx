import React, { useState, useEffect } from 'react';
import {
  Check,
  Tag,
  Zap,
  Monitor,
  ArrowLeft,
  Star,
  Shield,
  CreditCard,
  Lock,
  TrendingUp,
  Users,
  Gift,
  X,
} from 'lucide-react';

export default function Subscription() {
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);
  const [hoveredPlan, setHoveredPlan] = useState(null);
  const [currentSubscription, setCurrentSubscription] = useState({
    planId: 'economic',
    expiryDate: '2026-12-15',
    isActive: true,
  });

  // Features with enhanced descriptions
  const features = [
    {
      icon: Tag,
      text: 'In App Promotion',
      desc: 'Boost visibility with targeted campaigns',
      standard: false,
      economic: false,
      advance: true,
    },
    {
      icon: Monitor,
      text: 'Digital Marketing',
      desc: 'Multi-channel marketing automation',
      standard: false,
      economic: false,
      advance: true,
    },
    {
      icon: Zap,
      text: 'AI Analytics & Reporting',
      desc: 'Smart insights and predictive analysis',
      standard: false,
      economic: false,
      advance: true,
    },
    {
      icon: Check,
      text: 'GST Invoicing',
      desc: 'Automated tax-compliant billing',
      standard: false,
      economic: true,
      advance: true,
    },
  ];

  // Enhanced plans with more details
  const plans = [
    {
      id: 'standard',
      name: 'Standard',
      price: '₹1,050',
      originalPrice: '₹1,200',
      period: '/month',
      desc: 'Perfect for getting started',
      recommended: false,
      popular: false,
      color: 'from-green-300 to-green-400',
      savings: 'Save ₹150',
      features: ['Basic Analytics', 'Email Support', '5 Team Members', 'GST Invoicing'],
    },
    {
      id: 'economic',
      name: 'Economic',
      price: '₹1,450',
      originalPrice: '₹1,900',
      period: '/month',
      desc: 'Most popular for growing businesses',
      recommended: true,
      popular: true,
      color: 'from-emerald-500 to-teal-600',
      savings: 'Save ₹450',
      badge: 'BEST VALUE',
      features: ['Advanced Analytics', 'Priority Support', 'GST Invoicing'],
    },
    {
      id: 'advance',
      name: 'Advance',
      price: '₹1,850',
      originalPrice: '₹2,300',
      period: '/month',
      desc: 'Enterprise-grade tools for scaling',
      recommended: false,
      popular: false,
      color: 'from-green-700 to-green-800',
      savings: 'Save ₹450',
      features: [
        'Full Analytics Suite',
        'Dedicated Manager',
        'In App Promotion',
        'Digital Marketing',
        'GST Invoicing',
      ],
    },
  ];

  const resetModal = () => {
    setShowUpgradeModal(false);
    setCurrentStep(1);
    setSelectedPlan(null);
    setIsProcessing(false);
  };

  // Get current plan details
  const getCurrentPlan = () => {
    return plans.find((plan) => plan.id === currentSubscription.planId) || plans[1];
  };

  // Check if expiry is near (within 7 days)
  const isExpiryNear = () => {
    const expiryDate = new Date(currentSubscription.expiryDate);
    const today = new Date();
    const diffTime = expiryDate - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays <= 7;
  };

  // Get days until expiry
  const getDaysUntilExpiry = () => {
    const expiryDate = new Date(currentSubscription.expiryDate);
    const today = new Date();
    const diffTime = expiryDate - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 p-4 md:p-8">
      {/* Hero Section */}
      <div className="text-center mb-12">
        <div className="inline-flex items-center gap-2 bg-gradient-to-r from-blue-100 to-purple-100 px-4 py-2 rounded-full text-sm font-medium text-gray-700 mb-4">
          <Star className="w-4 h-4 text-yellow-500" />
          Trusted by 10,000+ businesses
        </div>
        <h1 className="text-4xl md:text-6xl font-bold bg-gradient-to-r from-gray-900 via-blue-900 to-purple-900 bg-clip-text text-transparent mb-4">
          Choose Your Perfect Plan
        </h1>
        <p className="text-xl text-gray-600 max-w-2xl mx-auto">
          Scale your business with our powerful tools and dedicated support
        </p>
      </div>

      {/* Current Subscription Card */}
      {currentSubscription.isActive && (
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
                  className={`bg-gradient-to-r ${getCurrentPlan().color} text-white px-6 py-2 rounded-full text-sm font-bold shadow-lg flex items-center gap-2`}
                >
                  <div className="w-2 h-2 bg-white rounded-full animate-pulse"></div>
                  ACTIVE PLAN
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-8 mt-4">
                {/* Plan Details */}
                <div>
                  <h3 className="text-3xl font-bold text-gray-900 mb-2">{getCurrentPlan().name}</h3>
                  <p className="text-gray-600 mb-4">{getCurrentPlan().desc}</p>

                  {/* Pricing */}
                  <div className="flex items-center gap-2 mb-6">
                    <span className="text-4xl font-bold text-gray-900">
                      {getCurrentPlan().price}
                    </span>
                    <span className="text-gray-600">{getCurrentPlan().period}</span>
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
                        : `Valid until ${new Date(currentSubscription.expiryDate).toLocaleDateString()}`}
                    </p>
                  </div>
                </div>

                {/* Actions */}
                <div>
                  <div className="space-y-4">
                    {/* Renew Button */}
                    <button
                      onClick={() => {
                        setSelectedPlan(getCurrentPlan());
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
                            (p) => p.id === currentSubscription.planId,
                          );
                          const planIndex = plans.findIndex((p) => p.id === plan.id);
                          return planIndex > currentIndex;
                        })
                        .map((upgradePlan) => (
                          <button
                            key={upgradePlan.id}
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
                        {getCurrentPlan()
                          .features.slice(0, 3)
                          .map((feature, idx) => (
                            <div key={idx} className="flex items-center gap-2">
                              <div
                                className={`w-4 h-4 rounded-full bg-gradient-to-r ${getCurrentPlan().color} flex items-center justify-center`}
                              >
                                <Check className="w-2.5 h-2.5 text-white" />
                              </div>
                              <span className="text-sm text-gray-700">{feature}</span>
                            </div>
                          ))}
                        {getCurrentPlan().features.length > 3 && (
                          <div className="text-xs text-gray-500 ml-6">
                            +{getCurrentPlan().features.length - 3} more features
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Pricing Cards */}
      <div className="max-w-6xl mx-auto mb-12">
        <h2 className="text-2xl font-bold text-gray-900 mb-8 text-center">All Available Plans</h2>
        <div className="max-w-6xl mx-auto grid gap-8 md:grid-cols-3 mb-12">
          {plans.map((plan, index) => (
            <div
              key={plan.id}
              className={`relative group cursor-pointer transition-all duration-500 transform hover:scale-105 ${
                hoveredPlan === plan.id ? 'z-10' : ''
              }`}
              onMouseEnter={() => setHoveredPlan(plan.id)}
              onMouseLeave={() => setHoveredPlan(null)}
            >
              {/* Glowing background effect */}
              <div
                className={`absolute inset-0 rounded-3xl bg-gradient-to-r ${plan.color} opacity-0 group-hover:opacity-20 transition-opacity duration-500 blur-xl`}
              ></div>

              <div
                className={`relative bg-white rounded-3xl p-8 shadow-xl border-2 transition-all duration-500 ${
                  plan.recommended
                    ? 'border-emerald-200 shadow-emerald-100'
                    : 'border-gray-100 group-hover:border-gray-200'
                }`}
              >
                {/* Badge */}
                {plan.badge && (
                  <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                    <div
                      className={`bg-gradient-to-r ${plan.color} text-white px-6 py-2 rounded-full text-sm font-bold shadow-lg`}
                    >
                      {plan.badge}
                    </div>
                  </div>
                )}

                {/* Popular indicator */}
                {plan.popular && (
                  <div className="flex items-center gap-2 mb-4">
                    <div className="flex-1 h-px bg-gradient-to-r from-transparent via-emerald-300 to-transparent"></div>
                    <span className="text-emerald-600 font-medium text-sm flex items-center gap-1">
                      <Users className="w-4 h-4" />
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
                <div className="flex justify-center mb-4">
                  <div className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-sm font-medium">
                    🎉 {plan.savings}
                  </div>
                </div>

                {/* Pricing */}
                <div className="text-center mb-8">
                  <div className="flex items-center justify-center gap-2 mb-2">
                    <span className="text-4xl font-bold text-gray-900">{plan.price}</span>
                    <span className="text-gray-600">{plan.period}</span>
                  </div>
                  <div className="flex items-center justify-center gap-2">
                    <span className="text-lg text-gray-400 line-through">{plan.originalPrice}</span>
                  </div>
                </div>

                {/* Key features */}
                <div className="space-y-3 mb-8">
                  {plan.features.map((feature, idx) => (
                    <div key={idx} className="flex items-center gap-3">
                      <div
                        className={`w-5 h-5 rounded-full bg-gradient-to-r ${plan.color} flex items-center justify-center`}
                      >
                        <Check className="w-3 h-3 text-white" />
                      </div>
                      <span className="text-gray-700">{feature}</span>
                    </div>
                  ))}
                </div>

                {/* CTA Button */}
                <button
                  onClick={() => {
                    setSelectedPlan(plan);
                    setShowUpgradeModal(true);
                  }}
                  className={`w-full py-4 rounded-2xl font-semibold text-lg transition-all duration-300 transform hover:scale-105 focus:outline-none focus:ring-4 ${
                    plan.recommended
                      ? `bg-gradient-to-r ${plan.color} text-white shadow-lg hover:shadow-xl focus:ring-emerald-200`
                      : `border-2 border-gray-200 text-gray-700 hover:border-gray-300 bg-white hover:bg-gray-50 focus:ring-gray-200`
                  }`}
                >
                  {plan.recommended ? '🚀 Get Started Now' : 'Choose Plan'}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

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
                    <ArrowLeft className="w-5 h-5" /> Back
                  </button>
                  <button
                    onClick={resetModal}
                    className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {/* Plan Summary */}
                <div className="text-center mb-8">
                  <div
                    className={`w-20 h-20 rounded-full bg-gradient-to-r ${selectedPlan.color} mx-auto mb-4 flex items-center justify-center`}
                  >
                    <Gift className="w-8 h-8 text-white" />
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
                      <div className="text-2xl font-bold text-gray-900">
                        {selectedPlan.price}
                        {selectedPlan.period}
                      </div>
                      <div className="text-gray-400 line-through">{selectedPlan.originalPrice}</div>
                    </div>
                  </div>
                  <div className="border-t border-gray-200 pt-4">
                    <div className="flex justify-between items-center">
                      <span className="text-lg font-semibold text-gray-900">Total Today</span>
                      <span className="text-2xl font-bold text-green-600">
                        {selectedPlan.price}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 mt-2">
                      ✨ {selectedPlan.savings} limited time offer
                    </p>
                  </div>
                </div>

                {/* Features included */}
                <div className="mb-8">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">What's included:</h3>
                  <div className="grid gap-3">
                    {features
                      .filter((feature) => feature[selectedPlan.id]) // Only features included in the selected plan
                      .map((feature, index) => (
                        <div
                          key={index}
                          className="flex items-center gap-4 p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors"
                        >
                          <div
                            className={`w-10 h-10 rounded-xl bg-gradient-to-r ${selectedPlan.color} flex items-center justify-center`}
                          >
                            <feature.icon className="w-5 h-5 text-white" />
                          </div>
                          <div>
                            <div className="font-medium text-gray-900">{feature.text}</div>
                            <div className="text-sm text-gray-600">{feature.desc}</div>
                          </div>
                          <Check className="w-5 h-5 text-green-500 ml-auto" />
                        </div>
                      ))}
                  </div>
                </div>

                <button
                  onClick={resetModal}
                  className={`w-full py-4 rounded-2xl font-semibold text-lg bg-gradient-to-r ${selectedPlan.color} text-white shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105`}
                >
                  Upgrade Now ✨
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Trust indicators */}
      <div className="text-center text-gray-500 text-sm">
        <div className="flex justify-center items-center gap-8 flex-wrap">
          <div className="flex items-center gap-2">
            <Shield className="w-4 h-4" />
            <span>30-day money back guarantee</span>
          </div>
          <div className="flex items-center gap-2">
            <Lock className="w-4 h-4" />
            <span>SSL secured payments</span>
          </div>
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4" />
            <span>Join 10,000+ happy customers</span>
          </div>
        </div>
      </div>

      {/* Custom animations */}
      <style jsx>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
          }
          to {
            opacity: 1;
          }
        }
        @keyframes slideUp {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-fadeIn {
          animation: fadeIn 0.3s ease-out;
        }
        .animate-slideUp {
          animation: slideUp 0.4s ease-out;
        }
      `}</style>
    </div>
  );
}
