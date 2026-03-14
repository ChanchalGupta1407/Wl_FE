import React, { useState } from 'react';
import {
  useGetWalletBalanceQuery,
  useGetEntityWalletTransactionsQuery,
  useCreateCashoutRequestMutation,
} from '../store/services/walletApi';
import Icon from '../components/Icon/Icon';
import Button from '../components/common/Button';
import Modal from '../components/Modal';
import toastService from '../utils/toastService';
import Loading from '../components/Loading';
import DataTable from '../components/DataTable';
import DashboardHeader from '../components/DashboardHeader';

const EntityWalletPage = () => {
  const { data: walletData, isLoading: isLoadingBalance } = useGetWalletBalanceQuery();
  const { data: transactionsData, isLoading: isLoadingTransactions } =
    useGetEntityWalletTransactionsQuery();
  const [createCashoutRequest, { isLoading: isCreatingRequest }] =
    useCreateCashoutRequestMutation();

  const [isCashoutModalOpen, setIsCashoutModalOpen] = useState(false);
  const [cashoutAmount, setCashoutAmount] = useState('');

  // Balance is in paise (or smallest unit), need to check convention.
  // Based on controller: walletBalance is in paise.
  const walletBalance = (walletData?.entityWalletBalance || 0) / 100;
  const cashoutFrequency = walletData?.cashoutFrequency || 'Manual';
  const lastCashoutDate = walletData?.lastCashoutDate;
  const transactions = transactionsData?.data || [];

  let isCashoutDisabled = false;
  let cashoutWarningMessage = '';

  if (cashoutFrequency !== 'Manual') {
    if (lastCashoutDate) {
      const now = new Date();
      const lastDate = new Date(lastCashoutDate);
      const diffTime = Math.abs(now - lastDate);
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

      let requiredDays = 0;
      if (cashoutFrequency === 'Weekly') requiredDays = 7;
      else if (cashoutFrequency === 'Biweekly') requiredDays = 14;
      else if (cashoutFrequency === 'Monthly') requiredDays = 30;

      if (diffDays < requiredDays) {
        isCashoutDisabled = true;
        cashoutWarningMessage = `Available in ${requiredDays - diffDays} days`;
      }
    }
  }

  const handleCashout = async (e) => {
    e.preventDefault();
    if (!cashoutAmount || parseFloat(cashoutAmount) <= 0) {
      toastService.error('Please enter a valid amount');
      return;
    }
    if (parseFloat(cashoutAmount) > walletBalance) {
      toastService.error('Insufficient balance');
      return;
    }

    try {
      await createCashoutRequest(parseFloat(cashoutAmount)).unwrap();
      toastService.success('Cashout request created successfully');
      setIsCashoutModalOpen(false);
      setCashoutAmount('');
    } catch (error) {
      console.error('Failed to request cashout:', error);
      toastService.error(error?.data?.message || 'Failed to request cashout');
    }
  };

  const columns = [
    {
      key: 'createdAt',
      label: 'Date',
      render: (date) =>
        new Date(date).toLocaleDateString() + ' ' + new Date(date).toLocaleTimeString(),
    },
    {
      key: 'type',
      label: 'Type',
      render: (type) => (
        <span className={`capitalize ${type === 'purchase' ? 'text-green-600' : 'text-blue-600'}`}>
          {type.replace('-', ' ')}
        </span>
      ),
    },
    {
      key: 'professionalId',
      label: 'User',
      render: (user) => (user ? user.name : '-'),
    },
    {
      key: 'amount',
      label: 'Amount',
      render: (amount, row) => {
        // Purchase transactions are additions (+), Cashout requests are potential subtractions (pending) or completed subtractions
        const isCredit = row.type === 'purchase';
        const val = amount / 100; // Assuming all stored in paise
        return (
          <span className={isCredit ? 'text-green-600 font-bold' : 'text-red-600 font-bold'}>
            {isCredit ? '+' : '-'}₹{val.toFixed(2)}
          </span>
        );
      },
    },
    {
      key: 'status',
      label: 'Status',
      render: (status, row) => {
        const isPendingCashout = row.type === 'cashout-request' && status === 'pending';
        const displayStatus = isPendingCashout ? 'Pending Approval' : status;

        return (
          <span
            className={`px-2 py-1 rounded-full text-xs whitespace-nowrap ${
              status === 'completed'
                ? 'bg-green-100 text-green-800'
                : status === 'pending'
                  ? 'bg-orange-100 text-orange-800'
                  : 'bg-red-100 text-red-800'
            }`}
          >
            {displayStatus}
          </span>
        );
      },
    },
  ];

  if (isLoadingBalance || isLoadingTransactions) return <Loading />;

  return (
    <>
      <DashboardHeader title="My Wallet" />
      <div className="p-6 max-w-7xl mx-auto w-full">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">My Wallet</h1>
            <p className="text-gray-500">Manage your earnings and payouts</p>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-md border border-gray-100 flex items-center justify-between gap-6 w-full md:w-auto">
            <div>
              <p className="text-sm text-gray-500 mb-1">Available Balance</p>
              <div className="flex items-end gap-3">
                 <h2 className="text-3xl font-bold text-teal-600">₹{walletBalance.toFixed(2)}</h2>
                 {cashoutFrequency !== 'Manual' && (
                     <span className="text-xs bg-gray-100 px-2 py-1 rounded-md text-gray-600 mb-1 font-medium border border-gray-200">
                        {cashoutFrequency} Schedule
                     </span>
                 )}
              </div>
            </div>
            <div className="flex flex-col items-end">
              <Button
                onClick={() => setIsCashoutModalOpen(true)}
                disabled={isCashoutDisabled || walletBalance <= 0}
                className={`px-6 py-3 rounded-lg flex items-center gap-2 white-text ${isCashoutDisabled || walletBalance <= 0 ? 'bg-gray-400 cursor-not-allowed' : 'bg-teal-600 hover:bg-teal-700'}`}
              >
                <Icon name="WalletWhite_2" className="w-5 h-5 white-text" />
                Cashout
              </Button>
              {isCashoutDisabled && (
                <p className="text-xs text-orange-600 mt-2 font-medium">
                  {cashoutWarningMessage}
                </p>
              )}
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          <div className="p-6 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-800">Transaction History</h3>
          </div>
          <div className="p-0">
            <DataTable
              columns={columns}
              data={transactions}
              itemsPerPage={10}
              emptyMessage="No transactions found."
            />
          </div>
        </div>

        {isCashoutModalOpen && (
          <Modal onClose={() => setIsCashoutModalOpen(false)}>
            <div className="p-6 w-full max-w-md">
              <h2 className="text-xl font-bold mb-4">Request Cashout</h2>
              <p className="text-gray-600 mb-6">
                Enter the amount you wish to withdraw. This will be processed by the admin.
              </p>

              <form onSubmit={handleCashout}>
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Amount (₹)</label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">
                      ₹
                    </span>
                    <input
                      type="number"
                      value={cashoutAmount}
                      onChange={(e) => setCashoutAmount(e.target.value)}
                      className="w-full pl-8 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none"
                      placeholder="0.00"
                      min="1"
                      max={walletBalance}
                      step="0.01"
                      required
                    />
                  </div>
                  <p className="text-xs text-gray-500 mt-2">
                    Max withdrawal: ₹{walletBalance.toFixed(2)}
                  </p>
                </div>

                <div className="flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setIsCashoutModalOpen(false)}
                    className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isCreatingRequest}
                    className="px-4 py-2 bg-teal-600 white-text rounded-lg hover:bg-teal-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                  >
                    {isCreatingRequest && (
                      <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    )}
                    Confirm Request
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
