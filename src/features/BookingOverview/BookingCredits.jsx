import React, { useState } from 'react';
import { ArrowUpDown, Coins } from 'lucide-react';
import { useSelector } from 'react-redux';
import BookingHeader from '../../components/BookingHeader';
import {
  useAddCreditMutation,
  useGetUserCreditPointsQuery,
} from '../../store/services/bookingApi';

const BookingCredits = () => {
  const [showAll, setShowAll] = useState(false);
  const userId = useSelector((store) => store.auth.user?.id);
  // Fetch user's total credits and credit history
  const {
    data: creditData,
    isLoading,
    error,
    refetch,
  } = useGetUserCreditPointsQuery(userId, { skip: !userId });

  // Mutation to redeem credit points
  const [addCredit] = useAddCreditMutation();

  if (!userId) return <p>User not found</p>;
  if (isLoading) return <p>Loading...</p>;
  if (error) {
    console.error('Error loading credits:', error);
    return <p>Error loading credits: {error.message}</p>;
  }

  const creditHistoryData = creditData?.bookings || [];
  const totalPoints = creditData?.totalCreditPoints || 0;
  const displayedHistory = showAll ? creditHistoryData : creditHistoryData.slice(0, 3);
  const availablePoints = totalPoints;

  // Handle Redeem Points
  const handleRedeem = async () => {
    if (!userId || availablePoints === 0) return;

    try {
      // Loop through bookings and redeem only uncredited ones
      const redeemable = creditHistoryData.filter(
        (item) => item.creditPoints > 0 && !item.creditedAt
      );
      for (const item of redeemable) {
        await addCredit({
          userId,
          booking_id: item.bookingId,
          amount: item.creditPoints,
        }).unwrap();
      }
      refetch();
    } catch (err) {
      console.error('Failed to add credit:', err);
    }
  };

  return (
    <>
      <BookingHeader title="Credits" />

      <div className="min-h-screen bg-gray-50 overflow-x-hidden">
        <div className="bg-emerald-100 text-black px-4 py-4 text-base text-center shadow-sm">
          <p className="max-sm:px-2">
            Collect <b>100 points</b> to convert into ₹50 wallet money — usable only inside the app.
          </p>
        </div>

        <main className="max-sm:p-4 max-sm:mx-auto max-sm:max-w-[420px] sm:p-6 sm:grid sm:grid-cols-12 sm:gap-6">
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
              {displayedHistory.length > 0 ? (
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
                      <span
                        className={`font-semibold ${
                          item.creditPoints > 0 ? 'text-emerald-500' : 'text-gray-500'
                        } max-sm:text-base`}
                      >
                        {item.creditPoints > 0
                          ? `+${item.creditPoints} Points`
                          : '0 Points'}
                      </span>
                      {item.creditedAt && (
                        <p className="text-green-600 text-xs">
                          Credited on {new Date(item.creditedAt).toLocaleDateString()}
                        </p>
                      )}
                      {item.redeemedAt && (
                        <p className="text-green-600 text-xs">
                          Redeemed on {new Date(item.redeemedAt).toLocaleDateString()}
                        </p>
                      )}
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-center py-4 text-gray-500">
                  No credit history found
                </p>
              )}
            </div>
          </section>

          <section className="sm:col-span-4 sm:space-y-6 max-sm:mt-4 max-sm:space-y-4">
            <div className="bg-emerald-100 text-black rounded-xl p-6 shadow text-center max-sm:p-4">
              <p className="text-lg font-medium max-sm:text-base">Available Points</p>
              <p className="text-5xl font-bold flex items-center justify-center gap-2 mt-2 max-sm:text-3xl">
                <Coins className="w-8 h-8" /> {availablePoints}
              </p>
              <p className="text-sm text-gray-600 mt-2">
                Wallet Value: ₹{availablePoints.toFixed(2)}
              </p>
              <button
                onClick={handleRedeem}
                disabled={availablePoints === 0}
                className={`px-5 py-2 rounded-lg font-semibold mt-4 transition max-sm:w-full ${
                  availablePoints === 0
                    ? 'bg-gray-400 cursor-not-allowed'
                    : 'bg-emerald-600 text-white hover:bg-emerald-500'
                }`}
              >
                {availablePoints === 0 ? 'No Points to Redeem' : 'Redeem Now'}
              </button>
            </div>

            <div className="bg-emerald-100 text-black rounded-xl p-6 shadow space-y-2 max-sm:p-4">
              <h3 className="font-semibold text-2xl max-sm:text-lg">How Rewards Work</h3>
              <ul className="list-disc list-inside space-y-2 text-base max-sm:text-sm text-left max-sm:text-left max-sm:mx-2">
                <li>Earn points equal to your booking amount</li>
                <li>2 points = ₹1 wallet money</li>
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
