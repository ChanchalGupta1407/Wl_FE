import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import {
  useGetUserCreditBalanceQuery,
  useGetUserCreditHistoryQuery,
  useGetTransactionsQuery
} from '../../store/services/bookingApi';
import { useGetSubscriptionStatusQuery } from '../../store/services/subscriptionApi';
import { useNavigate } from 'react-router-dom';
import Icon from '../../components/Icon/Icon';
import DashboardHeader from '../../components/DashboardHeader';
import BookingDetailsModal from './BookingDetailsModal';
import { creditsToInrDisplay } from '../../utils/creditConfig';
import { useGetCreditConfigQuery } from '../../store/services/creditConfigApi';

const formatDateDDMM = (value) => {
  if (!value) return 'N/A';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return 'N/A';
  const day = String(d.getDate()).padStart(2, '0');
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const year = d.getFullYear();
  return `${day}-${month}-${year}`;
};

/** 12-hour time e.g. 02:30 PM */
const formatTime12h = (value) => {
  if (!value) return 'N/A';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return 'N/A';
  return d.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
};

const getStatusStyles = (status) => {
  switch (status?.toLowerCase()) {
    case 'completed':
    case 'success':
      return 'bg-green-50 text-green-700 border-green-200';
    case 'pending':
      return 'bg-orange-50 text-orange-700 border-orange-200';
    case 'failed':
      return 'bg-red-50 text-red-700 border-red-200';
    case 'refunded':
      return 'bg-blue-50 text-blue-700 border-blue-200';
    default:
      return 'bg-gray-50 text-gray-700 border-gray-200';
  }
};

const getTransactionIcon = (txn) => {
  if (txn?.isFoodOrder) return { name: 'Restaurant', color: 'text-orange-600', bg: 'bg-orange-100' };
  const type = txn?.type || '';
  if (type.toLowerCase().includes('subscription')) return { name: 'Subscription', color: 'text-purple-600', bg: 'bg-purple-100' };
  if (type.toLowerCase().includes('event')) return { name: 'EventSpace', color: 'text-blue-600', bg: 'bg-blue-100' };
  if (type.toLowerCase().includes('refund')) return { name: 'RefreshIcon', color: 'text-blue-600', bg: 'bg-blue-100' };
  return { name: 'Bookings', color: 'text-teal-600', bg: 'bg-teal-100' };
};

