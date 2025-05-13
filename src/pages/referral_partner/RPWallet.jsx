import React, { useState } from "react";
import ReferralHeader from "../../components/ref partner/ReferralHeader";
import Delete from "../../assets/delete.png";
import edit from "../../assets/edit.webp";
import arrow from "../../assets/arrow.svg";
import down from "../../assets/down.png";
import { PlusOne } from "@material-ui/icons";
import { BiPlus } from "react-icons/bi";

const RefWallet = () => {
  const [showBankName, setShowBankName] = useState(false);
  const [showCardOptions, setShowCardOptions] = useState(false);
  const [showTransactionHistory, setShowTransactionHistory] = useState(true);
  const showButton = false;

  const bankNames = ["Bank Name", "Bank Name", "Bank Name", "Bank Name"];

  const transactions = [
    {
      id: 1,
      entityName: "Entity Name",
      dateTime: "DATE / TIME",
      amount: "Amount",
      paymentMethod: "Payment Method",
      status: "COMPLETED",
      statusColor: "bg-green-100 text-green-600",
    },
    {
      id: 2,
      entityName: "Entity Name",
      dateTime: "DATE / TIME",
      amount: "Amount",
      paymentMethod: "Payment Method",
      status: "DECLINED",
      statusColor: "bg-red-100 text-red-600",
    },
    {
      id: 3,
      entityName: "Entity Name",
      dateTime: "DATE / TIME",
      amount: "Amount",
      paymentMethod: "Payment Method",
      status: "PENDING",
      statusColor: "bg-yellow-100 text-yellow-600",
    },
  ];

  return (
    <div className="flex justify-center min-h-screen bg-gradient-to-r from-gray-100 to-gray-200 h-full">
      <div className="bg-white shadow-lg rounded-lg overflow-hidden w-full h-full transform transition-transform duration-300 overflow-y-auto px-2">
        <div className="mb-2">
          <ReferralHeader
            title="Payment And Wallet Management System"
            showButton={showButton}
          />
        </div>

        <div className="flex flex-col lg:flex-row gap-6">
          <div className="lg:w-2/3 bg-white p-6 shadow-md rounded-lg">
            <div className="flex justify-between items-center mb-6 gap-3">
              <button
                className="flex items-center gap-2 px-4 py-2 rounded-lg shadow-md bg-white text-black hover:bg-gray-50 transition"
                onClick={() => setShowBankName(!showBankName)}
              >
                <span className="bg-primary/10 rounded-full p-1 group-hover:bg-primary/20 transition-colors">
                  <BiPlus className="h-5 w-5 text-primary" />
                </span>
                <span>Add</span>
              </button>
            </div>

            {showBankName && (
              <div className="mb-6">
                <h2 className="font-semibold mb-2">Bank Names</h2>
                <div className="flex flex-wrap gap-4">
                  {bankNames.map((bank, index) => (
                    <div
                      key={index}
                      className="p-4 bg-gray-100 border border-gray-300 rounded-lg font-medium w-full sm:w-1/2 lg:w-1/3"
                    >
                      🏦 {bank}
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="mb-6">
              <div className="flex justify-between items-center ">
                <h2 className="font-semibold">💳 Card Details</h2>
                <button
                  className="text-sm text-blue-500 hover:underline"
                  onClick={() => setShowCardOptions(!showCardOptions)}
                >
                  <img src={down} className="w-4 h-4  ml-4" alt="Expand Icon" />
                </button>
              </div>

              {showCardOptions && (
                <div className="flex flex-wrap gap-4 mt-4">
                  <div className="p-3 bg-gray-100 border border-gray-300 rounded-lg font-mediumw-full sm:w-1/2 lg:w-1/3">
                    👤 Card Holder Name
                  </div>
                  <div className="p-3 bg-gray-100 border border-gray-300 rounded-lg font-medium w-full sm:w-1/2 lg:w-1/3">
                    🪪 Card Number
                  </div>
                  <div className="p-3 bg-gray-100 border border-gray-300 rounded-lg font-medium w-full sm:w-1/2 lg:w-1/3">
                    ✅ Valid Thru
                  </div>
                </div>
              )}
            </div>

            <div className="flex flex-wrap gap-4 mt-4 justify-start">
              <div className="flex">
                <button className="flex items-center gap-2 border-2 border-black rounded-xl py-2 px-4 mb-2 sm:mb-0 hover:bg-gray-100 transition">
                  <span>Delete</span>
                  <img src={Delete} className="w-6 h-6" alt="Delete Icon" />
                </button>
              </div>
              <div className="flex">
                <button className="flex items-center gap-2 border-2 border-black rounded-xl py-2 px-4 mb-2 sm:mb-0 hover:bg-gray-100 transition">
                  <span>Edit </span>
                  <img src={edit} className="w-6 h-6" alt="edit Icon" />
                </button>
              </div>
            </div>

            <div className="mt-8 bg-white p-4 rounded-lg shadow">
              <h2
                className="text-xl font-semibold mb-4 flex items-center text-color  cursor-pointer"
                onClick={() =>
                  setShowTransactionHistory(!showTransactionHistory)
                }
              >
                <span>Transaction History </span>
                <img
                  src={arrow}
                  className="w-6 h-6 bg-teal-500 ml-4"
                  alt="arrow Icon"
                />
              </h2>
              {showTransactionHistory && (
                <div className="space-y-4">
                  {transactions.map((transaction) => (
                    <div
                      key={transaction.id}
                      className="flex flex-col sm:flex-row justify-between items-center gap-4 p-4 bg-gray-50 border rounded-lg"
                    >
                      <p className="w-full sm:w-auto">
                        {transaction.entityName}
                      </p>
                      <p className="w-full sm:w-auto">{transaction.dateTime}</p>
                      <p className="w-full sm:w-auto">{transaction.amount}</p>
                      <p className="w-full sm:w-auto">
                        {transaction.paymentMethod}
                      </p>
                      <span
                        className={`py-1 px-3 rounded-lg text-sm font-semibold ${transaction.statusColor}`}
                      >
                        {transaction.status}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="w-full lg:w-1/3 flex flex-col gap-6 md:flex-row md:gap-4 justify-center lg:flex-col">
            <div className="p-6 sidebar-background text-white rounded-lg shadow-md flex flex-col items-center">
              <h2 className="text-lg md:text-xl font-semibold mb-4 md:mb-6">
                WALLET
              </h2>
              <p className="text-3xl md:text-4xl font-bold mb-4 md:mb-6">
                ₹ 500
              </p>
              <button className="w-full md:w-40 py-2 bg-teal-400 hover:bg-teal-300 font-medium rounded-lg">
                ADD MONEY
              </button>
            </div>

            <div className="p-6 sidebar-background text-white rounded-lg shadow-md flex flex-col items-center">
              <h2 className="text-lg md:text-xl font-semibold mb-4">COINS</h2>
              <p className="text-3xl md:text-4xl font-bold mb-4">⭐500</p>
              <p className="text-sm md:text-base mb-4 md:mb-6">
                ENTITY ADDED 1
              </p>
              <button className="w-full md:w-40 py-2 bg-teal-400 hover:bg-teal-300 font-medium rounded-lg">
                REDEEM
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RefWallet;
