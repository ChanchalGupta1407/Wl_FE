import React, { useState, useEffect } from 'react';
import {
  useGetAdminPaymentTransactionsQuery,
  useGetAdminWalletTransactionsQuery,
  useIssueAdminRefundMutation,
  useGetTransactionStatsQuery
} from '../../../store/services/adminApi';
import {
  useGetAllCashoutRequestsQuery,
  useCompleteCashoutMutation,
  useManualSettleCashoutMutation,
  useRejectCashoutMutation,
} from '../../../store/services/walletApi';
import AdminPortalHeader from '../../../components/AdminPortalHeader';
import DataTable from '../../../components/DataTable';
import ConfirmationModal from '../../../components/ConfirmationModal';
import toastService from '../../../utils/toastService';
import Loading from '../../../components/Loading';
import Icon from '../../../components/Icon/Icon';

import CreditCardIcon from '@deotech-solutions/icon-library/src/icons/CreditCard.js';
import WalletIcon from '@deotech-solutions/icon-library/src/icons/Wallet.js';
import CoinsIcon from '@deotech-solutions/icon-library/src/icons/Coins.js';
import RupeeIcon from '@deotech-solutions/icon-library/src/icons/Rupee.js';
import QuestionMarkIcon from '@deotech-solutions/icon-library/src/icons/QuestionMark.js';
import CloseIcon from '@deotech-solutions/icon-library/src/icons/Close.js';
import CheckmarkIcon from '@deotech-solutions/icon-library/src/icons/Checkmark.js';

const RawIcon = ({ src, className }) => (
  <span className={className} style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
    <img src={src} alt="" loading="lazy" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
  </span>
);

const statusColors = {
  pending: 'bg-yellow-100 text-yellow-800',
  completed: 'bg-green-100 text-green-800',
  failed: 'bg-red-100 text-red-800',
  refunded: 'bg-blue-100 text-blue-800',
  payment_captured_booking_failed: 'bg-orange-100 text-orange-800',
  processing: 'bg-purple-100 text-purple-800',
  rejected: 'bg-red-100 text-red-800',
  reversed: 'bg-gray-100 text-gray-800',
};

const paymentStatusOptions = [
  { value: 'pending', label: 'Pending' },
  { value: 'completed', label: 'Completed' },
  { value: 'failed', label: 'Failed' },
  { value: 'refunded', label: 'Refunded' },
  { value: 'payment_captured_booking_failed', label: 'Payment Captured (Booking Failed)' },
];

const paymentTypeOptions = [
  { value: '', label: 'All Types' },
  { value: 'booking', label: 'Booking' },
  { value: 'event_registration', label: 'Event Registration' },
  { value: 'subscription', label: 'Subscription' },
  { value: 'wallet_topup', label: 'Wallet Top-up' },
];

const walletTypeOptions = [
  { value: 'purchase', label: 'Purchase' },
  { value: 'cashout-request', label: 'Cashout Request' },
  { value: 'cashout-complete', label: 'Cashout Complete' },
  { value: 'cashout-reject', label: 'Cashout Reject' },
];

const walletStatusOptions = [
  { value: 'pending', label: 'Pending' },
  { value: 'processing', label: 'Processing' },
  { value: 'completed', label: 'Completed' },
  { value: 'failed', label: 'Failed' },
  { value: 'rejected', label: 'Rejected' },
  { value: 'reversed', label: 'Reversed' },
];

const StatCard = ({ title, value, icon, amountStr }) => (
  <div className="bg-white rounded-xl shadow p-4 flex items-center space-x-4 border border-gray-100">
    <div className="p-3 bg-teal-50 text-teal-600 rounded-lg">
      <RawIcon src={icon} className="w-8 h-8" />
    </div>
    <div>
      <p className="text-sm font-medium text-gray-500">{title}</p>
      <div className="flex items-baseline space-x-2">
        <p className="text-xl font-bold text-gray-800">{value}</p>
        {amountStr && <p className="text-sm font-medium text-teal-600">({amountStr})</p>}
      </div>
    </div>
  </div>
);

