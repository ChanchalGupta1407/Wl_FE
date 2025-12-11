import React, { useState, useEffect } from 'react';

import { useSelector } from 'react-redux';
import { useGetUserCreditBalanceQuery } from '../../store/services/bookingApi';
import { useNavigate } from 'react-router-dom';
import Icon from '../../components/Icon/Icon';

const BookingCredits = () => {
  const [showAll, setShowAll] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const userId = useSelector((store) => store.auth.user?.id);
  const navigate = useNavigate();

  const {
    data: creditData,
    isLoading: isFetching,
    error,
    refetch,
  } = useGetUserCreditBalanceQuery(userId, {
    skip: !userId,
    refetchOnMountOrArgChange: true,
  });

  useEffect(() => {
    if (userId && !isFetching && !creditData && !error) {
      try {
        refetch?.();
      } catch (e) {
        console.error('Refetch failed in BookingCredits', e);
      }
    }
  }, [userId, isFetching, creditData, error, refetch]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(isFetching);
    }, 300);
    return () => clearTimeout(timer);
  }, [isFetching]);

  if (!userId) return <p className="text-center p-4">Please log in to view your credits</p>;

  // If API returns 404 (route not found / no credit record), treat it as empty data
  const isNotFoundError =
    !!error &&
    (error.status === 400 ||
      error.originalStatus === 400 ||
      error?.data?.status === 400 ||
      (typeof error?.data === 'string' && /not ?found/i.test(error.data)));

  // Non-404 errors: show error UI with retry
  if (error && !isNotFoundError) {
    return (
      <div className="text-center p-8">
        <div className="bg-red-50 border-l-4 border-red-500 p-4 mb-4">
          <div className="flex">
            <div className="flex-shrink-0">
              <Icon name="Warning" className="h-5 w-5 text-red-500" />
            </div>
            <div className="ml-3">
              <p className="text-sm text-red-700">
                Error loading credits: {error.message || 'Please try again'}
              </p>
            </div>
          </div>
        </div>
        <button
          onClick={refetch}
          disabled={isLoading}
          className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm white-text bg-emerald-600 hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-500"
        >
          {isLoading ? (
            <>
              <Icon name="RefreshIcon" className="animate-spin -ml-1 mr-2 h-4 w-4" />
              Loading...
            </>
          ) : (
            'Retry'
          )}
        </button>
      </div>
    );
  }

  // fallback to empty credit data so UI renders empty state
  const safeCreditData = isNotFoundError
    ? { bookings: [], totalCreditPoints: 0, creditBalance: 0 }
    : creditData || { bookings: [], totalCreditPoints: 0, creditBalance: 0 };

  const creditHistoryData = safeCreditData.bookings || [];
  // Use creditBalance if present, otherwise fallback to totalCreditPoints
  const totalAvailablePoints = safeCreditData.creditBalance ?? safeCreditData.totalCreditPoints ?? 0;
  const displayedHistory = showAll ? creditHistoryData : creditHistoryData.slice(0, 3);
  // Points to next reward (showing progress to next 100 points)
  const pointsToNextReward = Math.max(0, 100 - (totalAvailablePoints % 100));
  const progressPercentage = Math.min(100, totalAvailablePoints % 100 || 0);

  // Handle points redemption
  // const handleRedeem = async (points) => {
  //   if (!userId || points <= 0) return;

  //   try {
  //     await addCredit({
  //       userId,
  //       amount: points,
  //     }).unwrap();

  //     toast.success(`Successfully redeemed ${points} points!`);
  //     setShowRedeemModal(false);
  //     refetch();
  //   } catch (err) {
  //     console.error('Failed to redeem points:', err);
  //     toast.error(err?.data?.message || 'Failed to redeem points. Please try again.');
  //   }
  // };

  return (
    <div className="min-h-screen bg-gray-50 overflow-x-hidden">
      {/* Top Banner */}
      <div className="bg-emerald-100 text-black px-3 sm:px-4 py-4 text-sm sm:text-base text-center shadow-sm">
        <p className="max-w-4xl mx-auto">
          Earn <b>1 point for every ₹1 spent</b> — redeemable as wallet money for future bookings.
        </p>
      </div>

      <main className="p-3 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 max-w-7xl mx-auto">
        {/* ✅ CREDIT HISTORY */}
        <section className="bg-white rounded-xl shadow p-4 sm:p-6 lg:col-span-8">
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 mb-4 text-center sm:text-left">
            <h2 className="font-semibold text-lg sm:text-xl flex items-center justify-center sm:justify-start gap-2">
              Credit History
              <Icon name="DoubleDownArrow" className="w-5 h-5 text-emerald-600" />
            </h2>

            <button
              onClick={() => setShowAll(!showAll)}
              className="text-white text-sm font-medium bg-emerald-600 rounded-md 
            px-4 py-2 shadow hover:bg-emerald-700 transition w-full sm:w-auto"
            >
              {showAll ? 'Show Less' : 'View All'}
            </button>
          </div>

          <div className="divide-y">
            {isLoading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="animate-pulse bg-gray-100 rounded-lg p-4 h-24"></div>
                ))}
              </div>
            ) : displayedHistory.length > 0 ? (
              displayedHistory.map((item) => (
                <div
                  key={item.bookingId}
                  className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2 py-4 text-center sm:text-left"
                >
                  <div className="w-full">
                    <p className="font-medium text-sm sm:text-base break-words">
                      {item.bookingName} - {item.bookingType}
                    </p>
                    <p className="text-emerald-600 text-xs sm:text-sm">
                      {new Date(item.bookingStartDate).toLocaleDateString()} -{' '}
                      {new Date(item.bookingEndDate).toLocaleDateString()}
                    </p>
                    <p className="text-gray-500 text-xs">Amount: ₹{item.bookingAmount}</p>
                  </div>

                  <div className="text-center sm:text-right text-xs sm:text-sm">
                    {item.creditPoints > 0 && (
                      <p className="font-semibold text-emerald-500">
                        +{item.creditPoints} Points Earned
                      </p>
                    )}

                    {item.redeemedPoints > 0 && (
                      <p className="font-semibold text-red-500">
                        −{item.redeemedPoints} Points Redeemed
                      </p>
                    )}

                    {item.creditedAt && (
                      <p className="text-green-600 text-xs">
                        Credited on {new Date(item.creditedAt).toLocaleDateString()}
                      </p>
                    )}

                    {item.redeemedAt && (
                      <p className="text-red-600 text-xs">
                        Redeemed on {new Date(item.redeemedAt).toLocaleDateString()}
                      </p>
                    )}
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center p-6 sm:p-8 bg-gradient-to-br from-gray-50 to-emerald-50 rounded-xl border-2 border-dashed border-gray-200">
                <div className="bg-white p-5 rounded-full inline-flex items-center justify-center shadow border">
                  <Icon name="Coins" className="w-10 h-10 text-emerald-500" />
                </div>

                <h4 className="text-lg sm:text-xl font-semibold text-gray-800 mt-4">
                  No Credit History Yet
                </h4>

                <p className="text-gray-600 mt-2 text-sm sm:text-base max-w-md mx-auto">
                  Start earning points with your first booking!
                </p>

                <div className="mt-6 bg-white p-4 rounded-lg border max-w-sm mx-auto">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium">Your Progress</span>
                    <span className="text-xs bg-emerald-100 text-emerald-800 px-2 py-1 rounded-full">
                      {totalAvailablePoints} / 100
                    </span>
                  </div>

                  <div className="w-full bg-gray-200 rounded-full h-2.5">
                    <div
                      className="bg-emerald-500 h-2.5 rounded-full transition-all"
                      style={{ width: `${progressPercentage}%` }}
                    />
                  </div>

                  <p className="text-xs text-gray-500 mt-2 text-center">
                    {pointsToNextReward > 0
                      ? `${pointsToNextReward} more points to earn reward`
                      : 'You can redeem now!'}
                  </p>
                </div>

                <button
                  onClick={() => navigate('/workspace')}
                  className="mt-6 px-6 py-3 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 text-sm font-medium shadow transition flex items-center justify-center gap-2 mx-auto"
                >
                  Start Earning Points
                  <Icon name="RightArrow" className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        </section>

        {/* ✅ SIDEBAR */}
        <section className="lg:col-span-4 space-y-4">
          {/* Available Points */}
          <div className="bg-gradient-to-br from-emerald-600 to-emerald-700 text-white rounded-xl p-4 sm:p-6 shadow-lg text-center">
            <h2 className="text-sm sm:text-base text-emerald-100">Available Points</h2>

            <div className="flex items-center justify-center gap-3 mt-3">
              <div className="bg-white/20 p-3 rounded-full">
                <Icon name="Coins" className="w-6 h-6" />
              </div>

              <p className="text-4xl sm:text-5xl font-bold">{totalAvailablePoints}</p>
            </div>

            <p className="text-emerald-100 text-sm sm:text-lg mt-2">
              ₹{totalAvailablePoints} Wallet Money
            </p>
            <p className="text-emerald-100 text-xs mt-1">(1 point = ₹1)</p>
          </div>

          {/* Rewards Info */}
          <div className="bg-emerald-100 text-black rounded-xl p-4 sm:p-6 shadow">
            <h2 className="font-semibold text-lg sm:text-xl mb-2">How Credits Work</h2>

            <ul className="list-disc list-inside space-y-1 text-sm sm:text-base">
              <li>Earn 1 point per ₹1</li>
              <li>1 point = ₹1 wallet money</li>
              <li>Redeemable only in app</li>
              <li>Points never expire</li>
            </ul>

            <p className="text-xs sm:text-sm mt-3">Wallet money cannot be withdrawn.</p>
          </div>
        </section>
      </main>
    </div>
  );
};

export default BookingCredits;
