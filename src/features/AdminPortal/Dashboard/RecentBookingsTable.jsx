import React from 'react';
import { format } from 'date-fns';

const RecentBookingsTable = ({ bookings }) => {
  if (!bookings || bookings.length === 0) {
    return (
      <div className="bg-white/90 backdrop-blur-xl border border-slate-200/60 shadow-xl shadow-slate-200/40 rounded-2xl p-6 text-center text-slate-500">
        No recent bookings found.
      </div>
    );
  }

  return (
    <div className="bg-white/90 backdrop-blur-xl shadow-sm border border-slate-200/60 rounded-2xl overflow-hidden">
      <div className="p-5 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
        <h3 className="text-lg font-bold text-slate-800">Recent Bookings</h3>
        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest bg-white border border-slate-200 px-2 py-1 rounded-md shadow-sm">
          Last 10 Activities
        </span>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50/80 text-slate-500 font-bold uppercase tracking-wider text-[10px] border-b border-slate-100">
            <tr>
              <th className="px-6 py-3">Date</th>
              <th className="px-6 py-3">User</th>
              <th className="px-6 py-3">Workspace</th>
              <th className="px-6 py-3 text-right">Amount</th>
              <th className="px-6 py-3 text-center">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100/60">
            {bookings.map((booking) => (
              <tr key={booking._id} className="hover:bg-slate-50/50 transition-all group">
                <td className="px-6 py-4 whitespace-nowrap text-slate-500 font-medium">
                  {format(new Date(booking.createdAt), 'dd MMM, HH:mm')}
                </td>
                <td className="px-6 py-4">
                  <div className="flex flex-col">
                    <span className="font-bold text-slate-700 group-hover:text-indigo-600 transition-colors">
                      {booking.user_id?.name || 'Unknown User'}
                    </span>
                    <span className="text-[10px] text-slate-400 font-medium">
                      {booking.user_id?.email}
                    </span>
                  </div>
                </td>
                <td className="px-6 py-4 text-slate-600 font-medium">
                  {booking.entity_id?.name || 'Unknown Entity'}
                </td>
                <td className="px-6 py-4 text-right font-bold text-slate-700">
                  ₹{booking.total_price?.toLocaleString('en-IN')}
                </td>
                <td className="px-6 py-4 text-center">
                  <span
                    className={`px-2.5 py-1 text-[10px] font-bold tracking-widest uppercase rounded-md border shadow-sm ${
                      booking.booking_status === 'COMPLETED'
                        ? 'bg-emerald-50 text-emerald-600 border-emerald-200/60'
                        : booking.booking_status === 'CANCELLED'
                          ? 'bg-rose-50 text-rose-600 border-rose-200/60'
                          : booking.booking_status === 'CONFIRMED'
                            ? 'bg-indigo-50 text-indigo-600 border-indigo-200/60'
                            : 'bg-slate-50 text-slate-600 border-slate-200/60'
                    }`}
                  >
                    {booking.booking_status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default RecentBookingsTable;
