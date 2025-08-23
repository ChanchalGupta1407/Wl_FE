import React, { useState } from "react";
import {
  Plus,
  CreditCard,
  Edit,
  ChevronDown,
  ChevronUp,
  Trash2,
  ArrowUpDown,
} from "lucide-react";

// Mock ReferralHeader component
const ReferralHeader = ({ title, showButton }) => (
  <div className="bg-white shadow-sm border-b p-4">
    <h1 className="text-xl font-semibold text-gray-800">{title}</h1>
  </div>
);

// Card Modal Component
const AddCardModal = ({ isOpen, onClose, onAddCard }) => {
  const [cardData, setCardData] = useState({
    cardNumber: "",
    expiryDate: "",
    cardholderName: "",
    cvv: "",
    billingAddress: "",
  });

  const handleInputChange = (field, value) => {
    setCardData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (
      cardData.cardNumber &&
      cardData.expiryDate &&
      cardData.cardholderName &&
      cardData.cvv
    ) {
      onAddCard({
        cardNumber: `•••• •••• •••• ${cardData.cardNumber.slice(-4)}`,
        expiry: cardData.expiryDate,
        cvv: "•••",
        cardholderName: cardData.cardholderName,
      });
      setCardData({
        cardNumber: "",
        expiryDate: "",
        cardholderName: "",
        cvv: "",
        billingAddress: "",
      });
      onClose();
    }
  };

  const formatCardNumber = (value) => {
    return value
      .replace(/\s/g, "")
      .replace(/(.{4})/g, "$1 ")
      .trim();
  };

  const formatExpiry = (value) => {
    return value
      .replace(/\D/g, "")
      .replace(/(\d{2})(\d)/, "$1/$2")
      .substring(0, 5);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full max-h-screen overflow-y-auto">
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold text-gray-800">
              Card details
            </h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 text-2xl"
            >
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
                  {formatCardNumber(cardData.cardNumber) ||
                    "1234 5678 9012 3456"}
                </div>
              </div>
              <div className="flex justify-between items-end">
                <div>
                  <div className="text-xs opacity-75">Cardholder's name</div>
                  <div className="text-sm font-medium">
                    {cardData.cardholderName || "YOUR NAME"}
                  </div>
                </div>
                <div>
                  <div className="text-xs opacity-75">Expiration date</div>
                  <div className="text-sm font-medium">
                    {cardData.expiryDate || "12/25"}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Card Number
              </label>
              <input
                type="text"
                value={formatCardNumber(cardData.cardNumber)}
                onChange={(e) =>
                  handleInputChange(
                    "cardNumber",
                    e.target.value.replace(/\s/g, "")
                  )
                }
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
                  onChange={(e) =>
                    handleInputChange(
                      "expiryDate",
                      formatExpiry(e.target.value)
                    )
                  }
                  placeholder="MM/YY"
                  maxLength={5}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  CVV
                </label>
                <input
                  type="text"
                  value={cardData.cvv}
                  onChange={(e) =>
                    handleInputChange(
                      "cvv",
                      e.target.value.replace(/\D/g, "").substring(0, 4)
                    )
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
                onChange={(e) =>
                  handleInputChange(
                    "cardholderName",
                    e.target.value.toUpperCase()
                  )
                }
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
                onChange={(e) =>
                  handleInputChange("billingAddress", e.target.value)
                }
                placeholder="Enter your billing address"
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <button
              type="submit"
              className="w-full bg-green-600 text-white py-3 px-4 rounded-md hover:bg-green-700 transition-colors font-medium"
            >
              Add
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

const RefWallet = () => {
  const [showCardOptions, setShowCardOptions] = useState(true);
  const [activeStatusFilter, setActiveStatusFilter] = useState("All");
  const [showAddCardModal, setShowAddCardModal] = useState(false);
  const [cards, setCards] = useState([
    {
      id: 1,
      cardNumber: "•••• •••• •••• 4242",
      expiry: "09/25",
      cvv: "•••",
      cardholderName: "JOHN DOE",
    },
    {
      id: 2,
      cardNumber: "•••• •••• •••• 5555",
      expiry: "08/26",
      cvv: "•••",
      cardholderName: "JANE SMITH",
    },
  ]);

  const [transactions] = useState([
    {
      id: "#15367",
      date: "Mar 1, 2023",
      amount: "100",
      questions: "1",
      status: "Success",
      entityName: "Netflix",
      paymentMethod: "VISA *4242",
    },
    {
      id: "#15567",
      date: "Jan 26, 2023",
      amount: "300",
      questions: "3",
      status: "Success",
      entityName: "Amazon",
      paymentMethod: "MASTERCARD *5555",
    },
    {
      id: "#2436",
      date: "Feb 12, 2023",
      amount: "100",
      questions: "1",
      status: "Success",
      entityName: "Spotify",
      paymentMethod: "VISA *4242",
    },
    {
      id: "#6079",
      date: "Feb 12, 2023",
      amount: "500",
      questions: "5",
      status: "Success",
      entityName: "Apple",
      paymentMethod: "VISA *4242",
    },
    {
      id: "#6578",
      date: "Feb 28, 2023",
      amount: "500",
      questions: "5",
      status: "Rejected",
      entityName: "Google",
      paymentMethod: "MASTERCARD *5555",
    },
    {
      id: "#6609",
      date: "March 13, 2023",
      amount: "100",
      questions: "1",
      status: "Success",
      entityName: "Microsoft",
      paymentMethod: "VISA *4242",
    },
    {
      id: "#6907",
      date: "March 18, 2023",
      amount: "100",
      questions: "1",
      status: "Pending",
      entityName: "Adobe",
      paymentMethod: "VISA *4242",
    },
  ]);

  const statusFilters = ["All", "Complete", "Pending", "Rejected"];

  const getStatusStyle = (status) => {
    switch (status.toLowerCase()) {
      case "success":
        return "text-green-600";
      case "rejected":
        return "text-red-600";
      case "pending":
        return "text-blue-600";
      default:
        return "text-gray-600";
    }
  };

  const filteredTransactions = transactions.filter((transaction) => {
    if (activeStatusFilter === "All") return true;
    if (activeStatusFilter === "Complete")
      return transaction.status === "Success";
    return transaction.status === activeStatusFilter;
  });

  // Add new card
  const addCard = () => {
    setShowAddCardModal(true);
  };

  // Handle adding card from modal
  const handleAddCard = (cardData) => {
    const newCard = {
      id: Date.now(),
      cardNumber: cardData.cardNumber,
      expiry: cardData.expiry,
      cvv: cardData.cvv,
      cardholderName: cardData.cardholderName,
    };
    setCards([...cards, newCard]);
  };

  // Delete card
  const deleteCard = (id) => {
    setCards(cards.filter((c) => c.id !== id));
  };

  return (
    <>
      <div className="min-h-screen bg-gray-50">
        <div className="mb-2">
          <ReferralHeader
            title="Payment And Wallet Management System"
            showButton={false}
          />
        </div>

        <div className="p-4 sm:p-6">
          <div className="flex flex-col lg:flex-row gap-6">
            {/* ===== Left Section - Payment Methods ===== */}
            <div className="w-full lg:w-1/3 bg-white p-6 shadow-md rounded-lg">
              <h2 className="text-xl font-semibold mb-6 text-gray-800">
                Payment Methods
              </h2>

              {/* Your Cards Section */}
              <div className="mb-6">
                <h3 className="text-sm font-medium text-gray-600 mb-4">
                  Your Cards
                </h3>
                <div className="space-y-3">
                  {cards.map((card, index) => (
                    <div
                      key={card.id}
                      className="flex items-center justify-between p-3 border border-gray-200 rounded-lg hover:bg-gray-50"
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-8 h-5 rounded ${
                            index === 0 ? "bg-red-500" : "bg-blue-500"
                          } flex items-center justify-center`}
                        >
                          <span className="text-white text-xs font-bold">
                            {index === 0 ? "MC" : "V"}
                          </span>
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-900">
                            {index === 0 ? "Mastercard" : "Visa"} ...
                            {card.cardNumber.slice(-4)}
                          </p>
                          <p className="text-xs text-gray-500">
                            Expires {card.expiry}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => deleteCard(card.id)}
                          className="p-1 hover:bg-red-50 rounded"
                        >
                          <Trash2 className="h-4 w-4 text-red-600" />
                        </button>
                        <button className="p-1 hover:bg-blue-50 rounded">
                          <Edit className="h-4 w-4 text-blue-600" />
                        </button>
                        <ChevronDown className="h-4 w-4 text-gray-400" />
                      </div>
                    </div>
                  ))}
                  <button
                    onClick={addCard}
                    className="w-full flex items-center justify-center gap-2 p-3 border-2 border-dashed border-gray-300 rounded-lg text-gray-600 hover:border-green-400 hover:text-green-600 transition-colors"
                  >
                    <Plus className="h-4 w-4" />
                    Add Card
                  </button>
                </div>
              </div>

              {/* Payment Options */}
              <div className="mb-6">
                <h3 className="text-sm font-medium text-gray-600 mb-4">
                  Payment Options
                </h3>
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 border border-gray-200 rounded-lg hover:bg-gray-50">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-gray-100 rounded-lg flex items-center justify-center">
                        <span className="text-sm">💳</span>
                      </div>
                      <span className="text-sm font-medium text-gray-900">
                        Wallet
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between p-3 border border-gray-200 rounded-lg hover:bg-gray-50">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-gray-100 rounded-lg flex items-center justify-center">
                        <span className="text-sm">🪙</span>
                      </div>
                      <span className="text-sm font-medium text-gray-900">
                        Coins
                      </span>
                    </div>
                    <div className="w-4 h-4 border border-gray-300 rounded"></div>
                  </div>
                </div>
              </div>

              {/* Wallet Balance */}
              <div className="mb-4">
                <h3 className="text-sm font-medium text-gray-600 mb-3">
                  Wallet Balance
                </h3>
                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-gray-200 rounded-lg flex items-center justify-center">
                      <span className="text-sm">💳</span>
                    </div>
                    <div>
                      <p className="text-lg font-bold text-gray-900">₹500.00</p>
                      <p className="text-xs text-gray-500">Available Balance</p>
                    </div>
                  </div>
                  <button className="px-4 py-2 bg-green-600 text-white text-sm rounded-lg hover:bg-green-700">
                    Add Money
                  </button>
                </div>
              </div>

              {/* Total Coins */}
              <div>
                <h3 className="text-sm font-medium text-gray-600 mb-3">
                  Total Coins
                </h3>
                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-gray-200 rounded-lg flex items-center justify-center">
                      <span className="text-sm">🪙</span>
                    </div>
                    <div>
                      <p className="text-lg font-bold text-gray-900">500</p>
                      <p className="text-xs text-gray-500">Total Coins</p>
                    </div>
                  </div>
                  <button className="px-4 py-2 bg-green-600 text-white text-sm rounded-lg hover:bg-green-700">
                    Redeem
                  </button>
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
                      <ArrowUpDown className="h-5 w-5 text-green-600" />
                    </span>
                    <h2 className="lg:text-lg font-semibold">
                      Transaction History
                    </h2>
                  </div>

                  {/* Status Filter Buttons */}
                  <div className="flex gap-2 mb-6">
                    {statusFilters.map((filter) => (
                      <button
                        key={filter}
                        onClick={() => setActiveStatusFilter(filter)}
                        className={`px-6 py-2 rounded-full text-sm font-medium transition-colors ${
                          activeStatusFilter === filter
                            ? "bg-gray-800 text-white"
                            : "bg-gray-100 text-gray-600 hover:bg-gray-200"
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
                      <div>Payment Method</div>
                      <div>Status</div>
                    </div>

                    {/* Table Body */}
                    <div className="divide-y divide-gray-100">
                      {filteredTransactions.map((transaction, index) => (
                        <div
                          key={transaction.id}
                          className={`grid grid-cols-5 px-6 py-4 text-sm hover:bg-gray-50 transition-colors ${
                            index % 2 === 0 ? "bg-white" : "bg-gray-50"
                          }`}
                        >
                          <div className="font-medium text-gray-900">
                            {transaction.entityName}
                          </div>
                          <div className="text-gray-600">
                            {transaction.date}{" "}
                            {/* you can format this into Date + Time later */}
                          </div>
                          <div className="font-medium text-gray-900">
                            ₹{transaction.amount}
                          </div>
                          <div className="text-gray-600">
                            {transaction.paymentMethod}
                          </div>
                          <div
                            className={`font-medium ${getStatusStyle(
                              transaction.status
                            )}`}
                          >
                            {transaction.status}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Pagination */}
                <div className="flex items-center justify-between px-6 py-4 border-t bg-gray-50">
                  <div className="text-sm text-gray-500">10 per page</div>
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
      <AddCardModal
        isOpen={showAddCardModal}
        onClose={() => setShowAddCardModal(false)}
        onAddCard={handleAddCard}
      />
    </>
  );
};

export default RefWallet;
