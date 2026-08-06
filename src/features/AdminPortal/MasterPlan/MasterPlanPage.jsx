import React, { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import AdminPortalHeader from '../../../components/AdminPortalHeader';
import PlanManagementPage from '../PlanManagement/PlanManagementPage';
import AdminSubscriptionManagement from '../Subscription/AdminSubscriptionManagement';
import WalletIcon from '@deotech-solutions/icon-library/src/icons/Wallet.js';
import CreditCardIcon from '@deotech-solutions/icon-library/src/icons/CreditCard.js';

const RawIcon = ({ src, className }) => (
  <span className={className} style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
    <img src={src} alt="" loading="lazy" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
  </span>
);

const VALID_TABS = ['subscription-plans', 'subscribed-users'];

const MasterPlanPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = searchParams.get('tab');
  const [activeTab, setActiveTab] = useState(
    VALID_TABS.includes(initialTab) ? initialTab : 'subscription-plans'
  );

  const handleTabChange = (tabId) => {
    setActiveTab(tabId);
    setSearchParams({ tab: tabId });
  };

  const tabs = [
    { id: 'subscription-plans', label: 'Subscription Plans', icon: WalletIcon },
    { id: 'subscribed-users', label: 'Subscribed Users', icon: CreditCardIcon },
  ];

  return (
    <div className="w-full min-h-screen bg-gray-50 flex flex-col">
      <AdminPortalHeader title="Master Plan" />
      
      <div className="flex-1 p-4 md:p-6 lg:p-8 max-w-[1600px] mx-auto w-full">
        <div className="flex flex-col lg:flex-row gap-6">
          {/* Inner Sidebar Navigation */}
          <div className="w-full lg:w-64 flex-shrink-0">
            <div className="bg-white rounded-xl shadow border border-gray-100 p-3 overflow-hidden">
              <nav className="flex lg:flex-col gap-1 overflow-x-auto pb-2 lg:pb-0 hide-scrollbar">
                {tabs.map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => handleTabChange(tab.id)}
                    className={`flex items-center justify-between px-4 py-3 rounded-lg text-sm font-medium transition-colors whitespace-nowrap lg:whitespace-normal ${
                      activeTab === tab.id
                        ? 'bg-teal-50 text-teal-700'
                        : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <RawIcon src={tab.icon} className={`w-8 h-8 transition-opacity ${activeTab === tab.id ? 'opacity-100' : 'opacity-70'}`} />
                      {tab.label}
                    </div>
                  </button>
                ))}
              </nav>
            </div>
          </div>

          {/* Main Content Area */}
          <div className="flex-1 min-w-0 bg-white rounded-xl shadow border border-gray-100 overflow-hidden flex flex-col">
            <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
              <h2 className="text-lg font-semibold text-gray-800">
                {tabs.find(t => t.id === activeTab)?.label}
              </h2>
            </div>
            
            <div className="flex-1">
              {activeTab === 'subscription-plans' && (
                <PlanManagementPage isEmbedded={true} />
              )}
              {activeTab === 'subscribed-users' && (
                <AdminSubscriptionManagement isEmbedded={true} />
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MasterPlanPage;
