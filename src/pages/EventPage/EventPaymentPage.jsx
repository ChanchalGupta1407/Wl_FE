import { useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { Button } from '../../features/BookingOverview/ui/button';
import toastService from '../../utils/toastService';
import { getEventById, registerForEvent } from './eventStore';
import { formatCurrency, formatDate, formatTimeRange } from './eventPageUtils';

const EventPaymentPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const currentUser = useSelector((state) => state?.auth?.user);
  const [processing, setProcessing] = useState(false);

  const selectedEvent = location.state?.selectedEvent;
  const bookingSummary = location.state?.bookingSummary;

  const event = useMemo(() => {
    if (selectedEvent?._id) return getEventById(selectedEvent._id) || selectedEvent;
    return null;
  }, [selectedEvent]);

  if (!event || !bookingSummary) {
    return (
      <div className="min-h-screen bg-[#f8fffe] px-4 py-10">
        <div className="mx-auto max-w-3xl rounded-[28px] border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
          <h1 className="text-2xl font-bold text-slate-900">Payment step unavailable</h1>
          <p className="mt-2 text-sm text-slate-500">
            Booking summary data is missing. Please start registration again from the event page.
          </p>
          <Button
            type="button"
            onClick={() => navigate('/events')}
            className="mt-5 rounded-2xl bg-[#0d9488] px-6 py-3 text-white hover:bg-[#0f766e]"
          >
            Back To Events
          </Button>
        </div>
      </div>
    );
  }

  const methodLabelMap = {
    upi: 'UPI',
    card: 'Credit or Debit Card',
    netbanking: 'Net Banking',
    'pay-at-venue': 'Pay At Venue',
  };

  const simulatePayment = async () => {
    setProcessing(true);
    await new Promise((resolve) => setTimeout(resolve, 1200));

    const confirmedEvent = registerForEvent({
      eventId: event._id,
      userId: currentUser?.id || currentUser?._id || 'current-user',
      userName: currentUser?.name || 'Current User',
      bookedSeats: bookingSummary.selectedSeats,
      totalAmount: bookingSummary.totalAmount,
      appliedCoupon: bookingSummary.appliedCoupon || null,
      paymentMethod: bookingSummary.paymentMethod,
      paymentStatus: bookingSummary.paymentMethod === 'pay-at-venue' ? 'Pending' : 'Paid',
    });

    setProcessing(false);
    toastService.success(
      bookingSummary.paymentMethod === 'pay-at-venue'
        ? 'Seat confirmed with pay-at-venue status.'
        : 'Dummy payment successful and seat confirmed.',
    );

    navigate('/booking/my-events', {
      state: {
        joinedEvent: confirmedEvent,
      },
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#e6fffb] via-white to-[#f0fdfa] px-4 py-4">
      <div className="mx-auto max-w-6xl px-1">
        <div className="mb-4">
          <Button
            type="button"
            onClick={() => navigate(-1)}
            className="rounded-2xl border border-[#0d9488]/20 bg-white px-5 py-2 text-[#0d9488] shadow-sm hover:bg-[#f0fdfa]"
          >
            Back
          </Button>
        </div>

        <section className="overflow-hidden rounded-[30px] border border-slate-200 bg-white shadow-sm">
          <div className="bg-[#0d9488] px-6 py-8 text-white">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-white/75">
              Dummy Payment Workflow
            </p>
            <h1 className="mt-2 text-3xl font-bold">Review And Complete Payment</h1>
            <p className="mt-2 max-w-2xl text-sm text-white/85">
              This page is frontend-only and meant to mirror the fields you will later connect to
              the backend payment flow.
            </p>
          </div>

          <div className="grid gap-6 p-6 lg:grid-cols-[1fr_0.85fr]">
            <div className="space-y-6">
              <section className="rounded-[28px] border border-slate-200 bg-white p-6">
                <h2 className="text-xl font-bold text-slate-900">Payment Checklist</h2>
                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  <div>
                    <p className="text-sm text-slate-500">Event</p>
                    <p className="mt-1 font-semibold text-slate-900">{event.title}</p>
                  </div>
                  <div>
                    <p className="text-sm text-slate-500">Venue</p>
                    <p className="mt-1 font-semibold text-slate-900">{event.venueName}</p>
                  </div>
                  <div>
                    <p className="text-sm text-slate-500">Date</p>
                    <p className="mt-1 font-semibold text-slate-900">{formatDate(event.date)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-slate-500">Time</p>
                    <p className="mt-1 font-semibold text-slate-900">
                      {formatTimeRange(event.startTime, event.endTime)}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-slate-500">Payment method</p>
                    <p className="mt-1 font-semibold text-slate-900">
                      {methodLabelMap[bookingSummary.paymentMethod] || bookingSummary.paymentMethod}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-slate-500">Coupon</p>
                    <p className="mt-1 font-semibold text-slate-900">
                      {bookingSummary.appliedCoupon?.code || 'No coupon applied'}
                    </p>
                  </div>
                </div>
              </section>

              <section className="rounded-[28px] border border-slate-200 bg-white p-6">
                <h2 className="text-xl font-bold text-slate-900">Dummy Gateway Notes</h2>
                <ul className="mt-4 space-y-3 text-sm text-slate-600">
                  <li>Use this screen to keep your API contract ready for future payment integration.</li>
                  <li>We already carry seats, total amount, coupon, and payment method in state.</li>
                  <li>
                    `pay-at-venue` marks the booking as confirmed with a pending payment status,
                    while other methods are marked paid.
                  </li>
                </ul>
              </section>
            </div>

            <aside className="space-y-6">
              <section className="rounded-[28px] border border-slate-200 bg-[#f8fffe] p-6 shadow-sm">
                <h2 className="text-xl font-bold text-slate-900">Amount Breakdown</h2>
                <div className="mt-5 rounded-2xl bg-white p-4">
                  <div className="space-y-3 text-sm text-slate-600">
                    <div className="flex items-center justify-between">
                      <span>Seats</span>
                      <span className="font-semibold text-slate-900">{bookingSummary.selectedSeats}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Effective price</span>
                      <span className="font-semibold text-slate-900">
                        {formatCurrency(bookingSummary.effectivePrice)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Subtotal</span>
                      <span className="font-semibold text-slate-900">
                        {formatCurrency(bookingSummary.subtotal)}
                      </span>
                    </div>
                    {bookingSummary.appliedCoupon && bookingSummary.subtotal !== bookingSummary.totalAmount && (
                      <div className="flex items-center justify-between">
                        <span>Discount</span>
                        <span className="font-semibold text-emerald-700">
                          - {formatCurrency(bookingSummary.subtotal - bookingSummary.totalAmount)}
                        </span>
                      </div>
                    )}
                    <div className="flex items-center justify-between border-t border-slate-200 pt-3">
                      <span>Total</span>
                      <span className="text-lg font-bold text-slate-900">
                        {formatCurrency(bookingSummary.totalAmount)}
                      </span>
                    </div>
                  </div>
                </div>

                <Button
                  type="button"
                  onClick={simulatePayment}
                  disabled={processing}
                  className={`mt-5 w-full rounded-2xl px-6 py-3 text-white ${
                    processing ? 'cursor-wait bg-slate-400' : 'bg-[#0d9488] hover:bg-[#0f766e]'
                  }`}
                >
                  {processing ? 'Processing Dummy Payment...' : 'Pay And Confirm Seat'}
                </Button>

                <p className="mt-3 text-center text-xs text-slate-500">
                  No real payment is charged here. This is a placeholder flow for frontend development.
                </p>
              </section>
            </aside>
          </div>
        </section>
      </div>
    </div>
  );
};

export default EventPaymentPage;
