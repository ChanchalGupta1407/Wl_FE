import React, { useState } from 'react';
import { Plus, Edit, ChevronDown, Trash2, ArrowUpDown } from 'lucide-react';
import {
  useGetPaymentMethodsQuery,
  useAddPaymentMethodMutation,
  useDeletePaymentMethodMutation,
  useGetWalletDetailsQuery,
  useGetWalletTransactionsQuery,
  useAddMoneyToWalletMutation,
} from '../../store/services/referralPartnerApi';
import toastService from '../../utils/toastService';

// Mock ReferralHeader component
const ReferralHeader = ({ title, showButton }) => (
  <div className="bg-white shadow-sm border-b p-4">
    <h1 className="text-xl font-semibold text-gray-800">{title}</h1>
  </div>
);

// Card Modal Component
const AddCardModal = ({ isOpen, onClose }) => {
  const [cardData, setCardData] = useState({
    cardNumber: '',
    expiryDate: '',
    cardholderName: '',
    cvv: '',
    billingAddress: '',
    isDefault: false,
  });

  const [addPaymentMethod, { isLoading }] = useAddPaymentMethodMutation();

  const handleInputChange = (field, value) => {
    setCardData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const [expirationMonth, expirationYear] = cardData.expiryDate.split('/');

    if (
      !cardData.cardNumber ||
      !expirationMonth ||
      !expirationYear ||
      !cardData.cardholderName ||
      !cardData.cvv
    ) {
      toastService.error('Please fill in all required card details.');
      return;
    }

    try {
      await addPaymentMethod({
        cardType: 'Visa', // Assuming Visa for now, can be dynamic based on card number
        last4: cardData.cardNumber.slice(-4),
        expirationMonth,
        expirationYear,
        cardholderName: cardData.cardholderName,
        isDefault: cardData.isDefault,
      }).unwrap();
      toastService.success('Card added successfully!');
      setCardData({
        cardNumber: '',
        expiryDate: '',
        cardholderName: '',
        cvv: '',
        billingAddress: '',
        isDefault: false,
      });
      onClose();
    } catch (err) {
      toastService.error(err?.data?.message || 'Failed to add card.');
    }
  };

  const formatCardNumber = (value) => {
    return value
      .replace(/\s/g, '')
      .replace(/(.{4})/g, '$1 ')
      .trim();
  };

  const formatExpiry = (value) => {
    return value
      .replace(/\D/g, '')
      .replace(/(\d{2})(\d)/, '$1/$2')
      .substring(0, 5);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full max-h-screen overflow-y-auto">
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold text-gray-800">Card details</h2>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-2xl">
              ×
            </button>
          </div>

          <div className="mb-6">
            <div className="bg-gradient-to-r from-green-600 to-green-700 rounded-lg p-6 text-white shadow-lg">
              <div className="flex justify-between items-start mb-8">
                <div className="text-xs font-medium">CARD</div>
                <div className="w-8 h-6 bg-white bg-opacity-20 rounded"></div>
              </div>
              <div className="mb-6">
                <div className="text-lg font-mono tracking-wider">
                  {formatCardNumber(cardData.cardNumber) || '1234 5678 9012 3456'}
                </div>
              </div>
              <div className="flex justify-between items-end">
                <div>
                  <div className="text-xs opacity-75">Cardholder's name</div>
                  <div className="text-sm font-medium">
                    {cardData.cardholderName || 'YOUR NAME'}
                  </div>
                </div>
                <div>
                  <div className="text-xs opacity-75">Expiration date</div>
                  <div className="text-sm font-medium">{cardData.expiryDate || '12/25'}</div>
                </div>
              </div>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Card Number</label>
              <input
                type="text"
                value={formatCardNumber(cardData.cardNumber)}
                onChange={(e) => handleInputChange('cardNumber', e.target.value.replace(/\s/g, ''))}
                placeholder="1234 5678 9012 3456"
                maxLength={19}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Expiration date
                </label>
                <input
                  type="text"
                  value={cardData.expiryDate}
                  onChange={(e) => handleInputChange('expiryDate', formatExpiry(e.target.value))}
                  placeholder="MM/YY"
                  maxLength={5}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">CVV</label>
                <input
                  type="text"
                  value={cardData.cvv}
                  onChange={(e) =>
                    handleInputChange('cvv', e.target.value.replace(/\D/g, '').substring(0, 4))
                  }
                  placeholder="123"
                  maxLength={4}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Cardholder's name
              </label>
              <input
                type="text"
                value={cardData.cardholderName}
                onChange={(e) => handleInputChange('cardholderName', e.target.value.toUpperCase())}
                placeholder="JOHN DOE"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Billing address
              </label>
              <textarea
                value={cardData.billingAddress}
                onChange={(e) => handleInputChange('billingAddress', e.target.value)}
                placeholder="Enter your billing address"
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <button
              type="submit"
              className="w-full bg-green-600 text-white py-3 px-4 rounded-md hover:bg-green-700 transition-colors font-medium"
              disabled={isLoading}
            >
              {isLoading ? 'Adding...' : 'Add'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

const RefWallet = () => {
  const [activeStatusFilter, setActiveStatusFilter] = useState('All');
  const [showAddCardModal, setShowAddCardModal] = useState(false);
  const [addMoneyAmount, setAddMoneyAmount] = useState('');

  const {
    data: cardsData,
    isLoading: isLoadingCards,
    error: cardsError,
  } = useGetPaymentMethodsQuery();
  const {
    data: walletDetails,
    isLoading: isLoadingWallet,
    error: walletError,
  } = useGetWalletDetailsQuery();
  const {
    data: transactionsData,
    isLoading: isLoadingTransactions,
    error: transactionsError,
  } = useGetWalletTransactionsQuery();

  const [deletePaymentMethod] = useDeletePaymentMethodMutation();
  const [addMoney, { isLoading: isAddingMoney }] = useAddMoneyToWalletMutation();

  const cards = cardsData?.data || [];
  const transactions = transactionsData?.data || [];

  const statusFilters = ['All', 'Complete', 'Pending', 'Rejected'];

  const getStatusStyle = (status) => {
    switch (status.toLowerCase()) {
      case 'success':
        return 'text-green-600';
      case 'rejected':
        return 'text-red-600';
      case 'pending':
        return 'text-blue-600';
      default:
        return 'text-gray-600';
    }
  };

  const filteredTransactions = transactions.filter((transaction) => {
    if (activeStatusFilter === 'All') return true;
    if (activeStatusFilter === 'Complete') return transaction.status === 'Success';
    return transaction.status === activeStatusFilter;
  });

  // Add new card
  const addCard = () => {
    setShowAddCardModal(true);
  };

  // Delete card
  const handleDeleteCard = async (id) => {
    try {
      await deletePaymentMethod(id).unwrap();
      toastService.success('Card deleted successfully!');
    } catch (err) {
      toastService.error(err?.data?.message || 'Failed to delete card.');
    }
  };

  // Handle adding money to wallet
  const handleAddMoney = async () => {
    if (!addMoneyAmount || addMoneyAmount <= 0) {
      toastService.error('Please enter a valid amount to add.');
      return;
    }
    try {
      await addMoney({ amount: parseFloat(addMoneyAmount) }).unwrap();
      toastService.success('Money added to wallet successfully!');
      setAddMoneyAmount('');
    } catch (err) {
      toastService.error(err?.data?.message || 'Failed to add money to wallet.');
    }
  };

  return (
    <>
      <div className="min-h-screen bg-gray-50">
        <div className="mb-2">
          <ReferralHeader title="Payment And Wallet Management System" showButton={false} />
        </div>

        <div className="p-4 sm:p-6">
          <div className="flex flex-col lg:flex-row gap-6">
            {/* ===== Left Section - Payment Methods ===== */}
            <div className="w-full lg:w-1/3 bg-white p-6 shadow-md rounded-lg">
              <h2 className="text-xl font-semibold mb-6 text-gray-800">Payment Methods</h2>

              {/* Your Cards Section */}
              <div className="mb-6">
                <h3 className="text-sm font-medium text-gray-600 mb-4">Your Cards</h3>
                <div className="space-y-3">
                  {isLoadingCards ? (
                    <p>Loading cards...</p>
                  ) : cardsError ? (
                    <p className="text-red-500">Error loading cards.</p>
                  ) : cards.length === 0 ? (
                    <p>No cards added yet.</p>
                  ) : (
                    cards.map((card) => (
                      <div
                        key={card._id}
                        className="flex items-center justify-between p-3 border border-gray-200 rounded-lg hover:bg-gray-50"
                      >
                        <div className="flex items-center gap-3">
                          <div
                            className={`w-8 h-5 rounded ${
                              card.cardType === 'Mastercard' ? 'bg-red-500' : 'bg-blue-500'
                            } flex items-center justify-center`}
                          >
                            <span className="text-white text-xs font-bold">
                              {card.cardType === 'Mastercard' ? 'MC' : 'V'}
                            </span>
                          </div>
                          <div>
                            <p className="text-sm font-medium text-gray-900">
                              {card.cardType} ...{card.last4}
                            </p>
                            <p className="text-xs text-gray-500">
                              Expires {card.expirationMonth}/{card.expirationYear}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleDeleteCard(card._id)}
                            className="p-1 hover:bg-red-50 rounded"
                          >
                            <Trash2 className="h-4 w-4 text-red-600" />
                          </button>
                          <button className="p-1 hover:bg-blue-50 rounded">
                            <Edit className="h-4 w-4 text-blue-600" />
                          </button>
                          <ChevronDown className="h-4 w-4 text-gray-400" />{' '}
                          {/* TODO: Replace with Deotech Solutions Icon. */}
                        </div>
                      </div>
                    ))
                  )}
                  <button
                    onClick={addCard}
                    className="w-full flex items-center justify-center gap-2 p-3 border-2 border-dashed border-gray-300 rounded-lg text-gray-600 hover:border-green-400 hover:text-green-600 transition-colors"
                  >
                    <Plus className="h-4 w-4" /> {/* TODO: Replace with Deotech Solutions Icon. */}
                    Add Card
                  </button>
                </div>
              </div>

              {/* Payment Options */}
              <div className="mb-6">
                <h3 className="text-sm font-medium text-gray-600 mb-4">Payment Options</h3>
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 border border-gray-200 rounded-lg hover:bg-gray-50">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-gray-100 rounded-lg flex items-center justify-center">
                        <span className="text-sm">💳</span>
                      </div>
                      <span className="text-sm font-medium text-gray-900">Wallet</span>
                    </div>
                  </div>
                  {/* <div className="flex items-center justify-between p-3 border border-gray-200 rounded-lg hover:bg-gray-50">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-gray-100 rounded-lg flex items-center justify-center">
                        <span className="text-sm">🪙</span>
                      </div>
                      <span className="text-sm font-medium text-gray-900">Coins</span>
                    </div>
                    <div className="w-4 h-4 border border-gray-300 rounded"></div>
                  </div> */}
                </div>
              </div>

              {/* Wallet Balance */}
              <div className="mb-4">
                <h3 className="text-sm font-medium text-gray-600 mb-3">Wallet Balance</h3>
                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-gray-200 rounded-lg flex items-center justify-center">
                      <span className="text-sm">💳</span>
                    </div>
                    <div>
                      {isLoadingWallet ? (
                        <p>Loading...</p>
                      ) : walletError ? (
                        <p className="text-red-500">Error</p>
                      ) : (
                        <p className="text-lg font-bold text-gray-900">
                          ₹{(walletDetails?.data?.creditsBalance / 100).toFixed(2) || '0.00'}
                        </p>
                      )}
                      <p className="text-xs text-gray-500">Available Balance</p>
                    </div>
                  </div>
                  <input
                    type="number"
                    value={addMoneyAmount}
                    onChange={(e) => setAddMoneyAmount(e.target.value)}
                    placeholder="Amount"
                    className="w-24 px-2 py-1 border border-gray-300 rounded-md text-sm"
                  />
                  <button
                    onClick={handleAddMoney}
                    disabled={isAddingMoney || !addMoneyAmount}
                    className="px-4 py-2 bg-green-600 text-white text-sm rounded-lg hover:bg-green-700"
                  >
                    {isAddingMoney ? 'Adding...' : 'Add Money'}
                  </button>
                </div>
              </div>

              {/* Total Coins */}
              {/* Total Coins */}
              <div>
                <h3 className="text-sm font-medium text-gray-600 mb-3">Total Credit Points</h3>
                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-gray-200 rounded-lg flex items-center justify-center">
                      <span className="text-sm">🪙</span>
                    </div>
                    <div>
                      {isLoadingWallet ? (
                        <p>Loading...</p>
                      ) : walletError ? (
                        <p className="text-red-500">Error</p>
                      ) : (
                        <p className="text-lg font-bold text-gray-900">
                          {walletDetails?.data?.creditPoints || 0}
                        </p>
                      )}
                      <p className="text-xs text-gray-500">Total Credit Points</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* ===== Right Section - Transaction History ===== */}
            <div className="w-full lg:w-2/3 bg-white p-6 shadow-md rounded-lg">
              {/* Transaction History - Updated Design */}
              <div className="bg-white rounded-lg shadow">
                <div className="p-6 pb-0">
                  <div className="flex items-center gap-3 mb-6">
                    <span className="bg-green-50 rounded-full p-1">
                      <ArrowUpDown className="h-5 w-5 text-green-600" />{' '}
                      {/* TODO: Replace with Deotech Solutions Icon. */}
                    </span>
                    <h2 className="lg:text-lg font-semibold">Transaction History</h2>
                  </div>

                  {/* Status Filter Buttons */}
                  <div className="flex gap-2 mb-6">
                    {statusFilters.map((filter) => (
                      <button
                        key={filter}
                        onClick={() => setActiveStatusFilter(filter)}
                        className={`px-6 py-2 rounded-full text-sm font-medium transition-colors ${
                          activeStatusFilter === filter
                            ? 'bg-gray-800 text-white'
                            : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                        }`}
                      >
                        {filter}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <div className="min-w-full">
                    {/* Table Header */}
                    <div className="grid grid-cols-5 bg-gray-50 px-6 py-4 text-sm font-semibold text-gray-600 border-b">
                      <div>Entity Name</div>
                      <div>Date/TIME</div>
                      <div>Amount</div>
                      <div>Type</div>
                      <div>Status</div>
                    </div>

                    {/* Table Body */}
                    <div className="divide-y divide-gray-100">
                      {isLoadingTransactions ? (
                        <p className="px-6 py-4">Loading transactions...</p>
                      ) : transactionsError ? (
                        <p className="px-6 py-4 text-red-500">Error loading transactions.</p>
                      ) : filteredTransactions.length === 0 ? (
                        <p className="px-6 py-4">No transactions found.</p>
                      ) : (
                        filteredTransactions.map((transaction, index) => (
                          <div
                            key={transaction._id}
                            className={`grid grid-cols-5 px-6 py-4 text-sm hover:bg-gray-50 transition-colors ${
                              index % 2 === 0 ? 'bg-white' : 'bg-gray-50'
                            }`}
                          >
                            <div className="font-medium text-gray-900">
                              {transaction.entityId?.entity_name || 'N/A'}
                            </div>
                            <div className="text-gray-600">
                              {new Date(transaction.createdAt).toLocaleDateString()}
                            </div>
                            <div className="font-medium text-gray-900">
                              ₹{(transaction.amount / 100).toFixed(2)}
                            </div>
                            <div className="text-gray-600">{transaction.type}</div>
                            <div className={`font-medium ${getStatusStyle(transaction.status)}`}>
                              {transaction.status}
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>

                {/* Pagination */}
                <div className="flex items-center justify-between px-6 py-4 border-t bg-gray-50">
                  <div className="text-sm text-gray-500">
                    {transactions.length} transactions total
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-gray-500">1 of 1 pages</span>
                    <div className="flex gap-1">
                      <button className="w-8 h-8 rounded border border-gray-300 bg-white text-gray-400 cursor-not-allowed">
                        &lt;
                      </button>
                      <button className="w-8 h-8 rounded border border-gray-300 bg-white text-gray-400 cursor-not-allowed">
                        &gt;
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Add Card Modal */}
      <AddCardModal isOpen={showAddCardModal} onClose={() => setShowAddCardModal(false)} />
    </>
  );
};

export default RefWallet;
