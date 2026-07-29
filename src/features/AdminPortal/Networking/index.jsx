import React, { useState } from 'react';
import { FiUsers, FiMessageSquare, FiGlobe, FiShield } from 'react-icons/fi';
import ConnectionsTab from './ConnectionsTab';
import ConversationsTab from './ConversationsTab';
import CommunityFeedTab from './CommunityFeedTab';
import CommunityModeration from '../Community/CommunityModeration';
import AdminPortalHeader from '../../../components/AdminPortalHeader';

const AdminNetworkingHub = () => {
  const [activeTab, setActiveTab] = useState('connections');

  const tabs = [
    { id: 'connections', label: 'Connections', icon: <FiUsers className="w-4 h-4" /> },
    { id: 'conversations', label: 'Conversations', icon: <FiMessageSquare className="w-4 h-4" /> },
    { id: 'community', label: 'Community Feed', icon: <FiGlobe className="w-4 h-4" /> },
    { id: 'moderation', label: 'Moderation Metrics', icon: <FiShield className="w-4 h-4" /> },
  ];

  return (
    <div>
      <AdminPortalHeader title="Networking Management" />
      <div className="p-6 max-w-7xl mx-auto">
      <div className="mb-6">
        <p className="text-gray-600 mt-1">Audit and manage platform connections, conversations, and community posts.</p>
      </div>

      <div className="border-b border-gray-200 mb-6">
        <nav className="-mb-px flex space-x-8" aria-label="Tabs">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`
                whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm flex items-center gap-2 transition-colors
                ${activeTab === tab.id
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }
              `}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      <div className="mt-4">
        {activeTab === 'connections' && <ConnectionsTab />}
        {activeTab === 'conversations' && <ConversationsTab />}
        {activeTab === 'community' && <CommunityFeedTab />}
        {activeTab === 'moderation' && <CommunityModeration />}
      </div>
      </div>
    </div>
  );
};

export default AdminNetworkingHub;
