import React, { useState } from 'react';
import { ArrowUpDown, Coins } from 'lucide-react';
import BookingHeader from '../../components/BookingHeader';

const BookingCredits = () => {
  const [showAll, setShowAll] = useState(false);

  const creditHistory = [
    { id: 1, title: 'Booking #1111', date: 'July 14, 2025', points: 10, type: 'credit' },
    { id: 2, title: 'Booking #1112', date: 'July 14, 2025', points: 10, type: 'credit' },
    { id: 3, title: 'Redeemed Wallet Money', date: 'July 14, 2025', points: -100, type: 'debit' },
    { id: 4, title: 'Booking #1113', date: 'July 15, 2025', points: 15, type: 'credit' },
    { id: 5, title: 'Booking #1114', date: 'July 16, 2025', points: 20, type: 'credit' },
    { id: 6, title: 'Booking #1115', date: 'July 17, 2025', points: 10, type: 'credit' },
    { id: 7, title: 'Redeemed Wallet Money', date: 'July 18, 2025', points: -50, type: 'debit' },
  ];

  const displayedHistory = showAll ? creditHistory : creditHistory.slice(0, 3);

  return (
    <>
      <BookingHeader title="Credits" />

      <div className="min-h-screen bg-gray-50">
        <div className="bg-emerald-100  text-black  px-4 py-4 text-base text-center shadow-sm">
          <p>
            Collect <b>100 points</b> to convert into ₹50 wallet money — usable only inside the app.
          </p>
        </div>
        <main className="p-6 grid grid-cols-12 gap-6">
          <section className="col-span-8 bg-white rounded-xl shadow p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-semibold text-xl flex items-center gap-4">
                Credit History <ArrowUpDown className="w-6 h-6 text-emerald-600" />
              </h3>
              <button
                onClick={() => setShowAll(!showAll)}
                className="text-white text-sm font-medium hover:underline bg-emerald-600 rounded-md px-3 py-1 shadow-lg"
              >
                {showAll ? 'Show Less' : 'View All'}
              </button>
            </div>

            <div className="divide-y">
              {displayedHistory.map((item) => (
                <div key={item.id} className="flex justify-between items-center py-3">
                  <div>
                    <p className="font-medium tracking-wide">{item.title}</p>
                    <p className="text-emerald-600 text-sm">{item.date}</p>
                  </div>
                  <span
                    className={`font-semibold ${item.type === 'credit' ? 'text-emerald-500' : 'text-red-500'}`}
                  >
                    {item.points > 0 ? `+${item.points} Points` : `${item.points} Points`}
                  </span>
                </div>
              ))}
            </div>
          </section>
          <section className="col-span-4 space-y-6">
            <div className="bg-emerald-100  text-black rounded-xl p-6 shadow text-center">
              <p className="text-lg font-medium ">Available Points</p>
              <p className="text-5xl font-bold flex items-center justify-center gap-2 mt-2">
                <Coins className="w-8 h-8" /> 65
              </p>
              <button className="bg-emerald-600 text-white px-5 py-2 rounded-lg font-semibold mt-4 hover:bg-emerald-400">
                Redeem Now
              </button>
            </div>

            <div className="bg-emerald-100 text-black rounded-xl p-6 shadow space-y-2">
              <h3 className="font-semibold text-2xl">How Coin Rewards Work</h3>
              <ul className="list-disc list-inside space-y-2 text-base">
                <li>Earn 10 coins per booking</li>
                <li>100 coins = ₹50 wallet money</li>
                <li>Redeemable only in-app</li>
                <li>Coins never expire</li>
              </ul>
              <p className="text-base opacity-90 mt-2 text-black">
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