const BookingCredits = () => {
  const { data: creditConfig } = useGetCreditConfigQuery();
  const [activeTab, setActiveTab] = useState('overview'); // overview, payments, credits
  const [isLoading, setIsLoading] = useState(true);
  const [selectedBooking, setSelectedBooking] = useState(null);
  
  // Pagination State
  const [paymentsPage, setPaymentsPage] = useState(1);
  const [creditsPage, setCreditsPage] = useState(1);
  const limit = 10;
  
  const userId = useSelector((store) => store.auth.user?.id);
  const navigate = useNavigate();

  const { data: creditData, isLoading: isFetching, error, refetch } = useGetUserCreditBalanceQuery(userId, { skip: !userId, refetchOnMountOrArgChange: true });
  const { data: historyData, isLoading: isHistoryFetching, isFetching: isHistoryReFetching } = useGetUserCreditHistoryQuery({ userId, page: creditsPage, limit }, { skip: !userId });
  const { data: paymentsData, isLoading: isPaymentsFetching, isFetching: isPaymentsReFetching } = useGetTransactionsQuery({ userId, page: paymentsPage, limit }, { skip: !userId });
  const { data: subscriptionData } = useGetSubscriptionStatusQuery(undefined, { skip: !userId });

  useEffect(() => {
    if (userId && !isFetching && !creditData && !error) {
      try { refetch?.(); } catch (e) { console.error('Refetch failed', e); }
    }
  }, [userId, isFetching, creditData, error, refetch]);

  useEffect(() => {
    const timer = setTimeout(() => { setIsLoading(isFetching); }, 300);
    return () => clearTimeout(timer);
  }, [isFetching]);

  if (!userId) return <p className="text-center p-4">Please log in to view your payment management</p>;

  const isNotFoundError = !!error && (error.status === 400 || error.originalStatus === 400 || error?.data?.status === 400 || (typeof error?.data === 'string' && /not ?found/i.test(error.data)));

  if (error && !isNotFoundError) {
    return (
      <div className="text-center p-8">
        <div className="bg-red-50 border-l-4 border-red-500 p-4 mb-4 rounded-r-lg">
          <div className="flex">
            <Icon name="Warning" className="h-5 w-5 text-red-500 flex-shrink-0" />
            <p className="text-sm text-red-600 ml-3 font-medium">Error loading data: {error.message || 'Please try again'}</p>
          </div>
        </div>
        <button onClick={refetch} disabled={isLoading} className="inline-flex items-center px-5 py-2.5 bg-teal-600 text-white rounded-lg shadow-md hover:bg-teal-700 transition">
          {isLoading ? 'Loading...' : 'Retry'}
        </button>
      </div>
    );
  }

  const safeCreditData = isNotFoundError ? { bookings: [], totalCreditPoints: 0, creditBalance: 0 } : (creditData || { bookings: [], totalCreditPoints: 0, creditBalance: 0 });
  const creditHistoryData = historyData?.data || [];
  const creditTotalPages = historyData?.totalPages || 1;
  
  const paymentHistoryData = paymentsData?.data || [];
  const paymentTotalPages = paymentsData?.totalPages || 1;
  
  const activeSub = subscriptionData?.data || null;

  const totalAvailablePoints = safeCreditData.creditBalance ?? safeCreditData.totalCreditPoints ?? 0;
  const creditBalanceInInr =
    safeCreditData.creditBalanceInINR ??
    (creditConfig?.creditValueInINR != null
      ? creditsToInrDisplay(totalAvailablePoints, creditConfig.creditValueInINR)
      : null);
  const pointsToNextReward = Math.max(0, 100 - (totalAvailablePoints % 100));
  const progressPercentage = Math.min(100, totalAvailablePoints % 100 || 0);

  const renderPagination = (currentPage, totalPages, setPageFn, isUpdating) => {
    if (totalPages <= 1) return null;
    return (
      <div className="flex items-center justify-between px-6 py-4 border-t border-gray-100 bg-gray-50/50">
        <button
          onClick={() => setPageFn(Math.max(1, currentPage - 1))}
          disabled={currentPage === 1 || isUpdating}
          className={`px-4 py-2 text-sm font-semibold rounded-lg flex items-center gap-2 transition ${
            currentPage === 1 || isUpdating ? 'text-gray-400 bg-gray-100 cursor-not-allowed' : 'text-teal-700 bg-teal-50 hover:bg-teal-100'
          }`}
        >
          <Icon name="LeftArrow" className="w-4 h-4" /> Previous
        </button>
        <div className="text-sm text-gray-600 font-medium flex items-center gap-2">
          Page {currentPage} of {totalPages}
          {isUpdating && <Icon name="RefreshIcon" className="animate-spin w-4 h-4 text-teal-600" />}
        </div>
        <button
          onClick={() => setPageFn(Math.min(totalPages, currentPage + 1))}
          disabled={currentPage === totalPages || isUpdating}
          className={`px-4 py-2 text-sm font-semibold rounded-lg flex items-center gap-2 transition ${
            currentPage === totalPages || isUpdating ? 'text-gray-400 bg-gray-100 cursor-not-allowed' : 'text-teal-700 bg-teal-50 hover:bg-teal-100'
          }`}
        >
          Next <Icon name="RightArrow" className="w-4 h-4" />
        </button>
      </div>
    );
  };

  const renderOverview = () => (
    <div className="space-y-6 animate-fadeIn">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Modern Wallet Card */}
        <div className="bg-gradient-to-br from-teal-700 via-teal-600 to-teal-500 text-white rounded-2xl p-6 shadow-xl relative overflow-hidden flex flex-col justify-between min-h-[180px]">
          {/* Glassmorphism Accents */}
          <div className="absolute top-0 right-0 -mt-10 -mr-10 w-48 h-48 bg-white opacity-10 rounded-full blur-2xl"></div>
          <div className="absolute bottom-0 left-0 -mb-10 -ml-10 w-32 h-32 bg-teal-300 opacity-20 rounded-full blur-xl"></div>
          
          <div className="relative z-10 flex justify-between items-start">
            <div className="bg-white/20 p-3 rounded-xl backdrop-blur-md shadow-inner">
              <Icon name="WalletWhite" className="w-10 h-10 drop-shadow-md" />
            </div>
            <span className="text-teal-50 bg-teal-800/40 px-3 py-1 rounded-full text-xs font-semibold tracking-wider uppercase backdrop-blur-sm border border-teal-500/30">
              WorkLeisure Pay
            </span>
          </div>

          <div className="relative z-10 mt-6">
            <h2 className="text-teal-100 font-medium text-sm mb-1">Available Wallet Balance</h2>
            <div className="flex items-baseline gap-2">
              <p className="text-5xl font-extrabold tracking-tight">
                ₹{creditBalanceInInr != null ? Number(creditBalanceInInr).toFixed(2) : '…'}
              </p>
              <span className="text-teal-100 font-medium text-lg">
                ({totalAvailablePoints} credits)
              </span>
            </div>
          </div>
        </div>

        {/* Modern Subscription Card */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 flex flex-col justify-between min-h-[180px] hover:shadow-md transition duration-300">
          <div>
            <div className="flex justify-between items-start mb-4">
              <div className="flex items-center gap-3">
                <div className="bg-gray-50 p-3 rounded-xl border border-gray-100">
                  <Icon name="StarFilled" className="w-6 h-6 text-yellow-500" />
                </div>
                <h2 className="text-lg font-semibold text-gray-800">Subscription</h2>
              </div>
              {activeSub?.status === 'active' && (
                <span className="relative flex h-3 w-3 mt-2 mr-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
                </span>
              )}
            </div>
            
            {activeSub?.status === 'active' ? (
              <div className="mt-4">
                <p className="text-2xl font-bold text-gray-900 capitalize tracking-tight">
                  {activeSub.planId?.name || 'Pro Plan'}
                </p>
                <div className="flex items-center gap-2 mt-2">
                  <Icon name="CalenderIcon" className="w-4 h-4 text-gray-400" />
                  <p className="text-sm font-medium text-gray-500">
                    Renews on {new Date(activeSub.endDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </p>
                </div>
              </div>
            ) : (
              <div className="mt-6">
                <p className="text-gray-500 font-medium mb-3">No active membership</p>
                <button onClick={() => navigate('/booking/subscription')} className="group inline-flex items-center text-teal-600 font-bold text-sm">
                  View Plans <Icon name="RightArrow" className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform" />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Rules UI */}
      <div className="bg-white rounded-2xl p-6 lg:p-8 shadow-sm border border-gray-100">
        <div className="flex items-center gap-3 mb-6">
          <div className="bg-teal-50 p-2 rounded-lg">
            <Icon name="Information" className="w-6 h-6 text-teal-600" />
          </div>
          <h2 className="font-bold text-xl text-gray-800">How Credits Work</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-gray-50 rounded-xl p-5 border border-gray-100">
            <h3 className="font-bold text-gray-900 mb-2 flex items-center gap-2"><Icon name="Coins" className="w-8 h-8" /> Earn</h3>
            <p className="text-sm text-gray-600 leading-relaxed">
              Earn up to <b>{creditConfig?.spendCashbackPercent ?? '—'}%</b> of your cash spend as credits
              when a booking
              or order is successfully completed.
            </p>
          </div>
          <div className="bg-gray-50 rounded-xl p-5 border border-gray-100">
            <h3 className="font-bold text-gray-900 mb-2 flex items-center gap-2"><Icon name="Wallet" className="w-8 h-8" /> Value</h3>
            <p className="text-sm text-gray-600 leading-relaxed"><b>{creditConfig?.creditRateLabel || 'Loading rate…'}</b>. Use credits directly during your next checkout.</p>
          </div>
          <div className="bg-gray-50 rounded-xl p-5 border border-gray-100">
            <h3 className="font-bold text-gray-900 mb-2 flex items-center gap-2"><Icon name="Clock" className="w-8 h-8" /> Expiry</h3>
            <p className="text-sm text-gray-600 leading-relaxed">Redeem points in-app for future bookings. Points expire <b>{creditConfig?.creditExpiryDays || 7} days</b> after being credited.</p>
          </div>
        </div>
      </div>
    </div>
  );

  const renderPaymentHistory = () => (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden animate-fadeIn">
      <div className="p-6 border-b border-gray-100 flex justify-between items-center">
        <h2 className="font-bold text-xl text-gray-800">All Payment Transactions</h2>
        <p className="text-xs text-gray-400 font-medium">Bookings · Food Orders · Subscriptions</p>
      </div>
      
      {isPaymentsFetching && !isPaymentsReFetching ? (
        <div className="p-12 text-center"><Icon name="RefreshIcon" className="animate-spin h-8 w-8 mx-auto text-teal-600" /></div>
      ) : paymentHistoryData.length > 0 ? (
        <>
          <div className="overflow-hidden hide-scrollbar">
            <div className={`w-full divide-y divide-gray-50 transition-opacity duration-300 ${isPaymentsReFetching ? 'opacity-50' : 'opacity-100'}`}>
              {paymentHistoryData.map((txn) => {
                const iconData = getTransactionIcon(txn);
                const isFoodOrder = Boolean(txn.isFoodOrder);
                const isCreditOnly = txn.paymentId === 'CREDIT_ONLY' || txn.paymentMethod === 'credits';
                const displayId = isCreditOnly ? 'Paid via Credits' : (txn.paymentId ? `ID: ${txn.paymentId}` : null);
                const isRefunded = txn.status === 'refunded' || txn.paymentStatus === 'REFUNDED' || txn.refundStatus === 'processed';

                // Build display title
                let displayTitle = txn.type ? txn.type.replace(/_/g, ' ') : 'Payment';
                if (isFoodOrder) {
                  const entityName = txn.foodEntity?.name || txn.entity?.name || 'Restaurant';
                  displayTitle = txn.isRefundEvent ? `Food Order Cancelled · ${entityName}` : `Food Order · ${entityName}`;
                  if (txn.orderNumber) displayTitle += ` · #${txn.orderNumber.split('-').pop()}`;
                }

                // Refund destination label for food orders
                let refundLabel = null;
                if (isFoodOrder && txn.isRefundEvent) {
                  refundLabel = txn.refundMode === 'credits'
                    ? '👛 Refunded to Wallet Credits (Instant)'
                    : '💳 Refunded to Original Payment Method (5-7 days)';
                }

                return (
                  <div key={txn._id} className="p-4 lg:px-6 hover:bg-gray-50/80 transition group">
                    <div className="flex items-center justify-between">
                      <div className="flex flex-1 items-center gap-3 sm:gap-4 min-w-0">
                        <div className={`w-12 h-12 sm:w-14 sm:h-14 rounded-full flex items-center justify-center ${iconData.bg} shrink-0 group-hover:scale-105 transition-transform`}>
                          <Icon name={iconData.name} className={`w-6 h-6 sm:w-8 sm:h-8 ${iconData.color} opacity-90`} />
                        </div>
                        <div className="overflow-hidden min-w-0 flex-1">
                          <p className="font-semibold text-gray-900 capitalize text-sm lg:text-base truncate">
                            {displayTitle}
                          </p>
                          <div className="flex flex-wrap items-center gap-1 sm:gap-2 text-[11px] sm:text-xs font-medium text-gray-500 mt-1">
                            <span className="whitespace-nowrap">
                              {formatDateDDMM(txn.createdAt)} • {formatTime12h(txn.createdAt)}
                            </span>
                            {displayId && (
                              <>
                                <span className="w-1 h-1 bg-gray-300 rounded-full hidden sm:inline-block"></span>
                                <span className="font-mono bg-gray-100 px-1.5 py-0.5 rounded text-gray-600 truncate max-w-[90px] sm:max-w-[120px] lg:max-w-[200px]">
                                  {displayId}
                                </span>
                              </>
                            )}
                            {isFoodOrder && txn.paymentMethod && (
                              <span className="hidden sm:inline-block bg-orange-50 text-orange-700 px-1.5 py-0.5 rounded text-[10px] font-bold uppercase border border-orange-100">
                                {txn.paymentMethod === 'credits' ? '👛 Credits' : txn.paymentMethod === 'partial' ? '💳+👛 Partial' : '💳 Online'}
                              </span>
                            )}
                          </div>
                          {refundLabel && (
                            <p className="text-[11px] text-teal-700 font-semibold mt-1 bg-teal-50 px-2 py-0.5 rounded-md inline-block border border-teal-100">
                              {refundLabel}
                            </p>
                          )}
                          {isFoodOrder && txn.cancellationReason && (
                            <p className="text-[10px] text-gray-400 italic mt-0.5">
                              Reason: "{txn.cancellationReason}"
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="text-right shrink-0 ml-2 sm:ml-4">
                        {isFoodOrder ? (
                          <p className={`font-bold text-base sm:text-lg ${txn.isRefundEvent ? 'text-green-600' : 'text-gray-900'}`}>
                            {txn.isRefundEvent ? '+' : '-'}₹{txn.finalAmount || txn.amount || 0}
                          </p>
                        ) : (
                          <p className="font-bold text-gray-900 text-base sm:text-lg">₹{txn.finalAmount || txn.amount || 0}</p>
                        )}
                        {!txn.isRefundEvent && isRefunded && txn.refundAmount > 0 && (
                          <p className="text-[10px] text-teal-600 font-semibold">↩ ₹{txn.refundAmount} refunded</p>
                        )}
                        <span className={`inline-block mt-1 px-2 py-0.5 rounded-full text-[9px] sm:text-[10px] uppercase font-bold tracking-wider border ${getStatusStyles(txn.status)}`}>
                          {txn.status || 'Success'}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
          {renderPagination(paymentsPage, paymentTotalPages, setPaymentsPage, isPaymentsReFetching)}
        </>
      ) : (
        <div className="py-16 text-center text-gray-500">
          <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4 border border-gray-100">
            <Icon name="Bookings" className="w-10 h-10 text-gray-300" />
          </div>
          <h3 className="text-lg font-semibold text-gray-800">No Payments Yet</h3>
          <p className="text-sm mt-1">Your transaction history will appear here.</p>
        </div>
      )}
    </div>
  );

  const renderCreditHistory = () => (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden animate-fadeIn">
      <div className="p-6 border-b border-gray-100 flex justify-between items-center">
        <h2 className="font-bold text-xl text-gray-800">Credit Point History</h2>
        <p className="text-xs text-gray-400 font-medium">Earned · Redeemed · Refunded</p>
      </div>
      
      {isHistoryFetching && !isHistoryReFetching ? (
        <div className="p-12 text-center"><Icon name="RefreshIcon" className="animate-spin h-8 w-8 mx-auto text-teal-600" /></div>
      ) : creditHistoryData.length > 0 ? (
        <>
          <div className="overflow-hidden hide-scrollbar">
            <div className={`w-full divide-y divide-gray-50 transition-opacity duration-300 ${isHistoryReFetching ? 'opacity-50' : 'opacity-100'}`}>
              {creditHistoryData.map((item) => {
                const isPositive = item.points > 0;
                
                let displayTitle = item.bookingId?.booking_name || item.remarks || 'Credit Transaction';
                if (item.source === 'CANCELLATION_CREDIT_RESTORE') {
                  displayTitle = `Restored Redeemed Credits (${item.bookingId?.booking_name || 'Booking'})`;
                } else if (item.source === 'CANCELLATION_POINTS_REVOKED') {
                  displayTitle = `Revoked Earned Credits (${item.bookingId?.booking_name || 'Booking'})`;
                } else if (item.source === 'CANCELLATION_REFUND') {
                  if (item.onModel === 'FoodOrder' || item.remarks?.toLowerCase().includes('food order')) {
                    displayTitle = `Cancellation Refund Credits (Food Order)`;
                  } else {
                    displayTitle = `Cancellation Refund Credits (${item.bookingId?.booking_name || 'Booking'})`;
                  }
                } else if (item.source === 'BOOKING_DISCOUNT') {
                  displayTitle = `Redeemed for Booking (${item.bookingId?.booking_name || 'Booking'})`;
                } else if (item.source === 'BOOKING_PAYMENT') {
                  displayTitle = `Earned Cashback (${item.bookingId?.booking_name || 'Booking'})`;
                } else if (item.source === 'FOOD_ORDER_PAYMENT') {
                  displayTitle = `Earned Cashback · Food Order`;
                } else if (item.source === 'ADMIN_GRANT' && item.remarks?.includes('cancelled food order')) {
                  displayTitle = `Food Order Refund · Wallet Credits`;
                }

                let badgeText = item.status || 'PROCESSED';
                if (item.source === 'CANCELLATION_CREDIT_RESTORE') badgeText = 'RESTORED';
                else if (item.source === 'CANCELLATION_POINTS_REVOKED') badgeText = 'REVOKED';
                else if (item.source === 'CANCELLATION_REFUND') badgeText = 'REFUNDED';
                else if (item.source === 'BOOKING_DISCOUNT') badgeText = 'REDEEMED';
                else if (item.source === 'FOOD_ORDER_PAYMENT') badgeText = 'FOOD CASHBACK';
                else if (item.source === 'ADMIN_GRANT') badgeText = 'FOOD REFUND';

                return (
                  <div key={item._id} className="p-4 lg:px-6 hover:bg-gray-50/80 transition flex items-center justify-between group">
                    <div className="flex flex-1 items-center gap-3 sm:gap-4 min-w-0">
                      <div className={`w-10 h-10 sm:w-12 sm:h-12 rounded-full flex items-center justify-center shrink-0 ${isPositive ? 'bg-green-100' : 'bg-red-100'} group-hover:scale-105 transition-transform`}>
                        <Icon name={isPositive ? 'UpArrow' : 'DownArrow'} className={`w-4 h-4 sm:w-5 sm:h-5 ${isPositive ? 'text-green-600' : 'text-red-600'}`} />
                      </div>
                      <div className="overflow-hidden min-w-0 flex-1">
                        <p className="font-semibold text-gray-900 text-sm lg:text-base truncate">
                          {displayTitle}
                        </p>
                        <p className="text-[11px] sm:text-xs font-medium text-gray-500 mt-1 truncate">
                          {formatDateDDMM(item.createdAt)} • {formatTime12h(item.createdAt)}
                          {item.remarks && item.remarks !== displayTitle && (
                            <span className="text-gray-400 block text-[10px] mt-0.5 truncate">{item.remarks}</span>
                          )}
                        </p>
                        {(item.bookingId || (item.sourceId && item.sourceId.booking_type)) && (
                          <button onClick={() => setSelectedBooking(item.bookingId || item.sourceId)} className="text-teal-600 text-[11px] sm:text-xs font-semibold hover:underline mt-1 sm:mt-1.5 inline-block">
                            View Source Details
                          </button>
                        )}
                      </div>
                    </div>
                    <div className="text-right shrink-0 ml-2 sm:ml-4">
                      <p className={`font-bold text-base sm:text-lg lg:text-xl ${isPositive ? 'text-green-600' : 'text-red-600'}`}>
                        {isPositive ? '+' : ''}{item.points}
                      </p>
                      <span className={`inline-block mt-1 px-2 py-0.5 rounded-full text-[9px] sm:text-[10px] uppercase font-bold tracking-wider border ${getStatusStyles(badgeText)}`}>
                        {badgeText}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
          {renderPagination(creditsPage, creditTotalPages, setCreditsPage, isHistoryReFetching)}
        </>
      ) : (
        <div className="py-16 text-center">
          <div className="bg-teal-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-5 border border-teal-100">
            <Icon name="Coins" className="w-10 h-10 text-teal-600" />
          </div>
          <h4 className="text-lg font-bold text-gray-800">No Credit History Yet</h4>
          <p className="text-gray-500 mt-2 text-sm max-w-md mx-auto">Book a space or refer a friend to start earning points!</p>
          
          <div className="mt-8 bg-gray-50 p-6 rounded-2xl border border-gray-100 max-w-sm mx-auto shadow-inner">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-bold text-gray-700">Next Reward Progress</span>
              <span className="text-xs font-bold bg-teal-100 text-teal-800 px-2.5 py-1 rounded-md">{totalAvailablePoints} / 100</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2.5 overflow-hidden">
              <div className="bg-gradient-to-r from-teal-500 to-emerald-400 h-full rounded-full transition-all duration-1000 ease-out" style={{ width: `${progressPercentage}%` }} />
            </div>
            <p className="text-xs font-medium text-gray-500 mt-4 bg-white py-1.5 px-3 rounded-md border border-gray-100 inline-block">
              {pointsToNextReward > 0 ? `Earn ${pointsToNextReward} more points for a reward` : 'Redeemable balance available!'}
            </p>
          </div>
        </div>
      )}
    </div>
  );

  return (
    <>
      <DashboardHeader title="Payment Management" />
      <div className="min-h-screen bg-[#f8fafc] md:pb-20 pb-10">
        <main className="p-4 sm:p-6 lg:p-8 max-w-6xl mx-auto w-full">
          
          {/* Sleek Pill Tabs Navigation */}
          <div className="flex overflow-x-auto hide-scrollbar mb-8 bg-white p-1.5 rounded-xl border border-gray-100 shadow-sm w-fit max-w-full">
            {[
              { id: 'overview', label: 'Overview', icon: 'Home' },
              { id: 'payments', label: 'All Payments', icon: 'Bookings' },
              { id: 'credits', label: 'Credit History', icon: 'Coins' }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-3 px-6 py-3 text-sm font-semibold rounded-lg transition-all whitespace-nowrap ${
                  activeTab === tab.id
                    ? 'bg-teal-50 text-teal-700 shadow-sm'
                    : 'text-gray-500 hover:text-gray-800 hover:bg-gray-50'
                }`}
              >
                <Icon name={tab.icon} className={`w-8 h-8 transition-colors ${activeTab === tab.id ? 'opacity-100' : 'opacity-75'}`} />
                {tab.label}
              </button>
            ))}
          </div>

          {/* Tab Content Rendering */}
          <div className="transition-all duration-300">
            {activeTab === 'overview' && renderOverview()}
            {activeTab === 'payments' && renderPaymentHistory()}
            {activeTab === 'credits' && renderCreditHistory()}
          </div>
        </main>
      </div>

      {selectedBooking && <BookingDetailsModal booking={selectedBooking} onClose={() => setSelectedBooking(null)} />}
    </>
  );
};

export default BookingCredits;
