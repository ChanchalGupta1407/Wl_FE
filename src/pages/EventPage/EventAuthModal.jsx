import { useEffect, useRef, useState } from 'react';
import { useDispatch } from 'react-redux';
import { Link } from 'react-router-dom';
import { Button } from '../../features/BookingOverview/ui/button';
import toastService from '../../utils/toastService';
import Icon from '../../components/Icon/Icon';
import {
  useRequestEventMagicLinkMutation,
} from '../../store/services/authApi';
import executeRecaptcha from '../../utils/recaptcha';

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
  const [step, setStep] = useState('entry');
  const [authMethod, setAuthMethod] = useState('email');
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [emailError, setEmailError] = useState('');
  const modalRef = useRef(null);
  const [isSendingLink, setIsSendingLink] = useState(false);
  const [requestEventMagicLink] = useRequestEventMagicLinkMutation();

  useEffect(() => {
    if (!open) {
      setStep('entry');
      setEmail('');
      setPhoneNumber('');
      setName('');
      setEmailError('');
      setIsSendingLink(false);
    }
  }, [open]);

  if (!open) return null;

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

  const handleBackToEntry = () => {
    setStep('entry');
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
              {step === 'entry' ? 'Enter Your Details' : 'Check Your Email'}
            </h2>
            {step === 'entry' ? (
              <p className="mt-4 text-sm text-[#0d9488]">
                Provide your basic details for registration.
              </p>
            ) : (
              <p className="mt-4 text-sm text-[#0d9488]">We have sent a verification link to your email.</p>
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
                type="text"
                name="event-auth-name"
                autoComplete="name"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                }}
                placeholder="Display Name"
                style={textInputStyle}
                className={`pointer-events-auto h-12 w-full rounded-lg border bg-white px-4 text-base text-slate-900 outline-none placeholder:text-slate-400 focus:border-[#14b8a6] focus:ring-2 focus:ring-[#14b8a6]/25 border-slate-200`}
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
                onChange={(e) => {
                  setPhoneNumber(e.target.value);
                }}
                placeholder="Mobile Number"
                style={textInputStyle}
                className={`pointer-events-auto h-12 w-full rounded-lg border bg-white px-4 text-base text-slate-900 outline-none placeholder:text-slate-400 focus:border-[#14b8a6] focus:ring-2 focus:ring-[#14b8a6]/25 border-slate-200`}
              />

              {emailError && <p className="text-base text-[#0d9488]">{emailError}</p>}
            </div>

            <Button
              type="button"
              onClick={handleSendLink}
              disabled={isSendingLink}
              className="h-12 w-full rounded-lg !bg-[#0d9488] text-base font-bold uppercase tracking-[0.02em] !text-white hover:opacity-95 border border-white disabled:opacity-60"
            >
              {isSendingLink ? 'Sending...' : 'Verify your email'}
            </Button>

            <p className="text-center text-sm leading-6 text-[#0d9488]">
              By continuing, you agree to our{' '}
              <Link to="/terms-conditions" target="_blank" rel="noopener noreferrer" className="underline hover:opacity-80">
                Terms of Service
              </Link>{' '}
              and{' '}
              <Link to="/privacy-policy" target="_blank" rel="noopener noreferrer" className="underline hover:opacity-80">
                Privacy Policy
              </Link>
            </p>
          </div>
        ) : (
          <div className="relative z-10 mt-3 space-y-4">
            <div className="rounded-lg border border-primary bg-[#0d9488] text-center py-4 px-2 text-base font-medium text-[#fff]">
              A verification link has been sent to your email address. Please check your inbox and click the link to proceed with your event booking.
            </div>

            <div className="space-y-4 mt-6">
              <button
                type="button"
                onClick={handleBackToEntry}
                className="mx-auto flex items-center gap-2 text-base font-medium text-[#0d9488] transition underline"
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
