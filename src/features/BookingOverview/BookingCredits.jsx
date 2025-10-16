import React, { useState } from 'react';
import { ArrowUpDown, Coins } from 'lucide-react';
import BookingHeader from '../../components/BookingHeader';
import { creditHistory } from '../../../public/dummydata';

const BookingCredits = () => {
  const [showAll, setShowAll] = useState(false);

  const displayedHistory = showAll ? creditHistory : creditHistory.slice(0, 3);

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
              {displayedHistory.map((item) => (
                <div
                  key={item.id}
                  className="flex justify-between items-center py-3 max-sm:flex-col max-sm:items-center max-sm:text-center max-sm:gap-1"
                >
                  <div className="max-sm:w-full">
                    <p className="font-medium tracking-wide text-base break-words">{item.title}</p>
                    <p className="text-emerald-600 text-sm">{item.date}</p>
                  </div>
                  <span
                    className={`font-semibold ${
                      item.type === 'credit' ? 'text-emerald-500' : 'text-red-500'
                    } max-sm:text-base`}
                  >
                    {item.points > 0 ? `+${item.points} Points` : `${item.points} Points`}
                  </span>
                </div>
              ))}
            </div>
          </section>

          <section className="sm:col-span-4 sm:space-y-6 max-sm:mt-4 max-sm:space-y-4">
            <div className="bg-emerald-100 text-black rounded-xl p-6 shadow text-center max-sm:p-4">
              <p className="text-lg font-medium max-sm:text-base">Available Points</p>
              <p className="text-5xl font-bold flex items-center justify-center gap-2 mt-2 max-sm:text-3xl">
                <Coins className="w-8 h-8" /> 65
              </p>
              <button className="bg-emerald-600 text-white px-5 py-2 rounded-lg font-semibold mt-4 hover:bg-emerald-400 max-sm:w-full">
                Redeem Now
              </button>
            </div>

            <div className="bg-emerald-100 text-black rounded-xl p-6 shadow space-y-2 max-sm:p-4">
              <h3 className="font-semibold text-2xl max-sm:text-lg">How Coin Rewards Work</h3>
              <ul className="list-disc list-inside space-y-2 text-base max-sm:text-sm text-left max-sm:text-left max-sm:mx-2">
                <li>Earn 10 coins per booking</li>
                <li>100 coins = ₹50 wallet money</li>
                <li>Redeemable only in-app</li>
                <li>Coins never expire</li>
              </ul>
              <p className="text-base opacity-90 mt-2 text-black max-sm:text-sm">
                Wallet money cannot be withdrawn, only used on bookings.
              </p>
            </div>
          </section>
        </main>
      </div>
    </>
  );
};

export default BookingCredits;
