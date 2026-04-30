import { useEffect, useRef, useState } from 'react';
import { useDispatch } from 'react-redux';
import { Button } from '../../features/BookingOverview/ui/button';
import toastService from '../../utils/toastService';
import Icon from '../../components/Icon/Icon';
import {
  useSendEmailOtpMutation,
  useVerifyEmailOtpLoginMutation,
} from '../../store/services/authApi';
import { loginFulfilled } from '../../store/slices/authSlice';
import executeRecaptcha from '../../utils/recaptcha';

const OTP_LENGTH = 6;
const OTP_DURATION_SECONDS = 60;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^\+?[\d\s\-\(\)]{7,20}$/;
const textInputStyle = {
  color: '#0f172a',
  caretColor: '#14b8a6',
  WebkitTextFillColor: '#0f172a',
};

const EventAuthModal = ({ open, action, eventTitle, onClose, onVerified }) => {
  const dispatch = useDispatch();
  const [step, setStep] = useState('entry');
  const [authMethod, setAuthMethod] = useState('email');
  const [email, setEmail] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [otpDigits, setOtpDigits] = useState(() => Array(OTP_LENGTH).fill(''));
  const [emailError, setEmailError] = useState('');
  const [otpError, setOtpError] = useState('');
  const [secondsLeft, setSecondsLeft] = useState(OTP_DURATION_SECONDS);
  const otpInputRefs = useRef([]);
  const modalRef = useRef(null);
  const [isSendingOtp, setIsSendingOtp] = useState(false);
  const [isResendingOtp, setIsResendingOtp] = useState(false);
  const [isVerifyingOtp, setIsVerifyingOtp] = useState(false);
  const [sendEmailOtp] = useSendEmailOtpMutation();
  const [verifyEmailOtpLogin] = useVerifyEmailOtpLoginMutation();

  useEffect(() => {
    if (!open || step !== 'otp') return undefined;

    if (secondsLeft <= 0) {
      if (!otpError) {
        toastService.error('OTP expired. Please resend OTP.');
      }
      return undefined;
    }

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
  }, [open, otpError, secondsLeft, step]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (modalRef.current && !modalRef.current.contains(event.target)) {
        onClose(); // close modal
      }
    };

    if (open) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [open]);

  useEffect(() => {
    if (!open) {
      setStep('entry');
      setAuthMethod('email');
      setEmail('');
      setPhoneNumber('');
      setOtpDigits(Array(OTP_LENGTH).fill(''));
      setEmailError('');
      setOtpError('');
      setSecondsLeft(OTP_DURATION_SECONDS);
      setIsSendingOtp(false);
      setIsResendingOtp(false);
      setIsVerifyingOtp(false);
    }
  }, [open]);

  useEffect(() => {
    if (open && step === 'otp') {
      otpInputRefs.current[0]?.focus();
    }
  }, [open, step]);

  if (!open) return null;

  const isEmailMethod = authMethod === 'email';
  const otpValue = otpDigits.join('');
  const formattedTimer = `00:${String(secondsLeft).padStart(2, '0')}`;

  const resetOtpState = (message) => {
    setOtpDigits(Array(OTP_LENGTH).fill(''));
    setOtpError('');
    setSecondsLeft(OTP_DURATION_SECONDS);
    toastService.success(message);
  };

  const handleSendOtp = async () => {
    if (isSendingOtp || isResendingOtp || isVerifyingOtp) return;

    if (isEmailMethod) {
      const trimmedEmail = email.trim();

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

      setIsSendingOtp(true);

      let recaptchaToken;
      try {
        recaptchaToken = await executeRecaptcha('event_auth');
      } catch (error) {
        console.error('reCAPTCHA execution error:', error);
        toastService.error(error.message || 'Security verification failed. Please try again.');
        setIsSendingOtp(false);
        return;
      }

      if (!recaptchaToken) {
        toastService.error('Security verification failed. Please refresh the page and try again.');
        setIsSendingOtp(false);
        return;
      }

      sendEmailOtp({
        email: trimmedEmail,
        source: 'event_auth_modal',
        action: action === 'join' ? 'join event' : 'create event',
        eventTitle,
        recaptchaToken,
      })
        .unwrap()
        .then(() => {
          setEmail(trimmedEmail);
          setEmailError('');
          resetOtpState('OTP sent successfully to your email');
          setStep('otp');
        })
        .catch((err) => {
          const errorMessage = err?.data?.message || 'Failed to send OTP to your email';
          setEmailError(errorMessage);
          toastService.error(errorMessage);
        })
        .finally(() => {
          setIsSendingOtp(false);
        });
      return;
    }

    const trimmedPhoneNumber = phoneNumber.trim();

    if (!trimmedPhoneNumber) {
      setOtpError('Mobile number is required.');
      toastService.error('Mobile number is required');
      return;
    }

    if (!PHONE_REGEX.test(trimmedPhoneNumber)) {
      setOtpError('Please enter a valid contact number (10 digits or with country code).');
      toastService.error('Please enter a valid contact number (10 digits or with country code)');
      return;
    }

    setPhoneNumber(trimmedPhoneNumber);
    setOtpError('');
    resetOtpState('OTP sent successfully to your mobile number');
    setStep('otp');
  };

  const handleVerifyOtp = () => {
    if (isSendingOtp || isResendingOtp || isVerifyingOtp) return;

    if (secondsLeft <= 0) {
      toastService.error('OTP expired. Please resend OTP');
      return;
    }

    if (otpValue.length !== OTP_LENGTH) {
      setOtpError('Please enter complete OTP');
      toastService.error('Please enter complete OTP');
      return;
    }

    setIsVerifyingOtp(true);
    verifyEmailOtpLogin({
      email: email.trim(),
      otp: otpValue,
      source: 'event_auth_modal',
      action: action === 'join' ? 'join event' : 'create event',
      eventTitle,
    })
      .unwrap()
      .then((response) => {
        setOtpError('');
        dispatch(loginFulfilled(response));
        toastService.success(
          action === 'join'
            ? 'OTP verified successfully. You can continue to join the event.'
            : 'OTP verified successfully. You can continue to create your event.',
        );

        setStep('entry');
        setAuthMethod('email');
        setEmail('');
        setPhoneNumber('');
        setOtpDigits(Array(OTP_LENGTH).fill(''));
        setSecondsLeft(OTP_DURATION_SECONDS);
        onClose();
        onVerified?.(response);
      })
      .catch((err) => {
        const errorMessage = err?.data?.message || 'Failed to verify OTP';
        setOtpError(errorMessage);
        toastService.error(errorMessage);
      })
      .finally(() => {
        setIsVerifyingOtp(false);
      });
  };

  const handleResendOtp = async () => {
    if (isEmailMethod && !EMAIL_REGEX.test(email.trim())) {
      setStep('entry');
      setEmailError('Please enter a valid email address before requesting OTP again.');
      return;
    }

    if (!isEmailMethod && !PHONE_REGEX.test(phoneNumber.trim())) {
      setStep('entry');
      setOtpError('Please enter a valid mobile number before requesting OTP again.');
      return;
    }

    setIsResendingOtp(true);

    let recaptchaToken;
    try {
      recaptchaToken = await executeRecaptcha('event_auth_resend');
    } catch (error) {
      console.error('reCAPTCHA execution error:', error);
      toastService.error(error.message || 'Security verification failed. Please try again.');
      setIsResendingOtp(false);
      return;
    }

    if (!recaptchaToken) {
      toastService.error('Security verification failed. Please refresh the page and try again.');
      setIsResendingOtp(false);
      return;
    }

    sendEmailOtp({
      email: email.trim(),
      source: 'event_auth_modal',
      action: action === 'join' ? 'join event' : 'create event',
      eventTitle,
      recaptchaToken,
    })
      .unwrap()
      .then(() => {
        resetOtpState(
          `OTP resent successfully to your ${isEmailMethod ? 'email' : 'mobile number'}`,
        );
        otpInputRefs.current[0]?.focus();
      })
      .catch((err) => {
        const errorMessage = err?.data?.message || 'Failed to resend OTP';
        setOtpError(errorMessage);
        toastService.error(errorMessage);
      })
      .finally(() => {
        setIsResendingOtp(false);
      });
  };

  const handleBackToEntry = () => {
    setStep('entry');
    setOtpDigits(Array(OTP_LENGTH).fill(''));
    setOtpError('');
    setSecondsLeft(OTP_DURATION_SECONDS);
  };

  const handleOtpChange = (index, value) => {
    const cleanValue = value.replace(/\D/g, '');

    if (!cleanValue) {
      setOtpDigits((prev) => {
        const next = [...prev];
        next[index] = '';
        return next;
      });
      return;
    }

    setOtpError('');

    if (cleanValue.length > 1) {
      const pastedDigits = cleanValue.slice(0, OTP_LENGTH).split('');
      setOtpDigits((prev) => {
        const next = [...prev];
        pastedDigits.forEach((digit, pastedIndex) => {
          next[pastedIndex] = digit;
        });
        return next;
      });

      const nextFocusIndex = Math.min(pastedDigits.length, OTP_LENGTH - 1);
      otpInputRefs.current[nextFocusIndex]?.focus();
      return;
    }

    setOtpDigits((prev) => {
      const next = [...prev];
      next[index] = cleanValue;
      return next;
    });

    if (index < OTP_LENGTH - 1) {
      otpInputRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (index, event) => {
    if (event.key === 'Backspace' && !otpDigits[index] && index > 0) {
      otpInputRefs.current[index - 1]?.focus();
    }

    if (event.key === 'Enter') {
      event.preventDefault();
      handleVerifyOtp();
    }

    if (event.key === 'ArrowLeft' && index > 0) {
      event.preventDefault();
      otpInputRefs.current[index - 1]?.focus();
    }

    if (event.key === 'ArrowRight' && index < OTP_LENGTH - 1) {
      event.preventDefault();
      otpInputRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpPaste = (event) => {
    event.preventDefault();
    const pastedDigits = event.clipboardData
      .getData('text')
      .replace(/\D/g, '')
      .slice(0, OTP_LENGTH)
      .split('');

    if (!pastedDigits.length) return;

    setOtpDigits((prev) => {
      const next = [...prev];
      for (let i = 0; i < OTP_LENGTH; i += 1) {
        next[i] = pastedDigits[i] || '';
      }
      return next;
    });

    setOtpError('');
    otpInputRefs.current[Math.min(pastedDigits.length, OTP_LENGTH - 1)]?.focus();
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 px-4 backdrop-blur-md">
      <div
        ref={modalRef}
        role="dialog"
        aria-modal="true"
        tabIndex={-1}
        className="relative w-full max-w-[min(95vw,28rem)] overflow-x-hidden max-h-[calc(100vh-3rem)] overflow-y-auto rounded-[15px] border border-primary bg-white px-6 py-6 text-[#0d9488] sm:px-6"
      >
        {/* Background Effects */}
        <div className="pointer-events-none bg-white absolute inset-0 z-0">
          <div className="absolute -left-10 top-16 h-40 w-40 rounded-full bg-[#0d9488]/15 blur-3xl" />
          <div className="absolute -right-12 bottom-12 h-44 w-44 rounded-full bg-[#0d9488]/20 blur-3xl" />
        </div>

        {/* ✅ Close Button */}
        <button
          onClick={onClose}
          className="absolute top-2 right-2 z-50 flex items-center justify-center w-8 h-8 rounded-full bg-white transition"
        >
          <Icon name="close" size={18} />
        </button>
        <div className="pointer-events-none absolute inset-0 bg-white">
          <div className="absolute -left-10 top-16 h-40 w-40 rounded-full bg-[#0d9488]/15 blur-3xl" />
          <div className="absolute -right-12 bottom-12 h-44 w-44 rounded-full bg-[#0d9488]/20 blur-3xl" />
        </div>

        <div className="relative z-10 flex items-start justify-between">
          <div className="flex-1 text-center">
            <p className="text-base font-medium leading-7 text-[#0d9488]">
              Find offline experiences, join communities and connect with people
            </p>
            <h2 className="md:mt-8 mt-4 text-2xl font-bold text-[#0d9488]">
              {step === 'entry' ? 'Enter Your Email' : 'Enter Your OTP'}
            </h2>
            {step === 'entry' ? (
              <p className="mt-4 text-sm text-[#0d9488]">
                Use your email to receive a one-time OTP and continue.
              </p>
            ) : (
              <p className="mt-4 text-sm text-[#0d9488]">We have sent the OTP to your email.</p>
            )}
            {eventTitle && (
              <p className="mt-2 break-words text-sm tracking-[0.18em] font-bold text-[#0d9488] underline">
                {eventTitle}
              </p>
            )}
          </div>
        </div>

        {step === 'entry' ? (
          <div className="relative z-10 md:mt-8 mt-3 space-y-5">
            <div className="space-y-3">
              <input
                type="email"
                name="event-auth-email"
                autoComplete="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setEmailError('');
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleSendOtp();
                  }
                }}
                placeholder="Enter your email"
                style={textInputStyle}
                className={`pointer-events-auto h-12 w-full rounded-lg border bg-white px-4 text-base text-slate-900 outline-none placeholder:text-slate-400 focus:border-[#14b8a6] focus:ring-2 focus:ring-[#14b8a6]/25 ${
                  emailError ? 'border-red-400/70' : 'border-slate-200'
                }`}
              />
              {emailError && <p className="text-base text-[#0d9488]">{emailError}</p>}
            </div>

            {/* {!isEmailMethod ? (
              <div className="space-y-3">
                <div className="flex gap-3">
                  <div className="flex h-12 min-w-[80px] items-center justify-center rounded-lg border border-slate-200 bg-white px-2 text-base font-semibold text-slate-900">
                    {countryCode}
                  </div>

                  <input
                    type="tel"
                    name="event-auth-phone"
                    autoComplete="tel"
                    value={phoneNumber}
                    onChange={(e) => {
                      setPhoneNumber(e.target.value.replace(/\D/g, '').slice(0, 10));
                      setPhoneError('');
                    }}
                    placeholder="Enter mobile number"
                    style={textInputStyle}
                    className={`pointer-events-auto h-12 flex-1 rounded-lg border bg-white px-4 text-base text-slate-900 outline-none placeholder:text-slate-400 focus:border-[#14b8a6] focus:ring-2 focus:ring-[#14b8a6]/25 ${
                      phoneError ? 'border-red-400/70' : 'border-slate-200'
                    }`}
                  />
                </div>
                {phoneError && <p className="text-base text-white">{phoneError}</p>}
              </div>
            ) : null} */}

            <Button
              type="button"
              onClick={handleSendOtp}
              disabled={isSendingOtp || isResendingOtp || isVerifyingOtp}
              className="h-12 w-full rounded-lg !bg-[#0d9488] text-base font-bold uppercase tracking-[0.02em] !text-white hover:opacity-95 border border-white disabled:opacity-60"
            >
              {isSendingOtp ? 'Sending...' : 'Send OTP'}
            </Button>

            <p className="text-center text-sm leading-6 text-[#0d9488]">
              By continuing, you agree to our Terms of Service Privacy Policy
            </p>

            {/* <button
              type="button"
              onClick={handleSwitchMethod}
              className="mx-auto block text-center text-base font-semibold text-[#0d9488] transition underline"
            >
              {isEmailMethod ? 'Sign in with Phone Number' : 'Sign in with Email'}
            </button> */}
          </div>
        ) : (
          <div className="relative z-10 mt-3 space-y-1">
            <div className="rounded-lg border border-primary bg-[#0d9488]  text-center py-2 text-sm font-medium text-[#fff]">
              OTP sent successfully to your email
            </div>

            <div className="rounded-lg bg-white/6 px-4 py-1 text-center">
              {/* <p className="text-xs font-semibold uppercase tracking-[0.14em] text-white/45">
                OTP Valid For
              </p> */}
              <p
                className={`mt-1 text-lg font-bold ${secondsLeft > 0 ? 'text-white' : 'text-red-600'}`}
              >
                {formattedTimer}
              </p>
            </div>

            <div className="space-y-3">
              <div
                className="grid grid-cols-6 gap-2 rounded-xl bg-white/8 px-3 py-4"
                onPaste={handleOtpPaste}
              >
                {otpDigits.map((digit, index) => (
                  <input
                    key={index}
                    ref={(element) => {
                      otpInputRefs.current[index] = element;
                    }}
                    style={textInputStyle}
                    inputMode="numeric"
                    maxLength={1}
                    value={digit}
                    onChange={(e) => handleOtpChange(index, e.target.value)}
                    onKeyDown={(e) => handleOtpKeyDown(index, e)}
                    className={`pointer-events-auto h-12 min-w-[3rem] rounded-xl border text-center text-xl font-semibold text-slate-900 outline-none transition-all duration-200 focus:border-[#14b8a6] focus:ring-2 focus:ring-[#14b8a6]/25 ${
                      digit ? 'border-[#14b8a6] bg-[#ecfdf5]' : 'border-slate-200 bg-white'
                    }`}
                  />
                ))}
              </div>
              {otpError && <p className="text-base text-white">{otpError}</p>}
            </div>

            <div className="space-y-4">
              <Button
                type="button"
                onClick={handleVerifyOtp}
                disabled={isVerifyingOtp || isSendingOtp || isResendingOtp}
                className="h-12 w-full rounded-lg bg-[#0d9488] text-base font-bold uppercase tracking-[0.02em] text-white hover:opacity-95 disabled:opacity-60"
              >
                {isVerifyingOtp ? 'Verifying...' : 'Verify'}
              </Button>

              <p className="text-center text-sm text-[#0d9488]">
                Didn&apos;t receive code?{' '}
                {secondsLeft > 0 ? (
                  <span className="font-semibold text-[#0d9488] underline">Resend in {secondsLeft}s</span>
                ) : (
                  <button
                    type="button"
                    onClick={handleResendOtp}
                    disabled={isResendingOtp || isSendingOtp || isVerifyingOtp}
                    className="font-semibold text-[#0d9488] underline transition disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {isResendingOtp ? 'Resending...' : 'Resend OTP'}
                  </button>
                )}
              </p>

              <button
                type="button"
                onClick={handleBackToEntry}
                className="mx-auto flex items-center gap-2 text-base font-medium text-white transition underline"
              >
                <span aria-hidden="true">&larr;</span>
                Back to email
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default EventAuthModal;
