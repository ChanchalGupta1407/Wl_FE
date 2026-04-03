import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { useLocation, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
  FiArrowLeft,
  FiCheck,
  FiClock,
  FiCreditCard,
  FiLock,
  FiShield,
  FiSmartphone,
} from 'react-icons/fi';
import { BsBank2 } from 'react-icons/bs';
import { HiOutlineSparkles } from 'react-icons/hi2';
import { Button } from '../../features/BookingOverview/ui/button';
import toastService from '../../utils/toastService';
import { getEventById } from './eventStore';
import { formatCurrency, formatDate, formatTimeRange, getEventSchedule } from './eventPageUtils';
import { useRegisterForEventMutation } from '../../store/services/eventApi';

const METHOD_META = {
  upi: {
    label: 'UPI',
    icon: FiSmartphone,
    accent: 'from-[#0d9488] via-[#0f766e] to-[#115e59]',
    glow: 'shadow-[0_24px_70px_rgba(13,148,136,0.22)]',
    badge: 'Instant',
    action: 'Pay via UPI',
    helper: 'Approve this payment collect request in your preferred app.',
  },
  card: {
    label: 'Credit / Debit Card',
    icon: FiCreditCard,
    accent: 'from-[#0d9488] via-[#0f766e] to-[#115e59]',
    glow: 'shadow-[0_24px_70px_rgba(13,148,136,0.22)]',
    badge: 'Secure',
    action: 'Pay with card',
    helper: 'Card details stay inside this simulated checkout experience.',
  },
  netbanking: {
    label: 'Net Banking',
    icon: BsBank2,
    accent: 'from-[#0d9488] via-[#0f766e] to-[#115e59]',
    glow: 'shadow-[0_24px_70px_rgba(13,148,136,0.22)]',
    badge: 'Bank redirect',
    action: 'Continue to bank',
    helper: 'We mimic a secure redirect and auto-success callback.',
  },
  'pay-at-venue': {
    label: 'Pay At Venue',
    icon: FiClock,
    accent: 'from-[#0d9488] via-[#0f766e] to-[#115e59]',
    glow: 'shadow-[0_24px_70px_rgba(13,148,136,0.22)]',
    badge: 'Reserve now',
    action: 'Reserve seat',
    helper: 'Your booking is held now and collected physically at the venue.',
  },
};

const UPI_APPS = [
  {
    id: 'gpay',
    name: 'Google Pay',
    handle: 'Pay using Google Pay',
    tint: 'from-[#ffffff] via-[#f3fcfa] to-[#e6fffb]',
  },
  {
    id: 'phonepe',
    name: 'PhonePe',
    handle: 'Pay using PhonePe',
    tint: 'from-[#ffffff] via-[#f3fcfa] to-[#e6fffb]',
  },
  {
    id: 'paytm',
    name: 'Paytm',
    handle: 'Pay using Paytm',
    tint: 'from-[#ffffff] via-[#f3fcfa] to-[#e6fffb]',
  },
];

const BANKS = [
  'HDFC Bank',
  'ICICI Bank',
  'State Bank of India',
  'Axis Bank',
  'Kotak Mahindra Bank',
  'Punjab National Bank',
];

const STAGGER = {
  hidden: { opacity: 0, y: 18 },
  visible: (index = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.45, delay: index * 0.06 },
  }),
};

const formatCardNumber = (value = '') =>
  value
    .replace(/\D/g, '')
    .slice(0, 16)
    .replace(/(.{4})/g, '$1 ')
    .trim();

const formatExpiry = (value = '') => {
  const cleaned = value.replace(/\D/g, '').slice(0, 4);
  if (cleaned.length < 3) return cleaned;
  return `${cleaned.slice(0, 2)}/${cleaned.slice(2)}`;
};

const maskUpiId = (value = '') => {
  if (!value.includes('@')) return value || 'demo.user@okaxis';
  const [name, provider] = value.split('@');
  const visible = name.slice(0, 3);
  return `${visible}${'*'.repeat(Math.max(name.length - 3, 1))}@${provider}`;
};

const inputClass =
  'w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-[#0d9488] focus:ring-4 focus:ring-[#0d9488]/15';

const getVerificationSteps = (method, context = {}) => {
  if (method === 'upi') {
    return [
      {
        title: 'Connecting to UPI switch',
        detail: `Preparing ${context.appName || 'UPI'} collect request for ${context.amount}.`,
      },
      {
        title: 'Waiting for app approval',
        detail: `Push request sent to ${context.maskedUpiId || 'demo.user@okaxis'}.`,
      },
      {
        title: 'Payment received',
        detail: `Reference ${context.reference || 'WL0000'} verified successfully.`,
      },
    ];
  }

  if (method === 'card') {
    return [
      {
        title: 'Encrypting card payload',
        detail: `Securing card ending in ${context.cardLast4 || '1111'} for ${context.amount}.`,
      },
      {
        title: '3D Secure challenge',
        detail: 'OTP challenge auto-approved in this demo payment flow.',
      },
      {
        title: 'Card authorization approved',
        detail: `Issuer approved transaction ${context.reference || 'WL0000'}.`,
      },
    ];
  }

  if (method === 'netbanking') {
    return [
      {
        title: 'Redirecting to bank',
        detail: `Opening secure login session for ${context.bankName || 'your bank'}.`,
      },
      {
        title: 'Confirming bank approval',
        detail: 'Bank handshake completed and callback received.',
      },
      {
        title: 'Funds block confirmed',
        detail: `Net banking reference ${context.reference || 'WL0000'} marked successful.`,
      },
    ];
  }

  return [
    {
      title: 'Creating reservation hold',
      detail: `Locking ${context.seats || 1} seat(s) against ${context.amount}.`,
    },
    {
      title: 'Sending venue instruction',
      detail: `Payment collection assigned to ${context.venueName || 'venue desk'}.`,
    },
    {
      title: 'Reservation secured',
      detail: `Reservation code ${context.reference || 'WL0000'} is ready for check-in.`,
    },
  ];
};

const EventPaymentPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const currentUser = useSelector((state) => state?.auth?.user);
  const [processing, setProcessing] = useState(false);
  const [verificationState, setVerificationState] = useState({
    open: false,
    stepIndex: 0,
    status: 'idle',
    phase: 'idle',
  });

  const selectedEvent = location.state?.selectedEvent;
  const bookingSummary = location.state?.bookingSummary;

  const event = useMemo(() => {
    if (selectedEvent?._id) return getEventById(selectedEvent._id) || selectedEvent;
    return null;
  }, [selectedEvent]);
  const schedule = useMemo(() => getEventSchedule(event || {}), [event]);

  const [registerForEvent] = useRegisterForEventMutation();
  const [selectedMethod, setSelectedMethod] = useState(bookingSummary?.paymentMethod || 'upi');
  const [selectedUpiApp, setSelectedUpiApp] = useState('gpay');
  const [upiMode, setUpiMode] = useState('intent');
  const [upiId, setUpiId] = useState('demo.user@okaxis');
  const [cardNumber, setCardNumber] = useState('4111 1111 1111 1111');
  const [cardName, setCardName] = useState(currentUser?.name || 'Demo User');
  const [cardExpiry, setCardExpiry] = useState('12/28');
  const [cardCvv, setCardCvv] = useState('123');
  const [selectedBank, setSelectedBank] = useState(BANKS[0]);
  const [enteredOtp, setEnteredOtp] = useState('');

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

  const methodMeta = METHOD_META[selectedMethod] || METHOD_META.upi;
  const HeroIcon = methodMeta.icon;
  const paymentMethods = Object.entries(METHOD_META);
  const selectedAppMeta = UPI_APPS.find((app) => app.id === selectedUpiApp) || UPI_APPS[0];
  const dummyTxnId = `WL${String(event._id || '0000')
    .replace(/\W/g, '')
    .slice(-6)
    .toUpperCase()}${bookingSummary.selectedSeats}${Math.round(bookingSummary.totalAmount || 0)}`;
  const verificationSteps = getVerificationSteps(selectedMethod, {
    appName: selectedAppMeta.name,
    maskedUpiId: maskUpiId(upiId),
    amount: formatCurrency(bookingSummary.totalAmount || 0),
    reference: dummyTxnId,
    cardLast4: cardNumber.replace(/\D/g, '').slice(-4),
    bankName: selectedBank,
    venueName: event.venueName,
    seats: bookingSummary.selectedSeats,
  });
  const activeVerificationStep =
    verificationSteps[
      Math.min(verificationState.stepIndex, Math.max(verificationSteps.length - 1, 0))
    ];
  const isVerificationAwaitingAction = verificationState.status === 'awaiting_action';
  const isVerificationBusy = verificationState.status === 'processing';

  const summaryRows = [
    { label: 'Event date', value: formatDate(schedule.date) },
    { label: 'Time', value: formatTimeRange(schedule.startTime, schedule.endTime) },
    { label: 'Seats', value: `${bookingSummary.selectedSeats}` },
    { label: 'Price / seat', value: formatCurrency(bookingSummary.effectivePrice || 0) },
  ];

  const validateCurrentMethod = () => {
    if (selectedMethod === 'upi' && !upiId.trim()) {
      toastService.error('Please enter a demo UPI ID');
      return false;
    }

    if (selectedMethod === 'card') {
      if (cardNumber.replace(/\s/g, '').length < 16) {
        toastService.error('Please enter a 16 digit demo card number');
        return false;
      }
      if (!cardName.trim()) {
        toastService.error('Please enter the card holder name');
        return false;
      }
      if (cardExpiry.length < 5 || cardCvv.length < 3) {
        toastService.error('Please complete the card details');
        return false;
      }
    }

    if (selectedMethod === 'netbanking' && !selectedBank) {
      toastService.error('Please choose a bank');
      return false;
    }

    return true;
  };

  const resetVerificationFlow = () => {
    setProcessing(false);
    setEnteredOtp('');
    setVerificationState({
      open: false,
      stepIndex: 0,
      status: 'idle',
      phase: 'idle',
    });
  };

  const completePayment = async () => {
    try {
      setVerificationState((prev) => ({
        ...prev,
        stepIndex: verificationSteps.length - 1,
        status: 'processing',
        phase: 'finalizing',
      }));
      await new Promise((resolve) => setTimeout(resolve, 1100));

      await registerForEvent({
        eventId: event._id,
        bookedSeats: bookingSummary.selectedSeats,
        paymentMethod: selectedMethod,
      }).unwrap();

      setVerificationState((prev) => ({
        ...prev,
        stepIndex: verificationSteps.length - 1,
        status: 'success',
        phase: 'success',
      }));
      await new Promise((resolve) => setTimeout(resolve, 700));

      resetVerificationFlow();

      toastService.success(
        selectedMethod === 'pay-at-venue'
          ? 'Seat confirmed with pay-at-venue status.'
          : 'payment successful and seat confirmed.',
      );

      navigate('/booking/my-events');
    } catch (err) {
      resetVerificationFlow();
      toastService.error(err?.data?.message || 'Payment/registration failed.');
    }
  };

  const moveToActionPhase = async (phase) => {
    setVerificationState({
      open: true,
      stepIndex: 0,
      status: 'processing',
      phase: 'initiating',
    });

    await new Promise((resolve) => setTimeout(resolve, 900));

    setVerificationState({
      open: true,
      stepIndex: 1,
      status: 'awaiting_action',
      phase,
    });
  };

  const simulatePayment = async () => {
    if (!validateCurrentMethod()) return;

    setProcessing(true);
    setEnteredOtp('');

    if (selectedMethod === 'upi') {
      await moveToActionPhase('upi-approval');
      return;
    }

    if (selectedMethod === 'card') {
      await moveToActionPhase('card-otp');
      return;
    }

    if (selectedMethod === 'netbanking') {
      await moveToActionPhase('bank-login');
      return;
    }

    await moveToActionPhase('venue-confirm');
  };

  const cancelVerification = () => {
    resetVerificationFlow();
    toastService.info(' payment flow cancelled.');
  };

  const approveCurrentFlow = async () => {
    if (selectedMethod === 'card' && enteredOtp.trim() !== '4821') {
      toastService.error('Use demo OTP 4821 to continue.');
      return;
    }

    await completePayment();
  };

  const renderUpiPanel = () => (
    <div className="grid gap-6 2xl:grid-cols-[1.1fr_0.9fr]">
      <div className="space-y-4">
        <div className="flex flex-wrap gap-3">
          {UPI_APPS.map((app) => (
            <button
              key={app.id}
              type="button"
              onClick={() => setSelectedUpiApp(app.id)}
              className={`flex min-w-[180px] flex-1 items-center justify-between rounded-[24px] border px-4 py-4 text-left transition ${
                selectedUpiApp === app.id
                  ? 'border-[#0d9488] bg-[#e6fffb] shadow-[0_10px_30px_rgba(13,148,136,0.10)]'
                  : 'border-slate-200 bg-white hover:border-[#0d9488]/35 hover:bg-[#f8fffe]'
              }`}
            >
              <div>
                <p className="text-sm font-semibold text-slate-900">{app.name}</p>
                <p className="mt-1 text-xs text-slate-500">{app.handle}</p>
              </div>
              <div className={`h-11 w-11 rounded-2xl bg-gradient-to-br ${app.tint} shadow-inner`} />
            </button>
          ))}
        </div>

        <div className="flex rounded-[22px] border border-slate-200 bg-[#f8fffe] p-1">
          {[
            { id: 'intent', label: 'App Intent' },
            { id: 'collect', label: 'UPI ID' },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setUpiMode(item.id)}
              className={`flex-1 rounded-[18px] px-4 py-3 text-sm font-medium transition ${
                upiMode === item.id ? 'bg-[#0d9488] text-white' : 'text-slate-500'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="rounded-[28px] border border-slate-200 bg-[#fbfffe] p-6">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Paying to</p>
              <p className="mt-2 text-lg font-semibold text-slate-900">Workleisure Events</p>
              <p className="mt-1 text-sm text-slate-500">workleisure.events@okbizaxis</p>
            </div>
            <div className="rounded-full bg-[#e6fffb] px-3 py-1 text-xs font-semibold text-[#0d9488]">
              Collect request active
            </div>
          </div>

          {upiMode === 'collect' ? (
            <div className="mt-5">
              <label className="text-xs uppercase tracking-[0.2em] text-slate-400">UPI ID</label>
              <input
                type="text"
                value={upiId}
                onChange={(e) => setUpiId(e.target.value)}
                placeholder="example@okaxis"
                className={`${inputClass} mt-2`}
              />
              <p className="mt-3 text-xs text-slate-500">
                A payment collect request will be sent to {maskUpiId(upiId)}.
              </p>
            </div>
          ) : (
            <div className="mt-5 grid gap-4 lg:grid-cols-[180px_1fr]">
              <div className="rounded-[24px] border border-slate-200 bg-white p-4">
                <div className="grid grid-cols-6 gap-1">
                  {Array.from({ length: 144 }).map((_, index) => (
                    <span
                      key={index}
                      className={`aspect-square rounded-[2px] ${
                        (index + Math.floor(index / 6)) % 3 === 0 ? 'bg-[#0d9488]' : 'bg-white'
                      }`}
                    />
                  ))}
                </div>
              </div>
              <div className="rounded-[24px] border border-slate-200 bg-white p-5">
                <p className="text-sm font-semibold text-slate-900">{selectedAppMeta.name} ready</p>
                <p className="mt-1 text-sm text-slate-500">
                  Scan the QR or continue with the highlighted app intent for a one-tap approval
                  flow.
                </p>
                <div className="mt-4 flex items-center gap-3 rounded-[18px] border border-[#0d9488]/15 bg-[#f8fffe] px-4 py-3">
                  <div
                    className={`h-11 w-11 rounded-2xl bg-gradient-to-br ${selectedAppMeta.tint}`}
                  />
                  <div>
                    <p className="text-sm font-medium text-slate-900">{selectedAppMeta.handle}</p>
                    <p className="text-xs text-slate-500">Session linked to {maskUpiId(upiId)}</p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Request preview</p>
            <h3 className="mt-2 text-xl font-semibold text-slate-900">{selectedAppMeta.name}</h3>
          </div>
          <div className="rounded-full bg-[#e6fffb] px-3 py-1 text-xs font-semibold text-[#0d9488]">
            Demo
          </div>
        </div>
        <div className="mt-5 rounded-[28px] border border-[#0d9488]/15 bg-gradient-to-br from-[#0d9488] to-[#0f766e] p-6 text-white">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs uppercase tracking-[0.22em] text-white/60">Merchant</p>
              <p className="mt-2 text-lg font-semibold text-white">Workleisure Events</p>
            </div>
            <p className="text-2xl font-bold text-white">
              {formatCurrency(bookingSummary.totalAmount || 0)}
            </p>
          </div>
          <div className="mt-5 space-y-3 text-sm text-white/80">
            <div className="flex items-center justify-between">
              <span>UPI handle</span>
              <span>{maskUpiId(upiId)}</span>
            </div>
            <div className="flex items-center justify-between">
              <span>Reference</span>
              <span>{dummyTxnId}</span>
            </div>
            <div className="flex items-center justify-between">
              <span>Mode</span>
              <span>{upiMode === 'intent' ? 'Intent + QR' : 'Collect request'}</span>
            </div>
          </div>
          <div className="mt-6 rounded-[20px] bg-white/10 px-4 py-3 text-sm text-white/85">
            Approval typically lands in under 5 seconds in this payment flow.
          </div>
        </div>
      </div>
    </div>
  );

  const renderCardPanel = () => (
    <div className="grid gap-6 2xl:grid-cols-[1.1fr_0.9fr]">
      <div className="space-y-4">
        <div className="rounded-[28px] border border-slate-200 bg-white p-6">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Saved style</p>
              <h3 className="mt-2 text-lg font-semibold text-slate-900">Enter card details</h3>
            </div>
            <div className="rounded-full bg-[#e6fffb] px-3 py-1 text-xs font-semibold text-[#0d9488]">
              Visa / Mastercard
            </div>
          </div>

          <div className="mt-5 space-y-4">
            <div>
              <label className="text-xs uppercase tracking-[0.2em] text-slate-400">
                Card Number
              </label>
              <input
                type="text"
                inputMode="numeric"
                value={cardNumber}
                onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
                placeholder="1234 5678 9012 3456"
                className={`${inputClass} mt-2`}
              />
            </div>

            <div>
              <label className="text-xs uppercase tracking-[0.2em] text-slate-400">
                Card Holder Name
              </label>
              <input
                type="text"
                value={cardName}
                onChange={(e) => setCardName(e.target.value)}
                placeholder="Name on card"
                className={`${inputClass} mt-2`}
              />
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label className="text-xs uppercase tracking-[0.2em] text-slate-400">Expiry</label>
                <input
                  type="text"
                  inputMode="numeric"
                  value={cardExpiry}
                  onChange={(e) => setCardExpiry(formatExpiry(e.target.value))}
                  placeholder="MM/YY"
                  className={`${inputClass} mt-2`}
                />
              </div>
              <div>
                <label className="text-xs uppercase tracking-[0.2em] text-slate-400">CVV</label>
                <input
                  type="password"
                  inputMode="numeric"
                  maxLength={3}
                  value={cardCvv}
                  onChange={(e) => setCardCvv(e.target.value.replace(/\D/g, '').slice(0, 3))}
                  placeholder="123"
                  className={`${inputClass} mt-2`}
                />
              </div>
            </div>
          </div>
        </div>

        <div className="rounded-[26px] border border-[#0d9488]/15 bg-[#f8fffe] p-5">
          <div className="flex items-start gap-3">
            <FiLock className="mt-0.5 text-lg text-[#0d9488]" />
            <div>
              <p className="text-sm font-semibold text-slate-900">3D Secure verification preview</p>
              <p className="mt-1 text-sm text-slate-500">
                After tapping pay, we simulate an OTP challenge and auto-approve it.
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="rounded-[30px] border border-[#0d9488]/15 bg-gradient-to-br from-[#0d9488] to-[#0f766e] p-6">
        <div className="h-full rounded-[24px] border border-white/10 bg-white/5 p-6">
          <div className="flex items-center justify-between text-white">
            <div>
              <p className="text-xs uppercase tracking-[0.22em] text-white/60">Virtual card</p>
              <p className="mt-2 text-lg font-semibold">Workleisure SecurePay</p>
            </div>
            <FiCreditCard className="text-2xl text-white" />
          </div>

          <div className="mt-12">
            <p className="text-2xl font-semibold tracking-[0.24em] text-white">
              {(cardNumber || '4111 1111 1111 1111').padEnd(19, '*')}
            </p>
            <div className="mt-8 flex items-end justify-between">
              <div>
                <p className="text-xs uppercase tracking-[0.2em] text-white/60">Card Holder</p>
                <p className="mt-2 text-sm font-medium text-white">{cardName || 'Demo User'}</p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-[0.2em] text-white/60">Expires</p>
                <p className="mt-2 text-sm font-medium text-white">{cardExpiry || '12/28'}</p>
              </div>
            </div>
          </div>

          <div className="mt-8 rounded-[20px] bg-white/10 px-4 py-3 text-sm text-white/80">
            Test card preview only. No details are sent to a real gateway.
          </div>
        </div>
      </div>
    </div>
  );

  const renderNetBankingPanel = () => (
    <div className="grid gap-6 2xl:grid-cols-[0.9fr_1.1fr]">
      <div className="space-y-3">
        {BANKS.map((bank) => (
          <button
            key={bank}
            type="button"
            onClick={() => setSelectedBank(bank)}
            className={`flex w-full items-center justify-between rounded-[22px] border px-4 py-4 text-left transition ${
              selectedBank === bank
                ? 'border-[#0d9488] bg-[#e6fffb]'
                : 'border-slate-200 bg-white hover:border-[#0d9488]/35 hover:bg-[#f8fffe]'
            }`}
          >
            <div>
              <p className="font-medium text-slate-900">{bank}</p>
              <p className="mt-1 text-xs text-slate-500">Retail login + auto callback simulation</p>
            </div>
            <div
              className={`h-4 w-4 rounded-full border ${
                selectedBank === bank ? 'border-[#0d9488] bg-[#0d9488]' : 'border-slate-300'
              }`}
            />
          </button>
        ))}
      </div>

      <div className="rounded-[30px] border border-slate-200 bg-white p-6">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Redirect preview</p>
            <h3 className="mt-2 text-lg font-semibold text-slate-900">{selectedBank}</h3>
          </div>
          <div className="rounded-full bg-[#e6fffb] px-3 py-1 text-xs font-semibold text-[#0d9488]">
            Secure netbanking
          </div>
        </div>

        <div className="mt-5 rounded-[28px] bg-white text-slate-900">
          <div className="rounded-t-[28px] border-b border-slate-200 px-5 py-4">
            <p className="text-sm font-semibold">{selectedBank} internet banking</p>
            <p className="mt-1 text-xs text-slate-500">
              This is a visual simulation of a bank login handoff.
            </p>
          </div>
          <div className="space-y-4 px-5 py-5">
            <div>
              <label className="text-xs uppercase tracking-[0.16em] text-slate-400">
                Customer ID
              </label>
              <input
                type="text"
                defaultValue="demo-customer"
                className="mt-2 w-full rounded-[18px] border border-slate-200 px-4 py-3 text-sm outline-none"
                readOnly
              />
            </div>
            <div>
              <label className="text-xs uppercase tracking-[0.16em] text-slate-400">Password</label>
              <input
                type="password"
                defaultValue="password123"
                className="mt-2 w-full rounded-[18px] border border-slate-200 px-4 py-3 text-sm outline-none"
                readOnly
              />
            </div>
            <div className="rounded-[18px] bg-[#e6fffb] px-4 py-3 text-sm text-[#0d9488]">
              After continue, we instantly mark the bank authorization as successful.
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const renderVenuePanel = () => (
    <div className="grid gap-6 2xl:grid-cols-[1.05fr_0.95fr]">
      <div className="space-y-4">
        <div className="rounded-[28px] border border-slate-200 bg-white p-6">
          <p className="text-xs uppercase tracking-[0.24em] text-slate-400">
            Reserve and pay later
          </p>
          <h3 className="mt-2 text-lg font-semibold text-slate-900">Venue collection details</h3>
          <div className="mt-5 grid gap-4 md:grid-cols-2">
            <div className="rounded-[22px] border border-slate-200 bg-[#f8fffe] p-4">
              <p className="text-sm text-slate-500">Collection point</p>
              <p className="mt-2 font-semibold text-slate-900">{event.venueName}</p>
              <p className="mt-1 text-sm text-slate-500">
                {event.location?.fullAddress || event.venueAddress}
              </p>
            </div>
            <div className="rounded-[22px] border border-slate-200 bg-[#f8fffe] p-4">
              <p className="text-sm text-slate-500">Payment window</p>
              <p className="mt-2 font-semibold text-slate-900">Until event check-in</p>
              <p className="mt-1 text-sm text-slate-500">
                Our team will verify reservation status at the gate.
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-[26px] border border-[#0d9488]/15 bg-[#f8fffe] p-5">
          <p className="text-sm font-semibold text-slate-900"> hold notice</p>
          <p className="mt-2 text-sm text-slate-500">
            This screen simulates a real reserve-now-pay-later flow and will still confirm the
            booking in the app.
          </p>
        </div>
      </div>

      <div className="rounded-[30px] border border-[#0d9488]/15 bg-gradient-to-br from-[#0d9488] to-[#0f766e] p-6 text-white">
        <p className="text-xs uppercase tracking-[0.24em] text-white/65">Reservation slip</p>
        <h3 className="mt-2 text-2xl font-semibold">Pay at venue</h3>
        <div className="mt-6 space-y-4">
          <div className="rounded-[20px] bg-white/10 px-4 py-4">
            <p className="text-sm text-white/70">Guest</p>
            <p className="mt-1 font-semibold text-white">
              {currentUser?.name || currentUser?.email || 'Demo Guest'}
            </p>
          </div>
          <div className="rounded-[20px] bg-white/10 px-4 py-4">
            <p className="text-sm text-white/70">Amount to collect</p>
            <p className="mt-1 text-2xl font-bold text-white">
              {formatCurrency(bookingSummary.totalAmount || 0)}
            </p>
          </div>
          <div className="rounded-[20px] border border-dashed border-white/30 px-4 py-4">
            <p className="text-sm text-white/70">Reservation code</p>
            <p className="mt-1 font-semibold tracking-[0.18em] text-white">{dummyTxnId}</p>
          </div>
        </div>
      </div>
    </div>
  );

  const renderGatewayPanel = () => {
    if (selectedMethod === 'upi') return renderUpiPanel();
    if (selectedMethod === 'card') return renderCardPanel();
    if (selectedMethod === 'netbanking') return renderNetBankingPanel();
    return renderVenuePanel();
  };

  const renderVerificationActionPanel = () => {
    if (verificationState.phase === 'upi-approval') {
      return (
        <div className="rounded-[24px] border border-slate-200 bg-white p-5">
          <p className="text-sm font-semibold text-slate-900">Approve in {selectedAppMeta.name}</p>
          <p className="mt-2 text-sm text-slate-500">
            This request is waiting on {maskUpiId(upiId)}. In a real app the user would switch to
            the UPI app and tap approve.
          </p>
          <div className="mt-4 rounded-[20px] bg-[#f8fffe] p-4">
            <div className="flex items-center justify-between text-sm">
              <span className="text-slate-500">Amount</span>
              <span className="font-semibold text-slate-900">
                {formatCurrency(bookingSummary.totalAmount || 0)}
              </span>
            </div>
            <div className="mt-2 flex items-center justify-between text-sm">
              <span className="text-slate-500">App</span>
              <span className="font-semibold text-slate-900">{selectedAppMeta.name}</span>
            </div>
          </div>
        </div>
      );
    }

    if (verificationState.phase === 'card-otp') {
      return (
        <div className="rounded-[24px] border border-slate-200 bg-white p-5">
          <p className="text-sm font-semibold text-slate-900">Enter OTP to authorize card</p>
          <p className="mt-2 text-sm text-slate-500">
            We sent a OTP to your registered mobile number. Use `4821` to continue this payment
            flow.
          </p>
          <div className="mt-4 grid gap-3 sm:grid-cols-[1fr_auto]">
            <input
              type="text"
              inputMode="numeric"
              maxLength={4}
              value={enteredOtp}
              onChange={(e) => setEnteredOtp(e.target.value.replace(/\D/g, '').slice(0, 4))}
              placeholder="Enter OTP"
              className={inputClass}
            />
            <div className="rounded-2xl bg-[#e6fffb] px-4 py-3 text-sm font-semibold text-[#0d9488]">
              Demo OTP: 4821
            </div>
          </div>
        </div>
      );
    }

    if (verificationState.phase === 'bank-login') {
      return (
        <div className="rounded-[24px] border border-slate-200 bg-white p-5">
          <p className="text-sm font-semibold text-slate-900">Login and authorize with bank</p>
          <p className="mt-2 text-sm text-slate-500">
            This simulates the bank authentication page before the payment callback returns to
            Workleisure.
          </p>
          <div className="mt-4 rounded-[20px] bg-[#f8fffe] p-4 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-slate-500">Bank</span>
              <span className="font-semibold text-slate-900">{selectedBank}</span>
            </div>
            <div className="mt-2 flex items-center justify-between">
              <span className="text-slate-500">Customer ID</span>
              <span className="font-semibold text-slate-900">demo-customer</span>
            </div>
          </div>
        </div>
      );
    }

    if (verificationState.phase === 'venue-confirm') {
      return (
        <div className="rounded-[24px] border border-slate-200 bg-white p-5">
          <p className="text-sm font-semibold text-slate-900">Confirm reservation hold</p>
          <p className="mt-2 text-sm text-slate-500">
            The app will reserve your seat now and collect the payment physically at the venue
            counter.
          </p>
          <div className="mt-4 rounded-[20px] bg-[#f8fffe] p-4 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-slate-500">Venue</span>
              <span className="font-semibold text-slate-900">{event.venueName}</span>
            </div>
            <div className="mt-2 flex items-center justify-between">
              <span className="text-slate-500">Reservation total</span>
              <span className="font-semibold text-slate-900">
                {formatCurrency(bookingSummary.totalAmount || 0)}
              </span>
            </div>
          </div>
        </div>
      );
    }

    return null;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#e6fffb] via-white to-[#f0fdfa] px-4 py-4">
      {verificationState.open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0f172a]/40 px-4 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            className="flex max-h-[92vh] w-full max-w-lg flex-col overflow-hidden rounded-[32px] border border-[#0d9488]/15 bg-white text-slate-900 shadow-[0_30px_120px_rgba(15,23,42,0.18)]"
          >
            <div className={`bg-gradient-to-r ${methodMeta.accent} px-6 py-5`}>
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-xs uppercase tracking-[0.24em] text-white/70">
                    Verification in progress
                  </p>
                  <h3 className="mt-2 text-2xl font-semibold">{methodMeta.label}</h3>
                </div>
                <div className="rounded-[22px] border border-white/18 bg-white/10 p-3">
                  <HeroIcon className="text-2xl text-white" />
                </div>
              </div>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto p-6">
              <div className="space-y-5">
                <div className="rounded-[24px] border border-slate-200 bg-[#f8fffe] p-5">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold text-slate-900">
                        {activeVerificationStep?.title}
                      </p>
                      <p className="mt-2 text-sm leading-6 text-slate-500">
                        {activeVerificationStep?.detail}
                      </p>
                    </div>
                    <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#e6fffb]">
                      {verificationState.status === 'success' ? (
                        <FiCheck className="text-xl text-[#0d9488]" />
                      ) : (
                        <div className="h-5 w-5 animate-spin rounded-full border-2 border-[#0d9488]/20 border-t-[#0d9488]" />
                      )}
                    </div>
                  </div>
                </div>

                {renderVerificationActionPanel()}

                <div className="space-y-2.5">
                  {verificationSteps.map((step, index) => {
                    const isDone =
                      verificationState.status === 'success'
                        ? true
                        : index < verificationState.stepIndex;
                    const isActive =
                      verificationState.status !== 'success' &&
                      index === verificationState.stepIndex;

                    return (
                      <div
                        key={step.title}
                        className={`flex items-start gap-3 rounded-[18px] border px-4 py-3 transition ${
                          isDone
                            ? 'border-[#0d9488]/25 bg-[#e6fffb]'
                            : isActive
                              ? 'border-[#0d9488]/25 bg-[#f8fffe]'
                              : 'border-slate-200 bg-white'
                        }`}
                      >
                        <div
                          className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${
                            isDone
                              ? 'bg-[#0d9488] text-white'
                              : isActive
                                ? 'bg-[#0d9488] text-white'
                                : 'bg-slate-100 text-slate-500'
                          }`}
                        >
                          {isDone ? <FiCheck /> : index + 1}
                        </div>
                        <div>
                          <p className="text-sm font-medium text-slate-900">{step.title}</p>
                          <p className="mt-1 text-xs leading-4 text-slate-500">{step.detail}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="flex items-center justify-between rounded-[22px] border border-slate-200 bg-[#f8fffe] px-4 py-3 text-sm">
                  <span className="text-slate-500">Reference</span>
                  <span className="font-semibold text-slate-900">{dummyTxnId}</span>
                </div>
              </div>
            </div>

            <div className="border-t border-slate-200 bg-white px-6 py-4">
              <div className="flex flex-col gap-3 sm:flex-row">
                {isVerificationAwaitingAction && (
                  <Button
                    type="button"
                    onClick={cancelVerification}
                    className="h-12 flex-1 rounded-2xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                  >
                    Cancel
                  </Button>
                )}
                <Button
                  type="button"
                  onClick={approveCurrentFlow}
                  disabled={isVerificationBusy || verificationState.status === 'success'}
                  className="h-12 flex-1 rounded-2xl bg-[#0d9488] text-white hover:bg-[#0f766e]"
                >
                  {verificationState.status === 'success'
                    ? 'Payment successful'
                    : isVerificationBusy
                      ? 'Processing...'
                      : selectedMethod === 'upi'
                        ? `Approve In ${selectedAppMeta.name}`
                        : selectedMethod === 'card'
                          ? 'Submit OTP'
                          : selectedMethod === 'netbanking'
                            ? 'Login & Authorize'
                            : 'Confirm Reservation'}
                </Button>
              </div>
            </div>
          </motion.div>
        </div>
      )}

      <div className="mx-auto max-w-[1520px]">
        <div className="mb-4">
          <Button
            type="button"
            onClick={() => navigate(-1)}
            className="rounded-2xl border border-[#0d9488]/15 bg-white px-5 py-2 text-[#0d9488] shadow-sm hover:bg-[#f0fdfa]"
          >
            <FiArrowLeft className="mr-2" />
            Back
          </Button>
        </div>

        <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
          <motion.section
            variants={STAGGER}
            initial="hidden"
            animate="visible"
            custom={0}
            className="overflow-hidden rounded-[34px] border border-slate-200 bg-white shadow-[0_20px_60px_rgba(15,23,42,0.06)]"
          >
            <div className={`bg-gradient-to-r ${methodMeta.accent} p-6 md:p-7`}>
              <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
                <div className="max-w-2xl">
                  <div className="inline-flex items-center gap-2 rounded-full border border-white/18 bg-white/10 px-4 py-2 text-xs font-semibold uppercase tracking-[0.24em] text-white/80">
                    <HiOutlineSparkles />
                    Secure Gateway
                  </div>
                  <div className="mt-5 flex items-start gap-4">
                    <div className="rounded-[24px] border border-white/16 bg-white/12 p-4">
                      <HeroIcon className="text-3xl text-white" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold uppercase tracking-[0.24em] text-white/60">
                        {methodMeta.badge}
                      </p>
                      <h1 className="mt-2 text-3xl font-bold text-white md:text-4xl">
                        Complete your event payment
                      </h1>
                      <p className="mt-3 max-w-xl text-sm leading-6 text-white">
                        Real-payment-style interface for the selected method, while still using a
                        safe checkout flow for this app.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="w-full max-w-[280px] rounded-[28px] border border-white/16 bg-white/12 p-5 backdrop-blur-md">
                  <p className="text-xs uppercase tracking-[0.22em] text-white">Amount</p>
                  <p className="mt-3 text-4xl font-bold text-white">
                    {formatCurrency(bookingSummary.totalAmount || 0)}
                  </p>
                  <div className="mt-5 space-y-3 text-sm text-white">
                    <div className="flex items-center justify-between">
                      <span>Merchant</span>
                      <span>Workleisure</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Reference</span>
                      <span>{dummyTxnId}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Status</span>
                      <span>{processing ? 'Processing...' : 'Awaiting confirmation'}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="p-6 md:p-7">
              <div className="grid gap-3 md:grid-cols-2 2xl:grid-cols-4">
                {paymentMethods.map(([methodKey, meta], index) => {
                  const Icon = meta.icon;

                  return (
                    <motion.button
                      key={methodKey}
                      type="button"
                      onClick={() => setSelectedMethod(methodKey)}
                      variants={STAGGER}
                      initial="hidden"
                      animate="visible"
                      custom={index + 1}
                      className={`rounded-[24px] border p-4 text-left transition ${
                        selectedMethod === methodKey
                          ? 'border-[#0d9488] bg-[#e6fffb] shadow-[0_10px_30px_rgba(13,148,136,0.10)]'
                          : 'border-slate-200 bg-white hover:border-[#0d9488]/35 hover:bg-[#f8fffe]'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <Icon
                          className={`mt-1 text-xl ${selectedMethod === methodKey ? 'text-[#0d9488]' : 'text-slate-500'}`}
                        />
                        {selectedMethod === methodKey && (
                          <span className="rounded-full bg-[#0d9488] px-2 py-1 text-[11px] font-semibold text-white">
                            Selected
                          </span>
                        )}
                      </div>
                      <p className="mt-4 font-semibold text-slate-900">{meta.label}</p>
                      <p className="mt-1 text-sm text-slate-500">{meta.helper}</p>
                    </motion.button>
                  );
                })}
              </div>

              <div className="mt-7 rounded-[32px] border border-slate-200 bg-[#f7fbfa] p-5 md:p-6">
                {renderGatewayPanel()}
              </div>
            </div>
          </motion.section>

          <motion.aside
            variants={STAGGER}
            initial="hidden"
            animate="visible"
            custom={2}
            className="space-y-6"
          >
            <section className="rounded-[32px] border border-slate-200 bg-white p-5 shadow-[0_20px_60px_rgba(15,23,42,0.06)] xl:sticky xl:top-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs uppercase tracking-[0.22em] text-slate-400">
                    Order summary
                  </p>
                  <h2 className="mt-2 text-xl font-bold text-slate-900">{event.title}</h2>
                </div>
                <div className="rounded-full bg-[#e6fffb] px-3 py-1 text-xs font-semibold text-[#0d9488]">
                  {methodMeta.label}
                </div>
              </div>

              <div className="mt-5 rounded-[24px] bg-[#f7fbfa] p-5">
                <div className="space-y-4">
                  {summaryRows.map((item) => (
                    <div
                      key={item.label}
                      className="flex items-center justify-between gap-4 text-sm"
                    >
                      <span className="text-slate-500">{item.label}</span>
                      <span className="text-right font-semibold text-slate-900">{item.value}</span>
                    </div>
                  ))}
                  {bookingSummary.appliedCoupon?.code && (
                    <div className="flex items-center justify-between gap-4 text-sm">
                      <span className="text-slate-500">Coupon</span>
                      <span className="font-semibold text-[#0d9488]">
                        {bookingSummary.appliedCoupon.code}
                      </span>
                    </div>
                  )}
                  <div className="flex items-center justify-between gap-4 border-t border-slate-200 pt-4">
                    <span className="text-sm text-slate-500">Total payable</span>
                    <span className="text-xl font-bold text-slate-900">
                      {formatCurrency(bookingSummary.totalAmount || 0)}
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-5 rounded-[24px] border border-slate-200 p-5">
                <p className="text-sm font-semibold text-slate-900">Event details</p>
                <div className="mt-4 space-y-3 text-sm text-slate-600">
                  <div className="flex items-start justify-between gap-4">
                    <span>Venue</span>
                    <span className="max-w-[210px] text-right font-medium text-slate-900">
                      {event.venueName}
                    </span>
                  </div>
                  <div className="flex items-start justify-between gap-4">
                    <span>Location</span>
                    <span className="max-w-[210px] text-right font-medium text-slate-900">
                      {event.location?.fullAddress || event.venueAddress}
                    </span>
                  </div>
                </div>
              </div>

              <Button
                type="button"
                onClick={simulatePayment}
                disabled={processing || verificationState.open}
                className="mt-6 h-14 w-full rounded-[22px] bg-[#0d9488] text-base text-white hover:bg-[#0f766e]"
              >
                {processing || verificationState.open
                  ? 'Payment flow active...'
                  : methodMeta.action}
              </Button>

              <p className="mt-3 text-center text-xs leading-5 text-slate-500">
                This checkout is fully simulated for frontend demo purposes. No real payment is
                processed.
              </p>
            </section>

            <section className="rounded-[32px] border border-[#d9efe8] bg-[#f7fffd] p-5">
              <div className="flex items-start gap-3">
                <div className="rounded-2xl bg-[#dff7f2] p-3 text-[#0d9488]">
                  <FiShield className="text-xl" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-900">Trust signals</p>
                  <div className="mt-4 space-y-3 text-sm text-slate-600">
                    <div className="flex items-start gap-3">
                      <FiCheck className="mt-0.5 text-[#0d9488]" />
                      <span>Method-specific UI changes instantly so the screen feels native.</span>
                    </div>
                    <div className="flex items-start gap-3">
                      <FiCheck className="mt-0.5 text-[#0d9488]" />
                      <span>
                        Success action still registers the event booking with your current API.
                      </span>
                    </div>
                    <div className="flex items-start gap-3">
                      <FiCheck className="mt-0.5 text-[#0d9488]" />
                      <span>All payment credentials shown here are demo-only placeholders.</span>
                    </div>
                  </div>
                </div>
              </div>
            </section>
          </motion.aside>
        </div>
      </div>
    </div>
  );
};

export default EventPaymentPage;
