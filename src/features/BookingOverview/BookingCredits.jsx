import React, { useState, useEffect } from 'react';
import { ArrowUpDown, Coins, X, Check, AlertCircle, RefreshCw, ArrowRight } from 'lucide-react';
import { useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import BookingHeader from '../../components/BookingHeader';
import {
  useAddCreditMutation,
  useGetUserCreditPointsQuery,
} from '../../store/services/bookingApi';

// Confirmation Modal Component
const RedeemConfirmation = ({ isOpen, onClose, points, onConfirm, isLoading }) => {
  const [pointsToRedeem, setPointsToRedeem] = useState(points);
  
  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (pointsToRedeem > 0 && pointsToRedeem <= points) {
      onConfirm(pointsToRedeem);
    }
  };
s
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg p-6 w-full max-w-md">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-xl font-semibold">Redeem Points</h3>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
            <X className="w-6 h-6" />
          </button>
        </div>
        
        <form onSubmit={handleSubmit}>
          <div className="space-y-4">
            <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4">
              <div className="flex">
                <div className="flex-shrink-0">
                  <AlertCircle className="h-5 w-5 text-yellow-400" />
                </div>
                <div className="ml-3">
                  <p className="text-sm text-yellow-700">
                    2 points = ₹1 wallet money. Minimum 100 points required to redeem.
                  </p>
                </div>
              </div>
            </div>

            <div>
              <label htmlFor="points" className="block text-sm font-medium text-gray-700 mb-1">
                Points to Redeem (Max: {points})
              </label>
              <input
                type="number"
                id="points"
                min="100"
                max={points}
                step="1"
                value={pointsToRedeem}
                onChange={(e) => setPointsToRedeem(Number(e.target.value))}
                className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                required
              />
              <p className="text-xs text-gray-500 mt-1">
                You'll get: ₹{pointsToRedeem} wallet money (1 point = ₹1)
              </p>
            </div>

            <div className="flex justify-end space-x-3 pt-4">
              <button
                type="button"
                onClick={onClose}
                disabled={isLoading}
                className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-500"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isLoading || pointsToRedeem < 1 || pointsToRedeem > points}
                className={`px-4 py-2 border border-transparent rounded-md shadow-sm text-white bg-emerald-600 hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-500 ${
                  (isLoading || pointsToRedeem < 1 || pointsToRedeem > points) ? 'opacity-50 cursor-not-allowed' : ''
                }`}
              >
                {isLoading ? 'Processing...' : 'Redeem Points'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

const BookingCredits = () => {
  const [showAll, setShowAll] = useState(false);
  const [showRedeemModal, setShowRedeemModal] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const userId = useSelector((store) => store.auth.user?.id);

  // Fetch user's total credits and credit history
  const {
    data: creditData,
    isLoading: isFetching,
    error,
    refetch,
  } = useGetUserCreditPointsQuery(userId, { 
    skip: !userId,
    refetchOnMountOrArgChange: true
  });

  const [addCredit, { isLoading: isRedeeming }] = useAddCreditMutation();

  useEffect(() => {
    // Add a small delay to prevent flash of loading state
    const timer = setTimeout(() => {
      setIsLoading(isFetching);
    }, 300);
    return () => clearTimeout(timer);
  }, [isFetching]);

  if (!userId) return <p className="text-center p-4">Please log in to view your credits</p>;
  
  // Error state with retry button
  if (error) {
    return (
      <div className="text-center p-8">
        <div className="bg-red-50 border-l-4 border-red-500 p-4 mb-4">
          <div className="flex">
            <div className="flex-shrink-0">
              <AlertCircle className="h-5 w-5 text-red-500" />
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
          className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-emerald-600 hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-500"
        >
          {isLoading ? (
            <>
              <RefreshCw className="animate-spin -ml-1 mr-2 h-4 w-4" />
              Loading...
            </>
          ) : (
            'Retry'
          )}
        </button>
      </div>
    );
  }

  const creditHistoryData = creditData?.bookings || [];
  const totalAvailablePoints = creditData?.totalAvailablePoints || 0;
  const displayedHistory = showAll ? creditHistoryData : creditHistoryData.slice(0, 3);
  // Points to next reward (showing progress to next 100 points)
  const pointsToNextReward = Math.max(0, 100 - (totalAvailablePoints % 100));
  const progressPercentage = Math.min(100, (totalAvailablePoints % 100) || 0);

  // Handle points redemption
  const handleRedeem = async (points) => {
    if (!userId || points <= 0) return;

    try {
      await addCredit({
        userId,
        amount: points,
      }).unwrap();
      
      toast.success(`Successfully redeemed ${points} points!`);
      setShowRedeemModal(false);
      refetch();
    } catch (err) {
      console.error('Failed to redeem points:', err);
      toast.error(err?.data?.message || 'Failed to redeem points. Please try again.');
    }
  };

  return (
    <>
      <BookingHeader title="Credits" />

      <div className="min-h-screen bg-gray-50 overflow-x-hidden">
        <div className="bg-emerald-100 text-black px-4 py-4 text-base text-center shadow-sm">
          <p className="max-sm:px-2">
            Earn <b>1 point for every ₹1 spent</b> — redeemable as wallet money for future bookings.
          </p>
        </div>

        <main className="max-sm:p-4 max-sm:mx-auto max-sm:max-w-[420px] sm:p-6 sm:grid sm:grid-cols-12 sm:gap-6">
          {/* Credit History Section */}
          <section className="bg-white rounded-xl shadow p-6 sm:col-span-8 max-sm:p-4">
            <div className="flex justify-between items-center mb-4 max-sm:flex-col max-sm:items-center max-sm:text-center max-sm:gap-2">
              <h3 className="font-semibold text-xl flex items-center gap-4 max-sm:text-lg max-sm:justify-center">
                Credit History <ArrowUpDown className="w-6 h-6 text-emerald-600" />
              </h3>
              <button
                onClick={() => setShowAll(!showAll)}
                className="text-white text-sm font-medium hover:underline bg-emerald-600 rounded-md 
                px-3 py-1 shadow-lg max-sm:w-36"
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
                    className="flex justify-between items-center py-3 max-sm:flex-col max-sm:items-center max-sm:text-center max-sm:gap-1"
                  >
                    <div className="max-sm:w-full">
                      <p className="font-medium tracking-wide text-base break-words">
                        {item.bookingName} - {item.bookingType}
                      </p>
                      <p className="text-emerald-600 text-sm">
                        {new Date(item.bookingStartDate).toLocaleDateString()} -{' '}
                        {new Date(item.bookingEndDate).toLocaleDateString()}
                      </p>
                      <p className="text-gray-500 text-xs">
                        Amount: ₹{item.bookingAmount}
                      </p>
                    </div>

                    <div className="text-right max-sm:text-center">
                      {/* Earned Points */}
                      {item.creditPoints > 0 && (
                        <p className="font-semibold text-emerald-500 max-sm:text-base">
                          +{item.creditPoints} Points Earned
                        </p>
                      )}

                      {/* Redeemed Points */}
                      {item.redeemedPoints > 0 && (
                        <p className="font-semibold text-red-500 text-sm">
                          −{item.redeemedPoints} Points Redeemed
                        </p>
                      )}

                      {/* Credited Date */}
                      {item.creditedAt && (
                        <p className="text-green-600 text-xs">
                          Credited on {new Date(item.creditedAt).toLocaleDateString()}
                        </p>
                      )}

                      {/* Redeemed Date */}
                      {item.redeemedAt && (
                        <p className="text-red-600 text-xs">
                          Redeemed on {new Date(item.redeemedAt).toLocaleDateString()}
                        </p>
                      )}
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center p-8 bg-gradient-to-br from-gray-50 to-emerald-50 rounded-xl border-2 border-dashed border-gray-200">
                  <div className="bg-white p-5 rounded-full inline-flex items-center justify-center shadow-sm border border-gray-100">
                    <Coins className="w-10 h-10 text-emerald-500" />
                  </div>
                  <h4 className="text-xl font-semibold text-gray-800 mt-4">No Credit History Yet</h4>
                  <p className="text-gray-600 mt-2 max-w-md mx-auto">
                    Start earning points with your first booking! Every ₹1 spent = 1 point (1 point = ₹1).
                  </p>
                  
                  <div className="mt-6 bg-white p-4 rounded-lg border border-gray-100 max-w-sm mx-auto">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium text-gray-700">Your Progress</span>
                      <span className="text-xs bg-emerald-100 text-emerald-800 px-2 py-1 rounded-full">
                        {totalAvailablePoints} / 100 points
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2.5">
                      <div 
                        className="bg-emerald-500 h-2.5 rounded-full transition-all duration-500 ease-in-out" 
                        style={{ width: `${progressPercentage}%` }}
                      ></div>
                    </div>
                    <p className="text-xs text-gray-500 mt-2 text-center">
                      {pointsToNextReward > 0 
                        ? `${pointsToNextReward} more points to earn your first reward!`
                        : 'You can redeem your points now!'}
                    </p>
                  </div>

                  <button
                    onClick={() => window.location.href = '/bookings'}
                    className="mt-6 px-6 py-3 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 text-sm font-medium shadow-md hover:shadow-lg transition-all duration-200 flex items-center mx-auto group"
                  >
                    Start Earning Points
                    <ArrowRight className="ml-2 w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </button>
                </div>
              )}
            </div>
          </section>

          {/* Sidebar: Available Points */}
          <section className="sm:col-span-4 sm:space-y-6 max-sm:mt-4 max-sm:space-y-4">
            <div className="bg-gradient-to-br from-emerald-600 to-emerald-700 text-white rounded-xl p-6 shadow-lg text-center max-sm:p-4">
              <p className="text-lg font-medium max-sm:text-base text-emerald-100">Available Points</p>
              <p className="text-5xl font-bold flex items-center justify-center gap-3 mt-2 max-sm:text-4xl">
                <div className="bg-white/20 p-3 rounded-full">
                  <Coins className="w-8 h-8 text-white" />
                </div>
                {totalAvailablePoints}
              </p>
              <p className="text-emerald-100 text-lg font-medium mt-3">
                ₹{totalAvailablePoints} Wallet Money
              </p>
              <p className="text-emerald-100 text-sm mt-1 mb-4">
                (1 point = ₹1)
              </p>
              
              {/* Points Progress */}
              <div className="mt-6 mb-4">
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-emerald-100">Progress</span>
                  <span className="font-medium">{totalAvailablePoints % 100 || 0}/100 points</span>
                </div>
                <div className="w-full bg-white/30 rounded-full h-2.5">
                  <div 
                    className="bg-white h-2.5 rounded-full transition-all duration-500 ease-in-out" 
                    style={{ width: `${progressPercentage}%` }}
                  ></div>
                </div>
                <p className="text-xs text-emerald-100 mt-2">
                  {pointsToNextReward > 0 
                    ? `${pointsToNextReward} points to next reward`
                    : 'Eligible for reward!'}
                </p>
              </div>
              <button
                onClick={() => setShowRedeemModal(true)}
                disabled={totalAvailablePoints < 100 || isRedeeming}
                className={`px-5 py-2 rounded-lg font-semibold mt-4 transition max-sm:w-full ${
                  totalAvailablePoints < 100 || isRedeeming
                    ? 'bg-gray-300 cursor-not-allowed'
                    : 'bg-emerald-600 text-white hover:bg-emerald-500 hover:shadow-md transform hover:-translate-y-0.5'
                }`}
              >
                {totalAvailablePoints < 100
                  ? `Minimum 100 points required`
                  : isRedeeming
                  ? 'Processing...'
                  : 'Redeem Points'}
              </button>
              
              {/* Redemption Confirmation Modal */}
              <RedeemConfirmation
                isOpen={showRedeemModal}
                onClose={() => setShowRedeemModal(false)}
                points={totalAvailablePoints}
                onConfirm={handleRedeem}
                isLoading={isRedeeming}
              />
            </div>

            {/* Rewards Info */}
            <div className="bg-emerald-100 text-black rounded-xl p-6 shadow space-y-2 max-sm:p-4">
              <h3 className="font-semibold text-2xl max-sm:text-lg">How Rewards Work</h3>
              <ul className="list-disc list-inside space-y-2 text-base max-sm:text-sm text-left max-sm:mx-2">
                <li>Earn 1 point for every ₹1 spent</li>
                <li>1 point = ₹1 wallet money</li>
                <li>Redeemable only within the app</li>
                <li>Points never expire</li>
              </ul>
              <p className="text-base opacity-90 mt-2 text-black max-sm:text-sm">
                Wallet money cannot be withdrawn; it’s valid only for future bookings.
              </p>
            </div>
          </section>
        </main>
      </div>
    </>
  );
};

export default BookingCredits;
