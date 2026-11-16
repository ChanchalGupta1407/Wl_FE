import { useEffect, useRef, useState } from 'react';
import { useDispatch } from 'react-redux';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Button } from '../../features/BookingOverview/ui/button';
import toastService from '../../utils/toastService';
import Icon from '../../components/Icon/Icon';
import {
  useRequestEventMagicLinkMutation,
  useSendEmailOtpMutation,
  useVerifyEmailOtpLoginMutation,
} from '../../store/services/authApi';
import { loginFulfilled } from '../../store/slices/authSlice';
import { RequiredLabel } from '../../utils/helperFunctions';

const OTP_LENGTH = 6;
const OTP_DURATION_SECONDS = 120;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^\+?[\d\s\-\(\)]{7,20}$/;
const textInputStyle = {
  color: '#0f172a',
  caretColor: '#14b8a6',
};

const EventAuthModal = ({ open, action, eventTitle, onClose, onVerified, eventId }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  // Steps: 'ask-registered' (default) -> 'otp-entry' / 'otp-verify' (for registered) OR 'entry' / 'success' (for new user / lead)
  const [step, setStep] = useState('ask-registered');
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [emailError, setEmailError] = useState('');

  // OTP login state
  const [otpEmail, setOtpEmail] = useState('');
  const [otpDigits, setOtpDigits] = useState(() => Array(OTP_LENGTH).fill(''));
  const [otpError, setOtpError] = useState('');
  const [secondsLeft, setSecondsLeft] = useState(OTP_DURATION_SECONDS);
  const [isSendingOtp, setIsSendingOtp] = useState(false);
  const [isVerifyingOtp, setIsVerifyingOtp] = useState(false);

  const modalRef = useRef(null);
  const otpInputRefs = useRef([]);
  const [isSendingLink, setIsSendingLink] = useState(false);

  const [requestEventMagicLink] = useRequestEventMagicLinkMutation();
  const [sendEmailOtp] = useSendEmailOtpMutation();
  const [verifyEmailOtpLogin] = useVerifyEmailOtpLoginMutation();

  useEffect(() => {
    if (!open) {
      setStep('ask-registered');
      setEmail('');
      setPhoneNumber('');
      setName('');
      setEmailError('');
      setOtpEmail('');
      setOtpDigits(Array(OTP_LENGTH).fill(''));
      setOtpError('');
      setIsSendingLink(false);
      setIsSendingOtp(false);
      setIsVerifyingOtp(false);
    }
  }, [open]);

  // Countdown timer for OTP
  useEffect(() => {
    if (step !== 'otp-verify') return undefined;
    if (secondsLeft <= 0) return undefined;

    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [step, secondsLeft]);

  useEffect(() => {
    if (step === 'otp-verify') {
      otpInputRefs.current[0]?.focus();
    }
  }, [step]);

  if (!open) return null;

  const currentRedirectUrl = location.pathname + location.search;

  // Handler for Lead / Magic Link (Original "New User" flow)
  const handleSendLink = async () => {
    if (isSendingLink) return;

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedPhone = phoneNumber.trim();

    if (!trimmedName) {
      setEmailError('Display Name is required.');
      toastService.error('Display Name is required');
      return;
    }

    if (!trimmedEmail) {
      setEmailError('Email is required.');
      toastService.error('Email is required');
      return;
    }

    if (!EMAIL_REGEX.test(trimmedEmail)) {
      setEmailError('Please enter a valid email address.');
      toastService.error('Please enter a valid email address');
      return;
    }

    if (!trimmedPhone) {
      setEmailError('Mobile number is required.');
      toastService.error('Mobile number is required');
      return;
    }

    if (!PHONE_REGEX.test(trimmedPhone)) {
      setEmailError('Please enter a valid mobile number.');
      toastService.error('Please enter a valid mobile number');
      return;
    }

    setIsSendingLink(true);

    let finalEventId = eventId || new URLSearchParams(window.location.search).get('eventId');
    if (!finalEventId) {
      const pathPart = window.location.pathname.split('/').pop();
      if (/^[0-9a-fA-F]{24}$/.test(pathPart)) {
        finalEventId = pathPart;
      }
    }

    requestEventMagicLink({
      email: trimmedEmail,
      phone: trimmedPhone,
      name: trimmedName,
      ...(finalEventId && { eventId: finalEventId }),
    })
      .unwrap()
      .then(() => {
        setEmailError('');
        toastService.success('Verification link sent to your email');
        setStep('success');
      })
      .catch((err) => {
        const errorMessage = err?.data?.message || 'Failed to send verification link';
        setEmailError(errorMessage);
        toastService.error(errorMessage);
      })
      .finally(() => {
        setIsSendingLink(false);
      });
  };

  // Handler for Sending OTP (Registered user flow)
  const handleSendOtp = async () => {
    const trimmedEmail = otpEmail.trim().toLowerCase();
    if (!trimmedEmail || !EMAIL_REGEX.test(trimmedEmail)) {
      setOtpError('Please enter a valid email address');
      toastService.error('Please enter a valid email address');
      return;
    }

    setOtpError('');
    setIsSendingOtp(true);

    try {
      await sendEmailOtp({
        email: trimmedEmail,
        action: 'event_signin',
        source: 'event_auth_modal',
        eventTitle: eventTitle || '',
      }).unwrap();

      toastService.success('OTP sent to your email');
      setSecondsLeft(OTP_DURATION_SECONDS);
      setStep('otp-verify');
    } catch (err) {
      const msg = err?.data?.message || err?.message || 'Failed to send OTP. Please try again.';
      setOtpError(msg);
      toastService.error(msg);
    } finally {
      setIsSendingOtp(false);
    }
  };

  // Handler for Verifying OTP and completing login
  const handleVerifyOtp = async () => {
    const code = otpDigits.join('').trim();
    if (code.length !== OTP_LENGTH) {
      setOtpError(`Please enter all ${OTP_LENGTH} digits`);
      return;
    }

    setOtpError('');
    setIsVerifyingOtp(true);

    try {
      const response = await verifyEmailOtpLogin({
        email: otpEmail.trim().toLowerCase(),
        otp: code,
      }).unwrap();

      if (response.success) {
        toastService.success('Signed in successfully!');
        dispatch(loginFulfilled(response));
        onClose();
        if (onVerified) {
          onVerified(response);
        }
      } else {
        const msg = response.message || 'OTP verification failed';
        setOtpError(msg);
        toastService.error(msg);
      }
    } catch (err) {
      const msg = err?.data?.message || err?.message || 'Invalid or expired OTP';
      setOtpError(msg);
      toastService.error(msg);
    } finally {
      setIsVerifyingOtp(false);
    }
  };

  const handleOtpDigitChange = (index, value) => {
    const clean = value.replace(/\D/g, '').slice(-1);
    setOtpDigits((prev) => {
      const next = [...prev];
      next[index] = clean;
      return next;
    });

    if (clean && index < OTP_LENGTH - 1) {
      otpInputRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otpDigits[index] && index > 0) {
      otpInputRefs.current[index - 1]?.focus();
    }
  };

  const handleOtpPaste = (e) => {
    e.preventDefault();
    const paste = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, OTP_LENGTH);
    if (!paste) return;
    setOtpDigits((prev) => {
      const next = [...prev];
      for (let i = 0; i < OTP_LENGTH; i++) {
        next[i] = paste[i] || '';
      }
      return next;
    });
    otpInputRefs.current[Math.min(paste.length, OTP_LENGTH - 1)]?.focus();
  };

  const handleGoToSignInPage = () => {
    onClose();
    navigate(`/signin?redirect=${encodeURIComponent(currentRedirectUrl)}&mode=otp`);
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 px-4 backdrop-blur-md">
      <div
        ref={modalRef}
        role="dialog"
        aria-modal="true"
        tabIndex={-1}
        className="relative w-full max-w-[min(95vw,28rem)] overflow-x-hidden max-h-[calc(100vh-3rem)] overflow-y-auto rounded-[20px] border border-primary bg-white px-6 py-6 text-[#0d9488] sm:px-6 shadow-2xl"
      >
        {/* Background Effects */}
        <div className="pointer-events-none bg-white absolute inset-0 z-0">
          <div className="absolute -left-10 top-16 h-40 w-40 rounded-full bg-[#0d9488]/15 blur-3xl" />
          <div className="absolute -right-12 bottom-12 h-44 w-44 rounded-full bg-[#0d9488]/20 blur-3xl" />
        </div>

        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-3 right-3 z-50 flex items-center justify-center w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 transition"
        >
          <Icon name="close" size={16} />
        </button>

        {/* ========================================================================= */}
        {/* STEP 1: Ask if registered user                                            */}
        {/* ========================================================================= */}
        {step === 'ask-registered' && (
          <div className="relative z-10 text-center">
            <div className="w-14 h-14 mx-auto bg-teal-50 rounded-full flex items-center justify-center mb-3">
              <Icon name="User" className="w-7 h-7 text-[#0d9488]" />
            </div>

            <h2 className="text-2xl font-bold text-slate-900 tracking-tight">
              Are you a registered user?
            </h2>
            <p className="mt-2 text-sm text-slate-500 max-w-xs mx-auto">
              If you already have a WorkLeisure account, you can quickly sign in with an email OTP.
            </p>

            {eventTitle && (
              <p className="mt-2 text-xs font-semibold text-[#0d9488] bg-teal-50 py-1 px-3 rounded-full inline-block truncate max-w-full">
                {eventTitle}
              </p>
            )}

            <div className="mt-6 space-y-3">
              {/* Option: YES -> Sign In with OTP */}
              <button
                type="button"
                onClick={() => setStep('otp-entry')}
                className="w-full flex items-center justify-between p-4 rounded-xl border-2 border-[#0d9488] bg-[#f0fdfa] hover:bg-[#ccfbf1] text-left transition-all duration-200 shadow-sm group"
              >
                <div>
                  <p className="font-bold text-[#0d9488] text-base group-hover:text-teal-800">
                    Yes, I am registered
                  </p>
                  <p className="text-xs text-slate-600 mt-0.5">
                    Sign in with OTP & continue on this event
                  </p>
                </div>
                <div className="h-8 w-8 rounded-full bg-[#0d9488] text-white flex items-center justify-center shrink-0">
                  <span className="text-sm font-bold">&rarr;</span>
                </div>
              </button>

              {/* Option: NO -> Usual New User Registration Screen */}
              <button
                type="button"
                onClick={() => setStep('entry')}
                className="w-full flex items-center justify-between p-4 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-left transition-all duration-200 shadow-sm group"
              >
                <div>
                  <p className="font-bold text-slate-800 text-base group-hover:text-[#0d9488]">
                    No, I am a new user
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Continue to registration details
                  </p>
                </div>
                <div className="h-8 w-8 rounded-full bg-slate-100 text-slate-600 group-hover:bg-[#0d9488] group-hover:text-white flex items-center justify-center shrink-0 transition-colors">
                  <span className="text-sm font-bold">&rarr;</span>
                </div>
              </button>
            </div>

            <div className="mt-5 text-center">
              <button
                type="button"
                onClick={handleGoToSignInPage}
                className="text-xs text-slate-500 hover:text-[#0d9488] underline font-medium"
              >
                Or use standard sign-in (Password / Google) &rarr;
              </button>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* STEP 2: OTP - Enter Email                                                 */}
        {/* ========================================================================= */}
        {step === 'otp-entry' && (
          <div className="relative z-10 text-center">
            <h2 className="text-2xl font-bold text-slate-900 tracking-tight">
              Sign In with OTP
            </h2>
            <p className="mt-2 text-sm text-slate-500">
              Enter your email to receive a one-time verification code.
            </p>

            <div className="mt-6 space-y-4 text-left">
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                  Email Address <RequiredLabel />
                </label>
                <input
                  type="email"
                  value={otpEmail}
                  onChange={(e) => {
                    setOtpEmail(e.target.value);
                    setOtpError('');
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleSendOtp();
                  }}
                  placeholder="name@example.com"
                  style={textInputStyle}
                  className="h-12 w-full rounded-lg border border-slate-300 bg-white px-4 text-base text-slate-900 outline-none placeholder:text-slate-400 focus:border-[#14b8a6] focus:ring-2 focus:ring-[#14b8a6]/25"
                />
              </div>

              {otpError && <p className="text-xs text-red-500 font-medium">{otpError}</p>}

              <Button
                type="button"
                onClick={handleSendOtp}
                disabled={isSendingOtp}
                className="h-12 w-full rounded-lg !bg-[#0d9488] text-base font-bold uppercase tracking-[0.02em] !text-white hover:opacity-95 disabled:opacity-60 cursor-pointer"
              >
                {isSendingOtp ? 'Sending OTP...' : 'Send OTP'}
              </Button>

              <div className="flex items-center justify-between text-xs pt-2">
                <button
                  type="button"
                  onClick={() => setStep('ask-registered')}
                  className="text-slate-500 hover:text-[#0d9488] font-semibold underline"
                >
                  &larr; Back
                </button>
                <button
                  type="button"
                  onClick={handleGoToSignInPage}
                  className="text-[#0d9488] hover:underline font-semibold"
                >
                  Standard Sign In &rarr;
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* STEP 3: OTP - Verify Digits                                               */}
        {/* ========================================================================= */}
        {step === 'otp-verify' && (
          <div className="relative z-10 text-center">
            <h2 className="text-2xl font-bold text-slate-900 tracking-tight">
              Enter Verification Code
            </h2>
            <p className="mt-2 text-xs text-slate-500">
              We sent a 6-digit OTP to <span className="font-semibold text-slate-800">{otpEmail}</span>
            </p>

            <div className="mt-4 rounded-lg border border-teal-200 bg-teal-50/60 p-2 text-xs text-teal-800 font-medium">
              Valid for: {String(Math.floor(secondsLeft / 60)).padStart(2, '0')}:
              {String(secondsLeft % 60).padStart(2, '0')}
            </div>

            <div className="mt-5 space-y-4">
              <div className="flex justify-center gap-2" onPaste={handleOtpPaste}>
                {otpDigits.map((digit, idx) => (
                  <input
                    key={idx}
                    ref={(el) => {
                      otpInputRefs.current[idx] = el;
                    }}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    value={digit}
                    onChange={(e) => handleOtpDigitChange(idx, e.target.value)}
                    onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                    className="h-11 w-11 rounded-lg border border-slate-300 text-center text-lg font-bold text-slate-900 outline-none focus:border-[#14b8a6] focus:ring-2 focus:ring-[#14b8a6]/25"
                  />
                ))}
              </div>

              {otpError && <p className="text-xs text-red-500 font-medium">{otpError}</p>}

              <Button
                type="button"
                onClick={handleVerifyOtp}
                disabled={isVerifyingOtp || secondsLeft === 0}
                className="h-12 w-full rounded-lg !bg-[#0d9488] text-base font-bold uppercase tracking-[0.02em] !text-white hover:opacity-95 disabled:opacity-60 cursor-pointer"
              >
                {isVerifyingOtp ? 'Verifying...' : 'Verify & Sign In'}
              </Button>

              <div className="flex items-center justify-between text-xs pt-1">
                <button
                  type="button"
                  onClick={() => setStep('otp-entry')}
                  className="text-slate-500 hover:text-[#0d9488] font-semibold underline"
                >
                  &larr; Change Email
                </button>

                {secondsLeft === 0 ? (
                  <button
                    type="button"
                    onClick={handleSendOtp}
                    className="text-[#0d9488] hover:underline font-bold"
                  >
                    Resend OTP
                  </button>
                ) : (
                  <span className="text-slate-400">Resend in {secondsLeft}s</span>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* STEP 4: USUAL ENTRY SCREEN (Name, Email, Phone - "New User" flow)         */}
        {/* ========================================================================= */}
        {step === 'entry' && (
          <div className="relative z-10 text-center">
            <h2 className="text-2xl font-bold text-[#0d9488]">
              Enter Your Details
            </h2>
            <p className="mt-2 text-sm text-slate-500">
              Provide your basic details for registration.
            </p>

            {eventTitle && (
              <p className="mt-2 break-words text-xs tracking-wider font-bold text-[#0d9488] bg-teal-50 py-1 px-3 rounded-full inline-block">
                {eventTitle}
              </p>
            )}

            <div className="mt-5 space-y-3 text-left">
              <input
                type="text"
                name="event-auth-name"
                autoComplete="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Display Name"
                style={textInputStyle}
                className="pointer-events-auto h-12 w-full rounded-lg border border-slate-200 bg-white px-4 text-base text-slate-900 outline-none placeholder:text-slate-400 focus:border-[#14b8a6] focus:ring-2 focus:ring-[#14b8a6]/25"
              />

              <input
                type="email"
                name="event-auth-email"
                autoComplete="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setEmailError('');
                }}
                placeholder="Email Address"
                style={textInputStyle}
                className={`pointer-events-auto h-12 w-full rounded-lg border bg-white px-4 text-base text-slate-900 outline-none placeholder:text-slate-400 focus:border-[#14b8a6] focus:ring-2 focus:ring-[#14b8a6]/25 ${
                  emailError ? 'border-red-400/70' : 'border-slate-200'
                }`}
              />

              <input
                type="tel"
                name="event-auth-phone"
                autoComplete="tel"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                placeholder="Mobile Number"
                style={textInputStyle}
                className="pointer-events-auto h-12 w-full rounded-lg border border-slate-200 bg-white px-4 text-base text-slate-900 outline-none placeholder:text-slate-400 focus:border-[#14b8a6] focus:ring-2 focus:ring-[#14b8a6]/25"
              />

              {emailError && <p className="text-xs text-red-500 font-medium">{emailError}</p>}

              <Button
                type="button"
                onClick={handleSendLink}
                disabled={isSendingLink}
                className="h-12 w-full rounded-lg !bg-[#0d9488] text-base font-bold uppercase tracking-[0.02em] !text-white hover:opacity-95 border border-white disabled:opacity-60 cursor-pointer"
              >
                {isSendingLink ? 'Sending...' : 'Verify your email'}
              </Button>

              <div className="flex items-center justify-between text-xs pt-1">
                <button
                  type="button"
                  onClick={() => setStep('ask-registered')}
                  className="text-slate-500 hover:text-[#0d9488] font-semibold underline"
                >
                  &larr; Back
                </button>
              </div>

              <p className="text-center text-xs leading-5 text-slate-400 pt-2">
                By continuing, you agree to our{' '}
                <Link to="/terms-conditions" target="_blank" rel="noopener noreferrer" className="underline hover:text-slate-600">
                  Terms of Service
                </Link>{' '}
                and{' '}
                <Link to="/privacy-policy" target="_blank" rel="noopener noreferrer" className="underline hover:text-slate-600">
                  Privacy Policy
                </Link>
              </p>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* STEP 5: SUCCESS MESSAGE (Magic Link sent for New User)                    */}
        {/* ========================================================================= */}
        {step === 'success' && (
          <div className="relative z-10 text-center space-y-4">
            <h2 className="text-2xl font-bold text-[#0d9488]">Check Your Email</h2>
            <div className="rounded-lg border border-primary bg-[#0d9488] text-center py-4 px-3 text-sm font-medium text-white">
              A verification link has been sent to your email address. Please check your inbox and click the link to proceed with your event booking.
            </div>

            <div className="space-y-4 mt-6">
              <button
                type="button"
                onClick={() => setStep('entry')}
                className="mx-auto flex items-center gap-2 text-sm font-medium text-[#0d9488] transition underline"
              >
                <span aria-hidden="true">&larr;</span>
                Use a different email
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default EventAuthModal;
