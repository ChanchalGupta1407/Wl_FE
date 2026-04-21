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

  const walletBalance = (walletData?.entityWalletBalance || 0) / 100;
  const cashoutFrequency = walletData?.cashoutFrequency || 'Manual';
  const lastCashoutDate = walletData?.lastCashoutDate;
  const transactions = transactionsData?.data || [];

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
        <span className={`capitalize text-xs md:text-sm ${type === 'purchase' ? 'text-green-600' : 'text-blue-600'}`}>
          {type.replace('-', ' ')}
        </span>
      ),
    },
    {
      key: 'professionalId',
      label: 'User',
      render: (user) => <span className="text-xs md:text-sm">{user ? user.name : '-'}</span>,
    },
    {
      key: 'amount',
      label: 'Amount',
      render: (amount, row) => {
        const isCredit = row.type === 'purchase';
        const val = amount / 100;
        return (
          <span className={`text-xs md:text-sm font-bold ${isCredit ? 'text-green-600' : 'text-red-600'}`}>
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
            className={`px-2 py-1 rounded-full text-[10px] md:text-xs ${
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

      <div className="p-4 md:p-4 max-w-7xl mx-auto w-full">

        {/* HEADER */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 md:mb-8 gap-4">
          <div>
            <h1 className="text-xl md:text-2xl mt-2 font-bold text-gray-800">My Wallet</h1>
            <p className="text-sm md:text-base text-gray-500">
              Manage your earnings and payouts
            </p>
          </div>

          {/* WALLET CARD */}
          <div className="bg-white p-4 md:p-6 rounded-xl shadow-md border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 md:w-auto w-full">

            <div>
              <p className="text-xs md:text-sm text-gray-500 mb-1">Available Balance</p>

              <div className="flex items-center gap-2 md:gap-3 flex-wrap">
                <h2 className="text-2xl md:text-3xl font-bold text-teal-600">
                  ₹{walletBalance.toFixed(2)}
                </h2>

                {cashoutFrequency !== 'Manual' && (
                  <span className="text-[10px] md:text-xs bg-gray-100 px-2 py-1 rounded-md text-gray-600 border">
                    {cashoutFrequency}
                  </span>
                )}
              </div>
            </div>

            <div className="flex flex-col items-start sm:items-end w-full sm:w-auto">
              <Button
                onClick={() => setIsCashoutModalOpen(true)}
                disabled={isCashoutDisabled || walletBalance <= 0}
                className={`w-full sm:w-auto px-4 md:px-6 py-2 md:py-3 text-sm md:text-base rounded-lg flex items-center justify-center gap-2 ${
                  isCashoutDisabled || walletBalance <= 0
                    ? 'bg-gray-400 cursor-not-allowed'
                    : 'bg-teal-600 hover:bg-teal-700 text-white'
                }`}
              >
                <Icon name="WalletWhite_2" className="w-4 h-4 md:w-5 md:h-5" />
                Cashout
              </Button>

              {isCashoutDisabled && (
                <p className="text-xs text-orange-600 mt-2">{cashoutWarningMessage}</p>
              )}
            </div>
          </div>
        </div>

        {/* TABLE */}
        <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
          <div className="p-4 md:p-6 border-b">
            <h3 className="text-base md:text-lg font-semibold text-gray-800">
              Transaction History
            </h3>
          </div>

          <div className="overflow-x-auto">
            <DataTable
              columns={columns}
              data={transactions}
              itemsPerPage={10}
              emptyMessage="No transactions found."
            />
          </div>
        </div>

        {/* MODAL */}
        {isCashoutModalOpen && (
          <Modal onClose={() => setIsCashoutModalOpen(false)}>
            <div className="p-4 md:p-6 w-full max-w-md">
              <h2 className="text-lg md:text-xl font-bold mb-4">Request Cashout</h2>

              <p className="text-sm md:text-base text-gray-600 mb-6">
                Enter the amount you wish to withdraw.
              </p>

              <form onSubmit={handleCashout}>
                <div className="mb-6">
                  <label className="text-sm font-medium text-gray-700 mb-2 block">
                    Amount (₹)
                  </label>

                  <input
                    type="number"
                    value={cashoutAmount}
                    onChange={(e) => setCashoutAmount(e.target.value)}
                    className="w-full px-3 py-2 text-sm md:text-base border rounded-lg focus:ring-2 focus:ring-teal-500"
                    placeholder="0.00"
                    min="1"
                    max={walletBalance}
                    step="0.01"
                    required
                  />

                  <p className="text-xs text-gray-500 mt-2">
                    Max: ₹{walletBalance.toFixed(2)}
                  </p>
                </div>

                <div className="flex justify-end gap-2 md:gap-3">
                  <button
                    type="button"
                    onClick={() => setIsCashoutModalOpen(false)}
                    className="px-3 md:px-4 py-2 text-sm md:text-base text-gray-700 hover:bg-gray-100 rounded-lg"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    disabled={isCreatingRequest}
                    className="px-3 md:px-4 py-2 text-sm md:text-base bg-teal-600 text-white rounded-lg hover:bg-teal-700 flex items-center gap-2"
                  >
                    {isCreatingRequest && (
                      <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    )}
                    Confirm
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