import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import toastService from '../utils/toastService';
import Icon from '../components/Icon/Icon';
import Loading from '../components/Loading';
import { creditsToInrDisplay } from '../utils/creditConfig';
import { useCreditRedemptionPreview } from '../store/services/creditConfigApi';

import { useGetEntityDetailsQuery } from '../store/services/entityManagerApi';
import {
  useGetWalletBalanceQuery,
  useCreateSendMoneyOrderMutation,
  useVerifySendMoneyPaymentMutation,
} from '../store/services/walletApi';
import { useGetCurrentUserDetailsQuery } from '../store/services/userApi';

const loadRazorpayScript = (src) => {
  if (window.Razorpay) return Promise.resolve(true);
  return new Promise((resolve) => {
    if (document.querySelector(`script[src="${src}"]`)) return resolve(true);
    const script = document.createElement('script');
    script.src = src;
    script.onload = () => {
      resolve(true);
    };
    script.onerror = () => {
      resolve(false);
    };
    try { document.body.appendChild(script); } catch (e) { console.warn('Script injection blocked by privacy settings', e); }
  });
};

const SendMoneyPage = () => {
  const { entityId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { token, user, isAuthenticated } = useSelector((state) => state.auth);

  const { data: userDetailsData } = useGetCurrentUserDetailsQuery(undefined, {
    skip: !isAuthenticated,
  });
  const currentUser = userDetailsData?.data?.user || user;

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

  const [createSendMoneyOrder, { isLoading: isCreatingOrder }] = useCreateSendMoneyOrderMutation();
  const [verifySendMoneyPayment, { isLoading: isVerifyingPayment }] =
    useVerifySendMoneyPaymentMutation();

  const [entityName, setEntityName] = useState('');
  const [currentBalance, setCurrentBalance] = useState(0);
  const [creditBalanceInInr, setCreditBalanceInInr] = useState(0);

  const [amountToSend, setAmountToSend] = useState('');
  const [creditsToRedeem, setCreditsToRedeem] = useState(0);

  const getAmountValue = () => parseFloat(amountToSend) || 0;

  const { preview } = useCreditRedemptionPreview({
    payableAmountInr: getAmountValue(),
    creditsRequested: creditsToRedeem,
    availableCredits: currentBalance,
    enabled: getAmountValue() > 0,
  });

  useEffect(() => {
    if (!token || !user) {
      toastService.error('Please sign in to send money.');
      navigate(
        `/signin?redirect=${encodeURIComponent(location.pathname + location.search)}&qr=true`,
        { replace: true },
      );
      return;
    }
  }, [token, user, navigate, location]);

  useEffect(() => {
    if (entityData?.data) {
      setEntityName(entityData.data.name);
    }
  }, [entityData]);

  useEffect(() => {
    if (walletData) {
      setCurrentBalance(walletData.creditBalance ?? 0);
      setCreditBalanceInInr(
        walletData.creditBalanceInINR ??
          creditsToInrDisplay(walletData.creditBalance, walletData.creditValueInINR),
      );
    }
  }, [walletData]);

  useEffect(() => {
    if (isEntityError) {
      toastService.error(entityError?.data?.message || 'Failed to load entity details.');
    }
    if (isWalletError) {
      toastService.error(walletError?.data?.message || 'Failed to load wallet balance.');
    }
  }, [isEntityError, entityError, isWalletError, walletError]);

  useEffect(() => {
    if (!preview) return;
    if (creditsToRedeem > preview.maxCreditsRedeemable) {
      setCreditsToRedeem(preview.maxCreditsRedeemable);
    }
  }, [preview, creditsToRedeem]);

  const handleAmountChange = (e) => {
    setAmountToSend(e.target.value);
  };

  const handleCreditsChange = (e) => {
    const val = parseFloat(e.target.value);
    const maxRedeemable = preview?.maxCreditsRedeemable ?? currentBalance;

    if (isNaN(val) || val < 0) {
      setCreditsToRedeem(0);
    } else if (val > maxRedeemable) {
      setCreditsToRedeem(maxRedeemable);
    } else {
      setCreditsToRedeem(val);
    }
  };

  const handleSendMoney = async () => {
    const payableAmount = parseFloat(amountToSend);
    if (isNaN(payableAmount) || payableAmount <= 0) {
      toastService.warn('Please enter a valid amount to send.');
      return;
    }

    try {
      const { data: latestWalletData, isError, error } = await refetchWalletBalance();
      if (isError) {
        toastService.error(error?.data?.message || 'Failed to verify current wallet balance.');
        return;
      }

      const actualBalance = latestWalletData?.creditBalance || 0;
      const actualBalanceInr =
        latestWalletData?.creditBalanceInINR ??
        creditsToInrDisplay(actualBalance, latestWalletData?.creditValueInINR);

      if (creditsToRedeem > actualBalance) {
        toastService.error(
          `Your balance has changed. You only have ${actualBalance} credits (₹${Number(actualBalanceInr).toFixed(2)}) available. Please adjust your amount.`,
        );
        setCurrentBalance(actualBalance);
        setCreditBalanceInInr(actualBalanceInr);
        setCreditsToRedeem(
          Math.min(actualBalance, preview?.maxCreditsRedeemable ?? actualBalance),
        );
        return;
      }

      const orderRes = await createSendMoneyOrder({
        entityId,
        amount: payableAmount,
        pointsToRedeem: creditsToRedeem,
      }).unwrap();

      const { order, transactionId, finalAmount, completed } = orderRes;

      if (completed) {
        toastService.success(`Successfully sent ₹${payableAmount.toFixed(2)} to ${entityName}.`);
        refetchWalletBalance();
        setAmountToSend('');
        setCreditsToRedeem(0);
        navigate('/booking/credits');
        return;
      }

      if (finalAmount === 0) {
        await verifyPaymentBackend({
          transactionId,
          orderId: order.id,
          pointsToRedeem: creditsToRedeem,
        });
        return;
      }

      const scriptLoaded = await loadRazorpayScript('https://checkout.razorpay.com/v1/checkout.js');
      if (!scriptLoaded) {
        return toastService.error('Payment gateway blocked by browser privacy settings. Please disable Advanced Tracking Protection or your ad-blocker temporarily to pay.');
      }

      const options = {
        key: import.meta.env.VITE_RAZORPAY_KEY_ID,
        amount: order.amount,
        currency: order.currency,
        name: 'WorkLeisure',
        description: `Send Money to ${entityName}`,
        order_id: order.id,
        callback_url: `${import.meta.env.VITE_API_BASE_URL}/payment/razorpay-callback?redirect_url=${encodeURIComponent(window.location.origin + '/booking/credits')}`,
        redirect: true,
        prefill: {
          name: currentUser?.name || '',
          email: currentUser?.email || '',
          contact: currentUser?.contact_no || '',
        },
        theme: {
          color: '#14b8a6',
        },
      };

      const paymentObject = new window.Razorpay(options);
      paymentObject.on('payment.failed', function (response) {
        toastService.error(response.error.description || 'Payment Failed');
      });
      paymentObject.open();
    } catch (err) {
      console.error('Error initiating send money:', err);
      toastService.error(err?.data?.message || 'Failed to initiate payment.');
    }
  };

  const verifyPaymentBackend = async (verifyData) => {
    const MAX_RETRIES = 2;
    let lastError = null;

    for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
      try {
        if (attempt > 0) {
          const delay = Math.pow(2, attempt) * 1000;
          await new Promise((resolve) => setTimeout(resolve, delay));
        }

        await verifySendMoneyPayment(verifyData).unwrap();

        const payableAmount = parseFloat(amountToSend);
        toastService.success(`Successfully sent ₹${payableAmount.toFixed(2)} to ${entityName}.`);

        refetchWalletBalance();
        setAmountToSend('');
        setCreditsToRedeem(0);

        navigate('/booking/credits');
        return;
      } catch (retryErr) {
        lastError = retryErr;
        console.warn(
          `[SendMoneyPage] Verify attempt ${attempt + 1}/${MAX_RETRIES + 1} failed:`,
          retryErr,
        );
        if (attempt < MAX_RETRIES) continue;
      }
    }

    toastService.error(
      'Payment received but could not be processed. You will receive an automatic refund within 5-7 business days.',
    );
    console.error(
      '[SendMoneyPage] All verify retries exhausted. Payment captured, sending failed.',
      lastError,
    );
  };

  const overallLoading =
    isEntityLoading || isWalletLoading || isCreatingOrder || isVerifyingPayment;
  const overallError = isEntityError || isWalletError;

  const maxCreditsUsable = preview?.maxCreditsRedeemable ?? 0;
  const maxCreditsUsableInr = preview
    ? creditsToInrDisplay(maxCreditsUsable, preview.creditConfig?.creditValueInINR)
    : 0;
  const creditsDiscountInr = preview?.redeemPointsValueInINR ?? 0;
  const finalPayable = preview?.payableAmount ?? getAmountValue();

  if (overallLoading && !isCreatingOrder && !isVerifyingPayment) {
    return <Loading />;
  }

  if (overallError) {
    return <div className="text-center text-red-500 mt-10">Error loading data.</div>;
  }

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-3xl font-bold text-center mb-6">Send Money to {entityName}</h1>

      <div className="bg-white shadow-md rounded-lg p-6 max-w-md mx-auto">
        <div className="mb-4 flex flex-col items-center justify-between border-b pb-4">
          <div className="text-center">
            <p className="text-lg font-semibold text-gray-700">Your Credits:</p>
            <p className="text-2xl font-bold text-[#0d9488]">
              {currentBalance || 0} pts (₹{Number(creditBalanceInInr).toFixed(2)})
            </p>
          </div>
        </div>

        <div className="mb-4">
          <label className="block text-gray-700 text-sm font-bold mb-2">Amount to Send (₹):</label>
          <input
            type="number"
            value={amountToSend}
            onChange={handleAmountChange}
            className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 transition"
            placeholder="Enter amount e.g. 500"
            min="0"
          />
        </div>

        <div className="mb-6">
          <label className="block text-gray-700 text-sm font-bold mb-2 flex justify-between">
            <span>Credits to Redeem:</span>
            <span className="text-teal-600 font-normal">
              Max: {maxCreditsUsable} pts (₹{Number(maxCreditsUsableInr).toFixed(2)})
            </span>
          </label>
          <input
            type="range"
            min="0"
            max={maxCreditsUsable}
            value={creditsToRedeem}
            onChange={handleCreditsChange}
            className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-teal-600 mb-2"
          />
          <div className="flex gap-2 items-center">
            <span className="font-semibold text-gray-600">pts</span>
            <input
              type="number"
              value={creditsToRedeem}
              onChange={handleCreditsChange}
              className="p-2 border border-gray-300 rounded-md w-full text-center focus:outline-none focus:ring-1 focus:ring-teal-500"
              placeholder="0"
              min="0"
            />
          </div>
        </div>

        <div className="bg-gray-50 p-4 rounded-lg mb-6 border border-gray-100">
          <div className="flex justify-between mb-2 text-sm text-gray-600">
            <span>Total Amount:</span>
            <span>₹{getAmountValue().toFixed(2)}</span>
          </div>
          <div className="flex justify-between mb-2 text-sm text-red-500 font-medium">
            <span>Credits Applied:</span>
            <span>- ₹{creditsDiscountInr.toFixed(2)}</span>
          </div>
          <div className="flex justify-between border-t border-gray-200 pt-2 font-bold text-lg text-gray-800">
            <span>Amount to Pay:</span>
            <span>₹{finalPayable.toFixed(2)}</span>
          </div>
        </div>

        <button
          onClick={handleSendMoney}
          disabled={getAmountValue() <= 0 || overallLoading}
          className="w-full bg-[#0d9488] hover:bg-teal-700 text-white font-bold py-3 px-4 rounded-lg focus:outline-none focus:ring-4 focus:ring-teal-300 disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center justify-center transition-all shadow-md"
        >
          {isCreatingOrder || isVerifyingPayment ? (
            'Processing...'
          ) : (
            <>
              <Icon name="Send" className="mr-2 w-6 h-6" />
              {finalPayable > 0 ? `Pay ₹${finalPayable.toFixed(2)}` : 'Pay using Credits'}
            </>
          )}
        </button>
      </div>
    </div>
  );
};

export default SendMoneyPage;