const AdminTransactions = () => {
  const [activeTab, setActiveTab] = useState('payments'); // payments, wallets, cashouts, payouts
  
  // Pagination
  const [paymentPage, setPaymentPage] = useState(1);
  const [walletPage, setWalletPage] = useState(1);
  const [cashoutPage, setCashoutPage] = useState(1);
  
  // Filters
  const [paymentFilters, setPaymentFilters] = useState({ status: '', type: '', search: '', startDate: '', endDate: '' });
  const [walletFilters, setWalletFilters] = useState({ status: '', type: '', search: '', startDate: '', endDate: '' });
  
  const [refundModal, setRefundModal] = useState({ isOpen: false, transactionId: null, amount: 0 });
  const [cashoutModal, setCashoutModal] = useState({ isOpen: false, type: null, requestId: null });

  const ITEMS_PER_PAGE = 20;

  // Reset pages when filters change
  useEffect(() => { setPaymentPage(1); }, [paymentFilters]);
  useEffect(() => { setWalletPage(1); }, [walletFilters]);

  // Queries
  const { data: statsData } = useGetTransactionStatsQuery();
  
  const { data: paymentData, isLoading: paymentLoading, refetch: refetchPayments } = useGetAdminPaymentTransactionsQuery({
    page: paymentPage, limit: ITEMS_PER_PAGE, ...paymentFilters,
  });

  const { data: walletData, isLoading: walletLoading } = useGetAdminWalletTransactionsQuery({
    page: walletPage, limit: ITEMS_PER_PAGE, ...walletFilters,
  });

  const { data: cashoutsData, isLoading: cashoutLoading, refetch: refetchCashouts } = useGetAllCashoutRequestsQuery();

  const [issueRefund, { isLoading: refundLoading }] = useIssueAdminRefundMutation();
  const [completeCashout] = useCompleteCashoutMutation();
  const [manualSettleCashout] = useManualSettleCashoutMutation();
  const [rejectCashout] = useRejectCashoutMutation();

  // Refund Logic
  const handleRefund = (row) => {
    setRefundModal({ isOpen: true, transactionId: row._id, amount: row.finalAmount || row.amount });
  };

  const confirmRefund = async () => {
    try {
      await issueRefund({ transactionId: refundModal.transactionId, reason: 'Admin manual refund' }).unwrap();
      toastService.success('Refund initiated successfully');
      refetchPayments();
    } catch (error) {
      toastService.error(error?.data?.message || 'Failed to issue refund');
    } finally {
      setRefundModal({ isOpen: false, transactionId: null, amount: 0 });
    }
  };

  // Cashout Logic
  const handleCashoutAction = (type, id) => {
    setCashoutModal({ isOpen: true, type, requestId: id });
  };

  const confirmCashout = async () => {
    const { type, requestId } = cashoutModal;
    try {
      if (type === 'approve') {
        await completeCashout(requestId).unwrap();
        toastService.success('Cashout request approved successfully');
      } else if (type === 'manual-settle') {
        await manualSettleCashout(requestId).unwrap();
        toastService.success('Cashout request manually settled');
      } else if (type === 'reject') {
        await rejectCashout(requestId).unwrap();
        toastService.success('Cashout request rejected');
      }
      refetchCashouts();
    } catch (error) {
      toastService.error(error?.data?.message || `Failed to ${type} request`);
    } finally {
      setCashoutModal({ isOpen: false, type: null, requestId: null });
    }
  };

  // Stats formatting
  const formatAmount = (paise) => `₹${((paise || 0) / 100).toFixed(2)}`;
  const completedPayments = statsData?.data?.payments?.completed || { count: 0, totalAmount: 0 };
  const totalCashouts = statsData?.data?.wallet?.['cashout-complete'] || { count: 0, totalAmount: 0 };

  // Columns Definitions
  const paymentColumns = [
    {
      label: 'Type',
      field: 'type',
      render: (type) => (
        <span className="px-2 py-1 bg-gray-100 text-gray-800 rounded-full text-xs font-medium capitalize">
          {type?.replace(/_/g, ' ') || 'Booking'}
        </span>
      ),
    },
    {
      label: 'User',
      field: 'user',
      render: (user) => (
        <div>
          <div className="font-medium text-sm">{user?.name || 'N/A'}</div>
          <div className="text-xs text-gray-500">{user?.email || ''}</div>
        </div>
      ),
    },
    {
      label: 'Order / Payment ID',
      field: 'paymentId',
      render: (_, row) => (
        <div>
          <div className="text-xs font-mono text-gray-500" title={row.orderId}>O: {row.orderId ? row.orderId.slice(-10) : 'N/A'}</div>
          <div className="text-xs font-mono" title={row.paymentId}>P: {row.paymentId ? row.paymentId.slice(-10) : 'N/A'}</div>
        </div>
      ),
    },
    {
      label: 'Amount',
      field: 'amount',
      render: (amount, row) => (
        <div>
          <span className="font-semibold text-teal-600">₹{row.finalAmount || amount || 0}</span>
          {row.finalAmount !== undefined && row.finalAmount !== amount && (
            <div className="text-xs text-gray-400 line-through">₹{amount}</div>
          )}
        </div>
      ),
    },
    {
      label: 'Status',
      field: 'status',
      render: (status) => (
        <span className={`px-2 py-1 rounded-full text-xs ${statusColors[status] || 'bg-gray-100 text-gray-800'}`}>
          {status?.replace(/_/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase())}
        </span>
      ),
    },
    {
      label: 'Date',
      field: 'createdAt',
      render: (date) => (
        <div>
          <div className="text-sm">{new Date(date).toLocaleDateString('en-GB')}</div>
          <div className="text-xs text-gray-500">{new Date(date).toLocaleTimeString('en-IN')}</div>
        </div>
      ),
    },
  ];

  const paymentActions = [
    {
      icon: <span className="text-sm font-medium text-red-600">Refund</span>,
      onClick: handleRefund,
      disabled: (row) => row.status === 'refunded' || row.status === 'failed' || !row.paymentId || row.paymentId === 'CREDIT_ONLY',
      tooltip: 'Issue Refund',
    },
  ];

  const walletColumns = [
    {
      label: 'Entity',
      field: 'entityId',
      render: (entity) => entity?.name || entity?.business_name || 'N/A',
    },
    {
      label: 'Amount',
      field: 'amount',
      render: (amount) => <span className="font-semibold text-teal-600">₹{(amount / 100).toFixed(2)}</span>,
    },
    {
      label: 'Type',
      field: 'type',
      render: (type) => (
        <span className={`px-2 py-1 rounded-full text-xs capitalize ${type.includes('cashout') ? 'bg-yellow-100 text-yellow-800' : 'bg-blue-100 text-blue-800'}`}>
          {type?.replace(/-/g, ' ')}
        </span>
      ),
    },
    {
      label: 'Status',
      field: 'status',
      render: (status) => (
        <span className={`px-2 py-1 rounded-full text-xs ${statusColors[status] || 'bg-gray-100 text-gray-800'}`}>
          {status?.charAt(0).toUpperCase() + status?.slice(1)}
        </span>
      ),
    },
    {
      label: 'Date',
      field: 'createdAt',
      render: (date) => new Date(date).toLocaleDateString('en-GB'),
    },
  ];

  const cashoutColumns = [
    {
      key: 'entityId',
      label: 'Entity Name',
      render: (entity) => (entity ? entity.name : 'Unknown Entity'),
    },
    {
      key: 'amount',
      label: 'Amount',
      render: (amount) => (
        <span className="font-semibold text-teal-600">₹{(amount / 100).toFixed(2)}</span>
      ),
    },
    {
      key: 'bankDetails',
      label: 'Bank Details',
      render: (_, row) => {
        const bd = row.entityId?.bankDetails;
        if (!bd) return <span className="text-xs text-gray-500">Not provided</span>;
        return (
          <div className="text-xs">
            <div className="font-medium text-gray-800">{bd.beneficiaryName}</div>
            <div className="text-gray-600">Acc: ••••{bd.accountNumber?.slice(-4) || 'N/A'}</div>
            <div className="text-gray-600">IFSC: {bd.ifsc}</div>
          </div>
        );
      }
    },
    {
      key: 'status',
      label: 'Status',
      render: (status) => (
        <span className={`px-2 py-1 rounded-full text-xs ${status === 'pending' ? 'bg-yellow-100 text-yellow-800' : status === 'completed' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
          {status.charAt(0).toUpperCase() + status.slice(1)}
        </span>
      ),
    },
    {
      key: 'payoutId',
      label: 'Payout Info',
      render: (_, row) => (
        <div className="text-xs font-mono text-gray-600">
          {row.paymentId ? row.paymentId : 'N/A'}
        </div>
      )
    },
    {
      key: 'createdAt',
      label: 'Requested On',
      render: (date) => new Date(date).toLocaleDateString(),
    },
  ];

  const cashoutActions = [
    {
      icon: <span className="text-xs font-medium text-blue-600 border border-blue-600 rounded px-2 py-1 hover:bg-blue-50 transition-colors">Manual Settle</span>,
      onClick: (row) => handleCashoutAction('manual-settle', row._id),
      disabled: (row) => row.status !== 'pending',
      tooltip: 'Manually Settle Cashout',
    },
    {
      icon: <RawIcon src={CheckmarkIcon} className="w-5 h-5 text-green-600" />,
      onClick: (row) => handleCashoutAction('approve', row._id),
      disabled: (row) => row.status !== 'pending',
      tooltip: 'Approve Cashout via API',
    },
    {
      icon: <RawIcon src={CloseIcon} className="w-5 h-5 text-red-600" />,
      onClick: (row) => handleCashoutAction('reject', row._id),
      disabled: (row) => row.status !== 'pending',
      tooltip: 'Reject Cashout',
    },
  ];

  // Helper arrays for cashouts
  const allCashouts = cashoutsData?.data || [];
  const pendingCashouts = allCashouts.filter(r => r.status === 'pending');
  const completedCashouts = allCashouts.filter(r => r.status !== 'pending'); // includes completed, rejected, failed

  // Dynamic View Data
  let currentData = [];
  let currentColumns = [];
  let currentActions = [];
  let isLoadingData = false;
  let currentTotal = 0;
  let pageSetter = null;
  let curPage = 1;
  let currentFilters = [];
  let currentOnReset = () => {};

  if (activeTab === 'payments') {
    currentData = paymentData?.data || [];
    currentColumns = paymentColumns;
    currentActions = paymentActions;
    isLoadingData = paymentLoading;
    currentTotal = paymentData?.pagination?.total || 0;
    pageSetter = setPaymentPage;
    curPage = paymentPage;
    currentFilters = [
      { type: 'text', value: paymentFilters.search, onChange: (v) => setPaymentFilters(f => ({...f, search: v})), placeholder: 'Search ID' },
      { type: 'select', value: paymentFilters.type, onChange: (v) => setPaymentFilters(f => ({...f, type: v})), placeholder: 'All Types', options: paymentTypeOptions },
      { type: 'select', value: paymentFilters.status, onChange: (v) => setPaymentFilters(f => ({...f, status: v})), placeholder: 'All Statuses', options: paymentStatusOptions },
      { type: 'date', value: paymentFilters.startDate, onChange: (v) => setPaymentFilters(f => ({...f, startDate: v})), placeholder: 'Start Date' },
      { type: 'date', value: paymentFilters.endDate, onChange: (v) => setPaymentFilters(f => ({...f, endDate: v})), placeholder: 'End Date' },
    ];
    currentOnReset = () => { setPaymentFilters({status:'', type:'', search:'', startDate:'', endDate:''}); setPaymentPage(1); };
  } else if (activeTab === 'wallets') {
    currentData = walletData?.data || [];
    currentColumns = walletColumns;
    isLoadingData = walletLoading;
    currentTotal = walletData?.pagination?.total || 0;
    pageSetter = setWalletPage;
    curPage = walletPage;
    currentFilters = [
      { type: 'text', value: walletFilters.search, onChange: (v) => setWalletFilters(f => ({...f, search: v})), placeholder: 'Search ID' },
      { type: 'select', value: walletFilters.type, onChange: (v) => setWalletFilters(f => ({...f, type: v})), placeholder: 'All Types', options: walletTypeOptions },
      { type: 'select', value: walletFilters.status, onChange: (v) => setWalletFilters(f => ({...f, status: v})), placeholder: 'All Statuses', options: walletStatusOptions },
      { type: 'date', value: walletFilters.startDate, onChange: (v) => setWalletFilters(f => ({...f, startDate: v})), placeholder: 'Start' },
      { type: 'date', value: walletFilters.endDate, onChange: (v) => setWalletFilters(f => ({...f, endDate: v})), placeholder: 'End' },
    ];
    currentOnReset = () => { setWalletFilters({status:'', type:'', search:'', startDate:'', endDate:''}); setWalletPage(1); };
  } else if (activeTab === 'cashouts') {
    // Client side pagination for cashout requests pending
    const startIndex = (cashoutPage - 1) * ITEMS_PER_PAGE;
    currentData = pendingCashouts.slice(startIndex, startIndex + ITEMS_PER_PAGE);
    currentColumns = cashoutColumns;
    currentActions = cashoutActions;
    isLoadingData = cashoutLoading;
    currentTotal = pendingCashouts.length;
    pageSetter = setCashoutPage;
    curPage = cashoutPage;
  } else if (activeTab === 'payouts') {
    const startIndex = (cashoutPage - 1) * ITEMS_PER_PAGE;
    currentData = completedCashouts.slice(startIndex, startIndex + ITEMS_PER_PAGE);
    currentColumns = cashoutColumns;
    isLoadingData = cashoutLoading;
    currentTotal = completedCashouts.length;
    pageSetter = setCashoutPage;
    curPage = cashoutPage;
  }

  const tabs = [
    { id: 'payments', label: 'Payment Transactions', icon: CreditCardIcon },
    { id: 'wallets', label: 'Wallet Transactions', icon: WalletIcon },
    { id: 'cashouts', label: 'Cashout Requests', badge: pendingCashouts.length, icon: CoinsIcon },
    { id: 'payouts', label: 'Payout History', icon: RupeeIcon },
  ];

  return (
    <div className="w-full min-h-screen bg-gray-50 flex flex-col">
      <AdminPortalHeader title="Finance Dashboard" />
      
      <div className="flex-1 p-4 md:p-6 lg:p-8 max-w-[1600px] mx-auto w-full">
        {/* Top Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <StatCard title="Total Payment Volume" value={`₹${(completedPayments.totalAmount || 0).toFixed(2)}`} amountStr={`${completedPayments.count} txns`} icon={CreditCardIcon} />
          <StatCard title="Total Cashout Volume" value={formatAmount(totalCashouts.totalAmount)} amountStr={`${totalCashouts.count} payouts`} icon={WalletIcon} />
          <StatCard title="Pending Cashouts" value={pendingCashouts.length} icon={QuestionMarkIcon} />
          <StatCard title="Refunded Payments" value={`₹${(statsData?.data?.payments?.refunded?.totalAmount || 0).toFixed(2)}`} amountStr={`${statsData?.data?.payments?.refunded?.count || 0} txns`} icon={CloseIcon} />
        </div>

        <div className="flex flex-col lg:flex-row gap-6">
          {/* Inner Sidebar Navigation */}
          <div className="w-full lg:w-64 flex-shrink-0">
            <div className="bg-white rounded-xl shadow border border-gray-100 p-3 overflow-hidden">
              <nav className="flex lg:flex-col gap-1 overflow-x-auto pb-2 lg:pb-0 hide-scrollbar">
                {tabs.map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => { setActiveTab(tab.id); setCashoutPage(1); }}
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
                    {tab.badge > 0 && (
                      <span className={`ml-2 px-2 py-0.5 rounded-full text-xs font-semibold ${
                        activeTab === tab.id ? 'bg-teal-200 text-teal-800' : 'bg-red-100 text-red-700'
                      }`}>
                        {tab.badge}
                      </span>
                    )}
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
            
            <div className="p-4 flex-1">
              {isLoadingData ? (
                <div className="py-20 flex justify-center"><Loading /></div>
              ) : (
                <DataTable
                  columns={currentColumns}
                  data={currentData}
                  actions={currentActions.length > 0 ? currentActions : undefined}
                  keyField="_id"
                  filters={currentFilters}
                  onResetFilters={currentOnReset}
                  itemsPerPage={ITEMS_PER_PAGE}
                  page={curPage}
                  totalCount={currentTotal}
                  onPageChange={pageSetter}
                  emptyMessage={`No ${activeTab} found.`}
                />
              )}
            </div>
          </div>
        </div>
      </div>

      <ConfirmationModal
        isOpen={refundModal.isOpen}
        onClose={() => setRefundModal({ isOpen: false, transactionId: null, amount: 0 })}
        onConfirm={confirmRefund}
        title="Issue Refund"
        text={`Are you sure you want to refund ₹${refundModal.amount} for this transaction? This action cannot be undone.`}
        isLoading={refundLoading}
      />

      <ConfirmationModal
        isOpen={cashoutModal.isOpen}
        onClose={() => setCashoutModal({ ...cashoutModal, isOpen: false })}
        onConfirm={confirmCashout}
        title={cashoutModal.type === 'approve' ? 'Approve Cashout' : cashoutModal.type === 'manual-settle' ? 'Manual Settle Cashout' : 'Reject Cashout'}
        text={`Are you sure you want to ${cashoutModal.type === 'manual-settle' ? 'manually settle' : cashoutModal.type} this cashout request?`}
      />
    </div>
  );
};

export default AdminTransactions;
