import React, { useState } from 'react';
import {
  useGetWalletBalanceQuery,
  useGetEntityWalletTransactionsQuery,
  useCreateCashoutRequestMutation,
} from '../store/services/walletApi';
import DashboardHeader from '../components/DashboardHeader';
import Loading from '../components/Loading';
import DataTable from '../components/DataTable';
import Icon from '../components/Icon/Icon';
import Button from '../components/common/Button';
import Modal from '../components/Modal';
import toastService from '../utils/toastService';

const fmtINR = (paise) => `₹${((paise || 0) / 100).toFixed(2)}`;
const fmtDate = (d) => new Date(d).toLocaleDateString('en-GB') + ' ' + new Date(d).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });

const StatCard = ({ label, value, sub, icon }) => {
  return (
    <div className="rounded-2xl border bg-white border-gray-100 p-5 flex flex-col gap-1 shadow-sm transition-all hover:shadow-md">
      <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-gray-500">
        <Icon name={icon} className="w-6 h-6 text-teal-600" />
        <span>{label}</span>
      </div>
      <div className="text-2xl font-black mt-1 text-gray-800">{value}</div>
      {sub && <div className="text-xs font-medium text-gray-400 mt-0.5">{sub}</div>}
    </div>
  );
};

const EntityWalletPage = () => {
  const { data: walletData, isLoading: loadingBalance } = useGetWalletBalanceQuery();
  const { data: txData, isLoading: loadingTx } = useGetEntityWalletTransactionsQuery();
  const [createCashoutRequest, { isLoading: isCreatingRequest }] = useCreateCashoutRequestMutation();

  const [filter, setFilter] = useState('');
  const [isCashoutModalOpen, setIsCashoutModalOpen] = useState(false);
  const [cashoutAmount, setCashoutAmount] = useState('');

  const balance = txData?.walletBalance || walletData?.entityWalletBalance || 0;
  const lockedBalance = txData?.lockedBalance || 0;
  const availableBalance = txData?.availableBalance || balance;

  const cashoutFrequency = walletData?.cashoutFrequency || 'Manual';
  const lastCashoutDate = walletData?.lastCashoutDate;
  const transactions = txData?.data || [];

  // Cashout Logic
  let isCashoutDisabled = false;
  let cashoutWarningMessage = '';

  if (cashoutFrequency !== 'Manual' && lastCashoutDate) {
    const now = new Date();
    const lastDate = new Date(lastCashoutDate);
    const diffDays = Math.ceil(Math.abs(now - lastDate) / (1000 * 60 * 60 * 24));

    let requiredDays = 0;
    if (cashoutFrequency === 'Weekly') requiredDays = 7;
    else if (cashoutFrequency === 'Biweekly') requiredDays = 14;
    else if (cashoutFrequency === 'Monthly') requiredDays = 30;

    if (diffDays < requiredDays) {
      isCashoutDisabled = true;
      cashoutWarningMessage = `Available in ${requiredDays - diffDays} days`;
    }
  }

  const handleCashout = async (e) => {
    e.preventDefault();

    if (!cashoutAmount || parseFloat(cashoutAmount) <= 0) {
      toastService.error('Please enter a valid amount');
      return;
    }

    if (parseFloat(cashoutAmount) > (availableBalance / 100)) {
      toastService.error(`Insufficient available balance (Max: ${fmtINR(availableBalance)})`);
      return;
    }

    try {
      await createCashoutRequest(parseFloat(cashoutAmount)).unwrap();
      toastService.success('Cashout request created successfully');
      setIsCashoutModalOpen(false);
      setCashoutAmount('');
    } catch (error) {
      toastService.apiError(error, 'Failed to request cashout');
    }
  };

  // Calculate aggregate stats from transactions
  // Only include completed earnings and deduct completed reversals
  const completedCreditTxs = transactions.filter(
    (t) => (t.type === 'purchase' || t.type === 'event_ticket') && t.status === 'completed'
  );
  const completedReversalTxs = transactions.filter(
    (t) => t.type === 'reversal' && t.status === 'completed'
  );

  const grossEarned = completedCreditTxs.reduce((sum, t) => {
    const rev = t.platformRevenueTransactionId;
    if (rev && typeof rev === 'object') {
      return sum + (rev.grossAmount || 0);
    }
    return sum + (t.amount || 0);
  }, 0);

  const grossReversed = completedReversalTxs.reduce((sum, t) => {
    const rev = t.platformRevenueTransactionId;
    if (rev && typeof rev === 'object') {
      return sum + (rev.reversedGross || rev.grossAmount || 0);
    }
    return sum + (t.amount || 0);
  }, 0);

  const totalGross = Math.max(0, grossEarned - grossReversed);

  const commissionEarned = completedCreditTxs.reduce((sum, t) => {
    const rev = t.platformRevenueTransactionId;
    if (rev && typeof rev === 'object') {
      return sum + (rev.platformCommission || 0);
    }
    return sum;
  }, 0);

  const commissionReversed = completedReversalTxs.reduce((sum, t) => {
    const rev = t.platformRevenueTransactionId;
    if (rev && typeof rev === 'object') {
      return sum + (rev.reversedCommission || 0);
    }
    return sum;
  }, 0);

  const totalCommission = Math.max(0, commissionEarned - commissionReversed);

  const netCredit = completedCreditTxs.reduce((sum, t) => sum + (t.amount || 0), 0);
  const netDebitReversals = completedReversalTxs.reduce((sum, t) => sum + (t.amount || 0), 0);
  const totalNetEarned = Math.max(0, netCredit - netDebitReversals);

  const filtered = transactions.filter((t) => {
    if (!filter) return true;
    if (filter === 'reversal') return t.type === 'reversal';
    return t.type?.includes(filter);
  });

  const columns = [
    {
      key: 'createdAt',
      label: 'Date',
      render: (d) => <span className="text-xs text-gray-500">{fmtDate(d)}</span>,
    },
    {
      key: 'type',
      label: 'Type',
      render: (type, row) => {
        if (type === 'reversal') {
          const rev = row.platformRevenueTransactionId;
          let sourceLabel = 'Cancellation Reversal';
          if (rev && rev.sourceType) {
            const sourceMap = {
              Booking: 'Booking Reversal',
              FoodOrder: 'F&B Reversal',
              QRPayment: 'QR Reversal'
            };
            sourceLabel = sourceMap[rev.sourceType] || sourceLabel;
          }
          return <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-200">{sourceLabel}</span>;
        }

        if (type === 'purchase' || type === 'event_ticket') {
          const rev = row.platformRevenueTransactionId;
          let sourceLabel = 'Booking / F&B / QR';
          if (type === 'event_ticket') {
            sourceLabel = 'Event Ticket';
          } else if (rev && rev.sourceType) {
            const sourceMap = {
              Booking: 'Booking',
              FoodOrder: 'F&B',
              QRPayment: 'QR Code Payment'
            };
            sourceLabel = sourceMap[rev.sourceType] || sourceLabel;
          }
          return <span className={`px-2 py-0.5 rounded-full text-xs font-medium bg-teal-50 text-teal-700`}>{sourceLabel}</span>;
        }

        const cfg = {
          'cashout-request': { label: 'Cashout Requested', cls: 'bg-yellow-50 text-yellow-700' },
          'cashout-complete': { label: 'Cashout Completed', cls: 'bg-green-50 text-green-700' },
          'cashout-reject': { label: 'Cashout Rejected', cls: 'bg-red-50 text-red-700' },
        };
        const c = cfg[type] || { label: type, cls: 'bg-gray-100 text-gray-600' };
        return <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${c.cls}`}>{c.label}</span>;
      },
    },
    {
      key: 'amount',
      label: 'Net Payout',
      render: (amount, row) => {
        const isCredit = row.type === 'purchase' || row.type === 'event_ticket';
        const isReversal = row.type === 'reversal';
        return (
          <span className={`font-bold text-sm ${isCredit ? 'text-green-600' : isReversal ? 'text-rose-600' : 'text-red-500'}`}>
            {isCredit ? '+' : '-'}{fmtINR(Math.abs(amount))}
          </span>
        );
      },
    },
    {
      key: 'platformRevenueTransactionId',
      label: 'Gross Amount',
      render: (rev, row) => {
        if (!rev || typeof rev !== 'object') return <span className="text-xs text-gray-400">—</span>;
        const isReversal = row.type === 'reversal';
        const gross = isReversal ? (rev.reversedGross || rev.grossAmount || 0) : (rev.grossAmount || 0);
        return (
          <span className={`text-sm ${isReversal ? 'text-rose-700 font-medium' : 'text-gray-700'}`}>
            {isReversal ? `-${fmtINR(gross)}` : fmtINR(gross)}
          </span>
        );
      },
    },
    {
      key: 'platformRevenueTransactionId',
      label: 'Platform Fee',
      render: (rev, row) => {
        if (!rev || typeof rev !== 'object') return <span className="text-xs text-gray-400">—</span>;
        const isReversal = row.type === 'reversal';
        if (isReversal) {
          const revComm = (rev.reversedCommission || 0);
          if (revComm === 0) return <span className="text-xs text-gray-400">₹0.00</span>;
          return <span className="text-sm text-emerald-600 font-medium">+{fmtINR(revComm)} (Refunded)</span>;
        }
        const commission = (rev.platformCommission || 0);
        if (rev.isSubsidyPayment) return <span className="text-xs text-purple-600 font-medium">Subsidy Credit</span>;
        if (commission === 0) return <span className="text-xs text-gray-400">₹0.00</span>;
        return <span className="text-sm text-orange-600 font-medium">-{fmtINR(commission)}</span>;
      },
    },
    // {
    //   key: 'platformRevenueTransactionId',
    //   label: 'Rule Applied',
    //   render: (rev) => {
    //     if (!rev || typeof rev !== 'object') return <span className="text-xs text-gray-400">—</span>;
    //     const rule = rev.commissionRuleId;
    //     if (!rule || typeof rule !== 'object') return <span className="text-xs text-gray-400">—</span>;
    //     return (
    //       <span className="text-xs text-gray-600 bg-gray-50 px-2 py-0.5 rounded border">
    //         {rule.name || rule.ruleType}
    //       </span>
    //     );
    //   },
    // },
    {
      key: 'status',
      label: 'Status',
      render: (status, row) => {
        if (row.type === 'event_ticket') {
          const isLocked = row.lockedUntil && new Date(row.lockedUntil) > new Date();
          return (
            <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${isLocked ? 'bg-orange-100 text-orange-800' : 'bg-green-100 text-green-700'}`}>
              {isLocked ? 'Locked (T+7)' : 'Available'}
            </span>
          );
        }
        if (status === 'reversed') {
          return <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-rose-100 text-rose-800">Reversed</span>;
        }
        if (row.type === 'reversal' && status === 'completed') {
          return <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-200">Reversed</span>;
        }
        const cls = status === 'completed' ? 'bg-green-100 text-green-700' : status === 'pending' ? 'bg-yellow-100 text-yellow-700' : 'bg-red-100 text-red-700';
        return <span className={`px-2 py-0.5 rounded-full text-xs ${cls}`}>{status}</span>;
      },
    },
  ];

  if (loadingBalance || loadingTx) return <Loading />;

  return (
    <>
      <DashboardHeader title="My Wallet & Earnings" />
      <div className="p-4 md:p-6 max-w-7xl mx-auto w-full">

        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
          <div className="bg-blue-50 border border-blue-100 rounded-xl px-4 py-3 flex items-start gap-3 flex-1 w-full">
            <Icon name="Information" className="w-6 h-6 text-blue-500 mt-0.5 flex-shrink-0" />
            <p className="text-sm text-blue-800">
              <strong>Your balance already reflects your net payout.</strong> The commission breakdown below is shown for full transparency so you can see exactly how your earnings are calculated.
            </p>
          </div>

          <div className="flex flex-col items-start md:items-end w-full md:w-auto">
            <Button
              onClick={() => setIsCashoutModalOpen(true)}
              disabled={isCashoutDisabled || availableBalance <= 0}
              className={`w-full sm:w-auto px-6 py-3 text-base font-bold rounded-xl flex items-center justify-center gap-2 ${
                isCashoutDisabled || availableBalance <= 0
                  ? 'bg-gray-400 cursor-not-allowed text-white'
                  : 'bg-teal-600 hover:bg-teal-700 text-white shadow-md'
              }`}
            >
              <Icon name="WalletWhite" className="w-5 h-5" />
              Cashout Now
            </Button>
            {isCashoutDisabled && (
              <p className="text-xs text-orange-600 mt-2 font-medium">{cashoutWarningMessage}</p>
            )}
          </div>
        </div>

        {/* Stat Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
          <StatCard label="Total Balance" value={fmtINR(balance)} sub="Lifetime current balance" icon="Wallet" />
          <StatCard label="Locked Funds" value={fmtINR(lockedBalance)} sub="Events pending T+7" icon="Lock" />
          <StatCard label="Available to Withdraw" value={fmtINR(availableBalance)} sub={cashoutFrequency !== 'Manual' ? cashoutFrequency + ' Cashout' : 'Ready to cashout'} icon="MoneyBag" />
          
          <StatCard label="Total Gross Revenue" value={fmtINR(totalGross)} sub="Before platform fees" icon="CreditCardUsage" />
          <StatCard label="Platform Fees Deducted" value={fmtINR(totalCommission)} sub="Commission charged" icon="Coins" />
          <StatCard label="Total Net Earned" value={fmtINR(totalNetEarned)} sub="After platform fees" icon="RevenueEnhancement" />
        </div>

        {/* Filter */}
        <div className="flex items-center gap-3 mb-4">
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="border border-gray-200 rounded-lg px-3 py-2 text-sm font-medium text-gray-700 focus:outline-none focus:ring-2 focus:ring-teal-300"
          >
            <option value="">All Transactions</option>
            <option value="purchase">Earnings Only</option>
            <option value="event_ticket">Event Tickets</option>
            <option value="reversal">Reversals Only</option>
            <option value="cashout">Cashouts Only</option>
          </select>
        </div>

        {/* Table */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-100">
            <h3 className="text-base font-semibold text-gray-800">Transaction History</h3>
            <p className="text-xs text-gray-400 mt-0.5">Platform fee column shows your commission deduction per transaction</p>
          </div>
          <div className="overflow-x-auto">
            <DataTable
              columns={columns}
              data={filtered}
              keyField="_id"
              itemsPerPage={15}
              emptyMessage="No transactions found."
            />
          </div>
        </div>

        {/* MODAL */}
        {isCashoutModalOpen && (
          <Modal onClose={() => setIsCashoutModalOpen(false)}>
            <div className="p-4 md:p-6 w-full max-w-md">
              <h2 className="text-xl font-bold mb-4 text-gray-800">Request Cashout</h2>
              <p className="text-sm text-gray-600 mb-6">
                Enter the amount you wish to withdraw to your bank account.
              </p>
              <form onSubmit={handleCashout}>
                <div className="mb-6">
                  <label className="text-sm font-semibold text-gray-700 mb-2 block">
                    Amount (₹)
                  </label>
                  <input
                    type="number"
                    value={cashoutAmount}
                    onChange={(e) => setCashoutAmount(e.target.value)}
                    className="w-full px-4 py-3 text-base border rounded-xl focus:ring-2 focus:ring-teal-500 bg-gray-50"
                    placeholder="0.00"
                    min="1"
                    max={availableBalance / 100}
                    step="0.01"
                    required
                  />
                  <p className="text-xs text-gray-500 mt-2 font-medium">
                    Available Max: ₹{(availableBalance / 100).toFixed(2)}
                  </p>
                </div>
                <div className="flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setIsCashoutModalOpen(false)}
                    className="px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 rounded-lg"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isCreatingRequest}
                    className="px-5 py-2 text-sm font-bold bg-teal-600 text-white rounded-lg hover:bg-teal-700 flex items-center gap-2"
                  >
                    {isCreatingRequest && (
                      <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    )}
                    Confirm Cashout
                  </button>
                </div>
              </form>
            </div>
          </Modal>
        )}
      </div>
    </>
  );
};

export default EntityWalletPage;
