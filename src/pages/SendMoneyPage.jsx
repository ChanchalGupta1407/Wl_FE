import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import toastService from '../utils/toastService';
import Icon from '../components/Icon/Icon';
import Loading from '../components/Loading';

import { useGetEntityDetailsQuery } from '../store/services/entityManagerApi'; // Corrected path
import {
  useGetWalletBalanceQuery,
  useSendMoneyToEntityMutation,
} from '../store/services/walletApi';

const SendMoneyPage = () => {
  const { entityId } = useParams();
  const navigate = useNavigate();
  const { token, user } = useSelector((state) => state.auth);

  const {
    data: entityData,
    isLoading: isEntityLoading,
    isError: isEntityError,
    error: entityError,
  } = useGetEntityDetailsQuery({ id: entityId }, { skip: !entityId });

  const {
    data: walletData,
    isLoading: isWalletLoading,
    isError: isWalletError,
    error: walletError,
    refetch: refetchWalletBalance,
  } = useGetWalletBalanceQuery();

  const [sendMoneyToEntity, { isLoading: isSendingMoney, isError: isSendError, error: sendError }] =
    useSendMoneyToEntityMutation();

  const [entityName, setEntityName] = useState('');
  const [currentBalance, setCurrentBalance] = useState(0);
  const [amountToSend, setAmountToSend] = useState(0);

  useEffect(() => {
    if (!token || !user) {
      toastService.error('Please sign in to send money.');
      navigate('/signin');
      return;
    }
  }, [token, user, navigate]);

  useEffect(() => {
    if (entityData?.data) {
      setEntityName(entityData.data.name);
    }
  }, [entityData]);

  useEffect(() => {
    if (walletData) {
      setCurrentBalance(walletData.creditBalance);
    }
  }, [walletData]);

  useEffect(() => {
    if (isEntityError) {
      toastService.error(entityError?.data?.message || 'Failed to load entity details.');
    }
    if (isWalletError) {
      toastService.error(walletError?.data?.message || 'Failed to load wallet balance.');
    }
    if (isSendError) {
      toastService.error(sendError?.data?.message || 'Failed to send money.');
    }
  }, [isEntityError, entityError, isWalletError, walletError, isSendError, sendError]);

  const handleSendMoney = async () => {
    if (amountToSend <= 0) {
      toastService.warn('Please enter a valid amount to send.');
      return;
    }
    if (amountToSend > currentBalance) {
      toastService.error('Insufficient balance.');
      return;
    }

    try {
      await sendMoneyToEntity({ entityId, amount: amountToSend }).unwrap();
      toastService.success(`Successfully sent ₹${amountToSend.toFixed(2)} to ${entityName}.`);
      refetchWalletBalance(); // Refetch balance to update UI
      setAmountToSend(0); // Reset slider
      // Navigate to credit history page after successful transaction
      navigate('/booking/credits');
    } catch (err) {
      console.error('Error sending money:', err);
      // Error handled by useEffect above
    }
  };

  const overallLoading = isEntityLoading || isWalletLoading || isSendingMoney;
  const overallError = isEntityError || isWalletError || isSendError;

  if (overallLoading) {
    return <Loading />;
  }

  if (overallError) {
    return <div className="text-center text-red-500 mt-10">Error loading data.</div>;
  }

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-3xl font-bold text-center mb-6">Send Money to {entityName}</h1>

      <div className="bg-white shadow-md rounded-lg p-6 max-w-md mx-auto">
        <div className="mb-4">
          <p className="text-lg font-semibold">Your Current Balance:</p>
          <p className="text-2xl text-teal-primary">₹{(currentBalance || 0).toFixed(2)}</p>
        </div>

        <div className="mb-6">
          <label htmlFor="amountSlider" className="block text-gray-700 text-sm font-bold mb-2">
            Amount to Send: ₹{amountToSend.toFixed(2)}
          </label>
          <input
            type="range"
            id="amountSlider"
            min="0"
            max={currentBalance}
            value={amountToSend}
            onChange={(e) => setAmountToSend(parseFloat(e.target.value))}
            className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-teal-600"
          />
          <input
            type="number"
            value={amountToSend.toFixed(2)}
            onChange={(e) => {
              const value = parseFloat(e.target.value);
              if (!isNaN(value) && value >= 0 && value <= currentBalance) {
                setAmountToSend(value);
              } else if (value < 0) {
                setAmountToSend(0);
              } else if (value > currentBalance) {
                setAmountToSend(currentBalance);
              }
            }}
            className="mt-2 p-2 border rounded-md w-full text-center"
            placeholder="Enter amount"
          />
        </div>

        <button
          onClick={handleSendMoney}
          disabled={amountToSend <= 0 || amountToSend > currentBalance || overallLoading}
          className="w-full bg-primary hover:bg-teal-700 white-text font-bold py-2 px-4 rounded-md focus:outline-none focus:shadow-outline disabled:bg-gray-400 flex items-center justify-center"
        >
          {overallLoading ? (
            'Processing...'
          ) : (
            <>
              <Icon name="Send" className="mr-2 w-10 h-10" /> Send Money
            </>
          )}
        </button>
      </div>
    </div>
  );
};

export default SendMoneyPage;
