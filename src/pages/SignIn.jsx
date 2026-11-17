import React, { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  useGoogleLoginMutation,
  useLoginMutation,
  useSendEmailOtpMutation,
  useVerifyEmailOtpLoginMutation,
} from '@/store/services/authApi';
import { motion } from 'framer-motion';
import Icon from '../components/Icon/Icon';
import { loginFulfilled, loginRejected } from '@/store/slices/authSlice';
import { closeGatingModal } from '@/store/slices/uiSlice';
import AuthLayout from '../components/AuthLayout';
import toastService from '../utils/toastService';
import { clearRedirectIntent, setPostLoginBooking } from '@/store/slices/bookingSlice';
import {
  GoogleAuthProvider,
  getRedirectResult,
  signInWithPopup,
} from 'firebase/auth';
import executeRecaptcha, { loadRecaptcha } from '../utils/recaptcha';
import { auth } from '../firebase';
import { getFCMToken, registerFcmDevice } from '../utils/fcmBridge';
import { RequiredLabel } from '../utils/helperFunctions';
import { addRole } from '@/store/slices/currentUserSlice';
import { RiArrowRightDoubleFill } from 'react-icons/ri';
import Button from '../components/common/Button';

const OTP_LENGTH = 6;
const OTP_DURATION_SECONDS = 120;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const SignIn = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const otpInputRefs = useRef([]);

  const searchParams = new URLSearchParams(location.search);
  const redirectFrom =
    location?.state?.from || searchParams.get('redirect') || null;

  const isQrScan =
    searchParams.get('qr') === 'true' ||
    searchParams.get('isQr') === 'true' ||
    searchParams.get('from') === 'qr' ||
    Boolean(redirectFrom && redirectFrom.includes('/send-money/'));

  const requestedMode = searchParams.get('mode') || searchParams.get('authMode');
  const defaultAuthMode = isQrScan || requestedMode === 'otp' ? 'email-otp' : 'password';

  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [authMode, setAuthMode] = useState(defaultAuthMode);
  const [otpStep, setOtpStep] = useState('entry');
  const [otpDigits, setOtpDigits] = useState(() => Array(OTP_LENGTH).fill(''));
  const [otpContact, setOtpContact] = useState({
    email: '',
  });
  const [otpError, setOtpError] = useState('');
  const [contactError, setContactError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSendingOtp, setIsSendingOtp] = useState(false);
  const [isResendingOtp, setIsResendingOtp] = useState(false);
  const [isVerifyingOtp, setIsVerifyingOtp] = useState(false);
  const [isRecaptchaReady, setIsRecaptchaReady] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(OTP_DURATION_SECONDS);

  useEffect(() => {
    if (isQrScan || requestedMode === 'otp') {
      setAuthMode('email-otp');
    }
  }, [isQrScan, requestedMode]);

  const [login] = useLoginMutation();
  const [googleLogin] = useGoogleLoginMutation();
  const [sendEmailOtp] = useSendEmailOtpMutation();
  const [verifyEmailOtpLogin] = useVerifyEmailOtpLoginMutation();

  const isAuthenticated = useSelector((store) => store?.auth?.isAuthenticated);
  const role = useSelector((store) => store?.auth?.user?.role);
  const profileComplete = useSelector((store) => store?.auth?.user?.profileComplete);
  const redirectIntent = useSelector((store) => store?.booking?.redirectIntent);

  const otpValue = otpDigits.join('');
  const isOtpMode = authMode === 'email-otp';

  useEffect(() => {
    loadRecaptcha();
    if (window.grecaptcha && window.grecaptcha.enterprise) {
      setIsRecaptchaReady(true);
    } else {
      const interval = setInterval(() => {
        if (window.grecaptcha && window.grecaptcha.enterprise) {
          setIsRecaptchaReady(true);
          clearInterval(interval);
        }
      }, 500);
      return () => clearInterval(interval);
    }
  }, []);

  useEffect(() => {
    if (otpStep !== 'verify') return undefined;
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
  }, [otpStep, secondsLeft]);

  useEffect(() => {
    if (otpStep === 'verify') {
      otpInputRefs.current[0]?.focus();
    }
  }, [otpStep]);

  useEffect(() => {
    getRedirectResult(auth)
      .then((result) => {
        if (result) {
          const user = result.user;
          user.getIdToken().then((idToken) => {
            googleLogin({
              idToken,
              email: user.email,
              name: user.displayName,
              photoURL: user.photoURL,
            })
              .unwrap()
              .then((response) => {
                if (response.success) {
                  toastService.success('Google Sign-In successful!');
                  dispatch(loginFulfilled(response));
                  dispatch(closeGatingModal());
                } else {
                  const errorMessage = response.message || 'Google Sign-In failed.';
                  dispatch(loginRejected({ message: errorMessage }));
                  toastService.error(errorMessage);
                }
              })
              .catch((error) => {
                console.error('Backend Google Login Error', error);
                dispatch(loginRejected({ message: 'Google Sign-In failed.' }));
                toastService.error('Google Sign-In failed.');
              });
          });
        }
      })
      .catch((error) => {
        console.error('Redirect Login Error', error);
        toastService.error('Google Sign-In failed.');
      });
  }, [dispatch, googleLogin]);

  const [wasAlreadyAuthenticated] = useState(isAuthenticated);

  useEffect(() => {
    if (isAuthenticated && role) {
      if (wasAlreadyAuthenticated) {
        toastService.info('You are already logged in.');
      }
      const lowerCaseRole = role.toLowerCase().trim();

      // 1. If arriving from QR code or redirect target is payment (/send-money/), redirect there immediately!
      if (isQrScan || (redirectFrom && redirectFrom.includes('/send-money/'))) {
        navigate(redirectFrom || '/send-money', { replace: true });
        return;
      }

      // 2. If arriving with an events redirect, go directly to event page!
      if (redirectFrom && redirectFrom.startsWith('/events')) {
        navigate(redirectFrom, { replace: true, state: location.state });
        return;
      }

      // 3. For any other specified redirect, honor it before forcing profile completion
      if (redirectFrom) {
        navigate(redirectFrom, { replace: true, state: location.state });
        return;
      }

      const intent = redirectIntent || null;
      if (intent) dispatch(clearRedirectIntent());

      const openBooking = intent?.openBooking === true;
      const workspaceId = intent?.workspaceId;

      if (lowerCaseRole === 'professional' && profileComplete === false) {
        navigate('/booking/profile', {
          replace: true,
          state: location.state,
        });
        return;
      }

      if (lowerCaseRole === 'entity_manager') {
        navigate('/entity-manager', { replace: true });
      } else if (lowerCaseRole === 'referral_partner') {
        navigate('/referral-partner', { replace: true });
      } else if (lowerCaseRole === 'admin') {
        navigate('/admin', { replace: true });
      } else if (lowerCaseRole === 'professional') {
        if (openBooking && workspaceId) {
          dispatch(setPostLoginBooking({ openBooking: true, workspaceId }));
        }
        navigate('/booking/profile', { replace: true });
      } else if (lowerCaseRole === 'employee') {
        navigate('/employee/dashboard', { replace: true });
      } else if (lowerCaseRole === 'organisation') {
        navigate('/org/dashboard', { replace: true });
      }
    }
  }, [
    isAuthenticated,
    role,
    profileComplete,
    redirectIntent,
    navigate,
    dispatch,
    redirectFrom,
    location.state,
    wasAlreadyAuthenticated,
    isQrScan,
  ]);

  const onHandleClick = () => {
    navigate('/forgot-password');
  };

  const onChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const resetOtpState = (nextMode = authMode) => {
    setAuthMode(nextMode);
    setOtpStep('entry');
    setOtpDigits(Array(OTP_LENGTH).fill(''));
    setOtpError('');
    setContactError('');
    setSecondsLeft(OTP_DURATION_SECONDS);
    setIsSendingOtp(false);
    setIsResendingOtp(false);
    setIsVerifyingOtp(false);
  };

  const handleAuthModeChange = (mode) => {
    resetOtpState(mode);
  };

  const handleOtpContactChange = (field, value) => {
    setOtpContact((prev) => ({ ...prev, [field]: value }));
    setContactError('');
  };

  const handleSendEmailOtpRequest = async () => {
    const trimmedEmail = otpContact.email.trim();

    if (!EMAIL_REGEX.test(trimmedEmail)) {
      const errorMessage = 'Please enter a valid email address.';
      setContactError(errorMessage);
      toastService.error(errorMessage);
      return;
    }

    setIsSendingOtp(true);

    let currentRecaptchaToken;
    try {
      currentRecaptchaToken = await executeRecaptcha('send_otp');
    } catch (error) {
      console.error('reCAPTCHA execution error:', error);
      toastService.error(error.message || 'Security verification failed. Please try again.');
      setIsSendingOtp(false);
      return;
    }

    if (!currentRecaptchaToken) {
      toastService.error('Security verification failed. Please refresh the page and try again.');
      setIsSendingOtp(false);
      return;
    }

    try {
      await sendEmailOtp({
        email: trimmedEmail,
        source: 'signin',
        action: 'sign in',
        recaptchaToken: currentRecaptchaToken,
      }).unwrap();

      setOtpContact((prev) => ({ ...prev, email: trimmedEmail }));
      setOtpDigits(Array(OTP_LENGTH).fill(''));
      setOtpError('');
      setSecondsLeft(OTP_DURATION_SECONDS);
      setOtpStep('verify');
      toastService.success('OTP sent to your email');
    } catch (err) {
      const errorMessage = err?.data?.message || 'Failed to send OTP to your email.';
      setContactError(errorMessage);
      toastService.error(errorMessage);
    } finally {
      setIsSendingOtp(false);
    }
  };

  const handleSendOtp = async () => {
    await handleSendEmailOtpRequest();
  };

  const handleVerifyEmailOtp = async () => {
    if (secondsLeft <= 0) {
      const errorMessage = 'OTP has expired. Please resend OTP.';
      setOtpError(errorMessage);
      toastService.error(errorMessage);
      return;
    }

    if (otpValue.length !== OTP_LENGTH) {
      const errorMessage = 'Please enter the complete OTP.';
      setOtpError(errorMessage);
      toastService.error(errorMessage);
      return;
    }

    setIsVerifyingOtp(true);
    try {
      const response = await verifyEmailOtpLogin({
        email: otpContact.email.trim(),
        otp: otpValue,
        source: 'signin',
        action: 'sign in',
      }).unwrap();

      dispatch(loginFulfilled(response));
      dispatch(closeGatingModal());
      toastService.success(response?.message || 'Email verified successfully with OTP.');
      resetOtpState('email-otp');
    } catch (err) {
      const errorMessage = err?.data?.message || 'Failed to verify OTP.';
      setOtpError(errorMessage);
      toastService.error(errorMessage);
    } finally {
      setIsVerifyingOtp(false);
    }
  };

  const handleVerifyOtp = async () => {
    await handleVerifyEmailOtp();
  };

  const handleResendOtp = async () => {
    setOtpError('');
    setIsResendingOtp(true);

    let currentRecaptchaToken;
    try {
      currentRecaptchaToken = await executeRecaptcha('resend_otp');
    } catch (error) {
      console.error('reCAPTCHA execution error:', error);
      toastService.error(error.message || 'Security verification failed. Please try again.');
      setIsResendingOtp(false);
      return;
    }

    if (!currentRecaptchaToken) {
      toastService.error('Security verification failed. Please refresh the page and try again.');
      setIsResendingOtp(false);
      return;
    }

    try {
      await sendEmailOtp({
        email: otpContact.email.trim(),
        source: 'signin',
        action: 'sign in',
        recaptchaToken: currentRecaptchaToken,
      }).unwrap();

      setOtpDigits(Array(OTP_LENGTH).fill(''));
      setOtpError('');
      setSecondsLeft(OTP_DURATION_SECONDS);
      setOtpStep('verify');
      toastService.success('OTP resent to your email');
    } catch (err) {
      const errorMessage = err?.data?.message || 'Failed to resend OTP to your email.';
      setOtpError(errorMessage);
      toastService.error(errorMessage);
    } finally {
      setIsResendingOtp(false);
    }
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

  const handleGoogleSignIn = async () => {
    setIsLoading(true);
    try {
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: 'select_account' });

      const result = await signInWithPopup(auth, provider);
      const user = result.user;
      const idToken = await user.getIdToken();
      const fcmToken = await getFCMToken();

      const response = await googleLogin({
        idToken,
        email: user.email,
        name: user.displayName,
        photoURL: user.photoURL,
        fcmToken,
      }).unwrap();

      if (response.success) {
        toastService.success('Google Sign-In successful!');
        dispatch(loginFulfilled(response));
        dispatch(closeGatingModal());

        // Register FCM device token via dedicated endpoint (fire-and-forget)
        if (response.accessToken) {
          registerFcmDevice(response.accessToken);
        }
      } else {
        const errorMessage = response.message || 'Google Sign-In failed.';
        dispatch(loginRejected({ message: errorMessage }));
        toastService.error(errorMessage);
      }
    } catch (error) {
      console.error('Error during Google Sign-In:', error);

      let errorMessage = 'Google Sign-In failed.';

      if (error.code === 'auth/popup-closed-by-user') {
        errorMessage = 'Sign-in cancelled.';
      } else if (error.code === 'auth/popup-blocked') {
        errorMessage = 'Popup blocked. Please allow popups for this site.';
      } else if (error.code === 'auth/unauthorized-domain') {
        errorMessage = 'This domain is not authorized. Please contact support.';
      } else if (error.data?.message) {
        errorMessage = error.data.message;
      } else if (error.message) {
        errorMessage = error.message;
      }

      dispatch(loginRejected({ message: errorMessage }));
      toastService.error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    let currentRecaptchaToken;
    try {
      currentRecaptchaToken = await executeRecaptcha('login');
    } catch (error) {
      console.error('reCAPTCHA execution error:', error);
      toastService.error(error.message || 'reCAPTCHA verification failed. Please try again.');
      setIsLoading(false);
      return;
    }

    if (!currentRecaptchaToken) {
      console.error('reCAPTCHA token is null or undefined');
      toastService.error('Security verification failed. Please refresh the page and try again.');
      setIsLoading(false);
      return;
    }

    try {
      const fcmToken = await getFCMToken();
      const responseAction = await login({ 
        ...formData, 
        recaptchaToken: currentRecaptchaToken,
        fcmToken,
      });

      if (responseAction.data) {
        const responseData = responseAction.data;

        if (responseData.success === true) {
          if (!responseData.user) {
            throw new Error('User data is missing in the response');
          }

          dispatch(loginFulfilled(responseData));
          dispatch(closeGatingModal());

          // Register FCM device token via dedicated endpoint (fire-and-forget)
          if (responseData.accessToken) {
            registerFcmDevice(responseData.accessToken);
          }

          const userRole = responseData.user?.role?.toLowerCase()?.trim();
          const isNewUser = responseData.user?.isNewUser === true;
          const isProfileComplete = responseData.user?.profileComplete !== false;

          if (isProfileComplete === false) {
            navigate('/booking/profile', {
              state: redirectFrom ? { from: redirectFrom } : location.state,
            });
            return;
          }

          if (!userRole) {
            throw new Error('User role is missing');
          }

          const intent = redirectIntent || null;
          if (intent) dispatch(clearRedirectIntent());

          const openBooking = intent?.openBooking === true;
          const workspaceId = intent?.workspaceId;

          // Prioritize redirection from URL query parameter
          if (redirectFrom) {
            navigate(redirectFrom);
            return;
          }

          if (userRole === 'entity_manager') {
            const onboardingPaymentDone =
              responseData?.entity?.onboardingPayment?.status === 'completed' ||
              responseData?.entity?.onboardingPayment?.status === 'waived';

            if (isNewUser || !onboardingPaymentDone) {
              navigate('/entity-manager/profile', { state: { fromLogin: true } });
            } else {
              navigate('/entity-manager');
            }
          } else if (userRole === 'referral_partner') {
            navigate('/referral-partner');
          } else if (userRole === 'admin') {
            navigate('/admin');
          } else if (userRole === 'professional') {
            if (openBooking && workspaceId) {
              dispatch(setPostLoginBooking({ openBooking: true, workspaceId }));
            }
            navigate('/booking/profile', { replace: true });
          } else if (userRole === 'organisation') {
            navigate('/org/dashboard');
          } else if (userRole === 'employee') {
            navigate('/employee/dashboard');
          } else {
            toastService.error('Login successful, but role is invalid or not recognized.');
          }
        } else {
          const errorMessage =
            responseData.message || 'Login failed. Please check your credentials.';
          dispatch(loginRejected({ data: responseData }));
          toastService.error(errorMessage);
        }
      } else if (responseAction.error) {
        const errorData = responseAction.error.data || {};
        const errorMessage = errorData.message || 'Login failed. Please try again.';
        dispatch(loginRejected(responseAction.error));
        
        if (errorMessage === 'User not found' || errorMessage === 'User not found.') {
          toastService.info('Account not found. Redirecting to registration...');
          navigate('/register', { 
            state: { 
              email: formData.email, 
              password: formData.password,
              role: 'professional' 
            } 
          });
        } else {
          toastService.error(errorMessage);
        }
      } else {
        throw new Error('Unexpected response format from server');
      }
    } catch (err) {
      const errorMessage = err.data?.message || 'Login failed. Please check your credentials.';
      dispatch(loginRejected(err.data));
      
      if (errorMessage === 'User not found' || errorMessage === 'User not found.') {
        toastService.info('Account not found. Redirecting to registration...');
        navigate('/register', { 
          state: { 
            email: formData.email, 
            password: formData.password,
            role: 'professional' 
          } 
        });
      } else {
        toastService.error(errorMessage);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const renderPasswordForm = () => (
    <form onSubmit={onSubmit} className="space-y-6">
      <motion.div className="animate-fade-in">
        <label
          htmlFor="email"
          className="items-center gap-2 text-xs sm:text-sm md:text-base font-bold flex"
        >
          <Icon name="Email" className="h-5 w-5 sm:h-6 sm:w-6 md:h-8 md:w-8" /> Email{' '}
          <RequiredLabel />
        </label>
        <input
          id="email"
          type="email"
          placeholder="Email"
          name="email"
          autoComplete="email"
          value={formData.email}
          onChange={onChange}
          className="mt-1 border border-gray-100 rounded-md w-full px-3 sm:px-4 py-2 sm:py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--focus-color)] focus:border-transparent"
          required
        />
      </motion.div>
      <motion.div className="animate-fade-in-delay-1">
        <label
          htmlFor="password"
          className="flex items-center gap-2 text-xs sm:text-sm md:text-base font-bold"
        >
          <Icon name="Lock" className="h-5 w-5 sm:h-6 sm:w-6 md:h-8 md:w-8" /> Password{' '}
          <RequiredLabel />
        </label>
        <div className="relative">
          <input
            id="password"
            type={showPassword ? 'text' : 'password'}
            placeholder="Password"
            name="password"
            autoComplete="current-password"
            value={formData.password}
            onChange={onChange}
            className="mt-1 border border-gray-100 rounded-md w-full px-3 sm:px-4 py-2 sm:py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--focus-color)] focus:border-transparent pr-10"
            required
          />
          <span
            className="absolute right-3 top-[55%] transform -translate-y-1/2 cursor-pointer text-black transition-colors duration-200 hover:text-[#0d9488]"
            onClick={() => setShowPassword((prev) => !prev)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                setShowPassword((prev) => !prev);
              }
            }}
            tabIndex={0}
            role="button"
            aria-label={showPassword ? 'Hide password' : 'Show password'}
          >
            {showPassword ? (
              <Icon name="EyeHidden" className="h-6 w-6 sm:h-6 sm:w-6 md:h-7 md:w-7" />
            ) : (
              <Icon name="EyeVisible" className="h-6 w-6 sm:h-6 sm:w-6 md:h-7 md:w-7" />
            )}
          </span>
        </div>
      </motion.div>
      <div className="flex justify-end">
        <button
          type="button"
          className=" font-semibold text-end hover:underline"
          onClick={onHandleClick}
        >
          Forgot Password?
        </button>
      </div>
      <button
        type="submit"
        className="button w-full text-white py-2 sm:py-3 bg-[#0d9488] rounded-lg text-sm sm:text-base font-semibold transition-transform duration-300 ease-in-out"
        disabled={isLoading || !isRecaptchaReady}
      >
        {isLoading ? 'Signing In..' : 'Sign In'}
      </button>

      {renderGoogleSignInButton()}
    </form>
  );

  const renderGoogleSignInButton = () => (
    <div className="flex flex-col gap-2 justify-center items-center w-full mt-3">
      <div className="relative flex py-1 items-center w-full">
        <div className="flex-grow border-t border-gray-200"></div>
        <span className="flex-shrink mx-3 text-xs text-gray-400 uppercase font-medium">Or</span>
        <div className="flex-grow border-t border-gray-200"></div>
      </div>
      <button
        type="button"
        className="flex justify-center gap-2 sm:gap-3 items-center py-2 sm:py-2.5 px-3 sm:px-4 border border-gray-200 rounded-lg shadow-sm bg-white text-xs sm:text-sm font-semibold text-gray-700 hover:bg-gray-50 whitespace-nowrap w-full cursor-pointer transition-colors"
        onClick={handleGoogleSignIn}
        disabled={isLoading}
      >
        <img
          src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg"
          alt="Google logo"
          className="w-4 h-4 sm:w-5 sm:h-5 md:w-6 md:h-6"
        />
        <span className="hidden sm:inline">Sign in with Google</span>
        <span className="inline sm:hidden">Google Sign In</span>
      </button>
    </div>
  );

  const renderOtpForm = () => (
    <div className="space-y-6">
      {otpStep === 'entry' ? (
        <>
          <motion.div className="animate-fade-in space-y-2">
            <label
              htmlFor="otp-email"
              className="items-center gap-2 text-sm md:text-m font-bold flex"
            >
              <Icon name="Email" className="h-6 w-6 md:h-12 md:w-12" />
              Email Address <RequiredLabel />
            </label>
            <input
              id="otp-email"
              type="email"
              placeholder="Enter your email"
              value={otpContact.email}
              onChange={(e) => handleOtpContactChange('email', e.target.value)}
              className="mt-1 border border-gray-100 rounded-md w-full p-3 focus:outline-none focus:ring-2 focus:ring-[var(--focus-color)] focus:border-transparent"
            />
          </motion.div>

          {contactError ? <p className="text-sm text-red-500">{contactError}</p> : null}

          <p className="text-sm text-gray-600">
            We will send a one-time password to your email and sign you in after verification.
          </p>

          <button
            type="button"
            onClick={handleSendOtp}
            className="button w-full text-white py-2 bg-[#0d9488] rounded-lg text-lg font-semibold transition-transform duration-300 ease-in-out"
            disabled={isSendingOtp || isResendingOtp || isVerifyingOtp}
          >
            {isSendingOtp ? 'Sending OTP..' : 'Send OTP'}
          </button>

          {renderGoogleSignInButton()}
        </>
      ) : (
        <>
          <div className="rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
            OTP sent successfully to your email.
          </div>

          <div className={`rounded-lg border px-3 sm:px-4 py-2 sm:py-3 text-center ${secondsLeft === 0 ? 'border-red-200 bg-red-50' : 'border-gray-200'}`}>
            <p className={`text-xs sm:text-sm ${secondsLeft === 0 ? 'text-red-600 font-semibold' : 'text-gray-500'}`}>
              {secondsLeft === 0 ? 'OTP has expired' : 'OTP valid for'}
            </p>
            {secondsLeft > 0 && (
              <p className="text-lg sm:text-xl font-bold text-gray-900">
                {String(Math.floor(secondsLeft / 60)).padStart(2, '0')}:{String(secondsLeft % 60).padStart(2, '0')}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <label
              htmlFor="otp-digit-0"
              className="items-center gap-2 text-xs sm:text-sm md:text-base font-bold flex"
            >
              <Icon name="Lock" className="h-5 w-5 sm:h-6 sm:w-6 md:h-8 md:w-8" />
              Enter OTP <RequiredLabel />
            </label>
            <div className="flex justify-center gap-1.5 sm:gap-2" onPaste={handleOtpPaste}>
              {otpDigits.map((digit, index) => (
                <input
                  key={index}
                  id={index === 0 ? 'otp-digit-0' : undefined}
                  ref={(element) => {
                    otpInputRefs.current[index] = element;
                  }}
                  type="text"
                  inputMode="numeric"
                  maxLength={1}
                  value={digit}
                  onChange={(e) => handleOtpChange(index, e.target.value)}
                  onKeyDown={(e) => handleOtpKeyDown(index, e)}
                  className="h-10 w-10 sm:h-12 sm:w-12 rounded-lg border border-gray-300 text-center text-lg font-semibold focus:outline-none focus:ring-2 focus:ring-[var(--focus-color)] focus:border-transparent"
                  aria-label={`OTP digit ${index + 1}`}
                />
              ))}
            </div>
          </div>

          {otpError ? <p className="text-sm text-red-500">{otpError}</p> : null}

          <button
            type="button"
            onClick={handleVerifyOtp}
            className={`button w-full text-white py-2 rounded-lg text-lg font-semibold transition-transform duration-300 ease-in-out ${secondsLeft === 0 ? 'bg-gray-400 cursor-not-allowed' : 'bg-[#0d9488]'}`}
            disabled={isVerifyingOtp || isSendingOtp || isResendingOtp || secondsLeft === 0}
          >
            {isVerifyingOtp ? 'Verifying..' : 'Verify OTP'}
          </button>

          <div className="flex items-center justify-between gap-3 sm:gap-4 text-xs sm:text-sm">
            <Button
              type="button"
              onClick={() => resetOtpState(authMode)}
              className="font-semibold text-white hover:underline"
            >
              <div className="flex items-center gap-2 bg-[#0d9488] px-3 sm:px-4 py-1.5 rounded-lg text-xs sm:text-sm">
                <Icon name="ArrrowLeftWhite" className="w-4 h-4" />
                Back
              </div>
            </Button>

            {secondsLeft > 0 ? (
              <span className="text-gray-500 text-xs sm:text-sm">Resend OTP in {secondsLeft}s</span>
            ) : (
              <Button
                type="button"
                onClick={handleResendOtp}
                disabled={isResendingOtp || isSendingOtp || isVerifyingOtp}
                className="font-semibold text-[#0d9488] hover:underline"
              >
                {isResendingOtp ? 'Resending OTP..' : 'Resend OTP'}
              </Button>
            )}
          </div>
        </>
      )}
    </div>
  );

  const handleRoleSelection = (role) => {
    dispatch(addRole(role));
    navigate('/register');
  };

  const AuthCards = ({ isMobile = false }) => (
    <div
      className={`grid grid-cols-1 gap-3 sm:gap-4 ${isMobile ? 'mt-6 sm:mt-8 lg:hidden' : 'mt-4 sm:mt-6'}`}
    >
      <div
        onClick={() => handleRoleSelection('professional')}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            handleRoleSelection('professional');
          }
        }}
        className="cursor-pointer"
        role="button"
        tabIndex={0}
        aria-label="Register as Working Professional"
      >
        <div
          className={`${
            isMobile
              ? 'bg-white border border-gray-200'
              : 'bg-white/10 backdrop-blur-sm border border-white/20'
          } rounded-xl shadow-md p-4 flex flex-col justify-between hover:scale-[1.02] transition-all duration-300`}
        >
          <div className="flex items-center justify-between w-full">
            <div className="flex items-center gap-4">
              <div className="h-12 w-12 rounded-md bg-[#0d9488] grid place-items-center shrink-0">
                <Icon name="WorkingProfessional" className="w-8 h-8 object-contain" />
              </div>

              <p
                className={`font-medium text-base md:text-lg leading-snug ${isMobile ? 'text-gray-800' : 'text-white'}`}
              >
                Register as a
                <br />
                Working Professional?
              </p>
            </div>

            <RiArrowRightDoubleFill className="w-12 h-12 fill-white lg:relative lg:top-3.5 lg:right-5  xl:relative xl:top-3.5 xl:right-12" />
          </div>

          <p className={`text-sm mt-3 ${isMobile ? 'text-gray-600' : 'text-white/80'}`}>
            Freelancer, Remote Workers, Entrepreneur
          </p>
        </div>
      </div>

      <div
        onClick={() => handleRoleSelection('entity_manager')}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            handleRoleSelection('entity_manager');
          }
        }}
        className="cursor-pointer"
        role="button"
        tabIndex={0}
        aria-label="Register as Entity Manager"
      >
        <div
          className={`${
            isMobile
              ? 'bg-white border border-gray-200'
              : 'bg-white/10 backdrop-blur-sm border border-white/20'
          } rounded-xl shadow-md p-4 flex flex-col justify-between hover:scale-[1.02] transition-all duration-300`}
        >
          <div className="flex items-center justify-between w-full">
            <div className="flex items-center gap-4">
              <div className="h-12 w-12 rounded-md bg-[#0d9488] grid place-items-center shrink-0">
                <Icon name="EntityOwner" className="w-8 h-8 object-contain" />
              </div>

              <p
                className={`font-medium md:text-lg text-base leading-snug ${isMobile ? 'text-gray-800' : 'text-white'}`}
              >
                Register as an
                <br />
                Entity?
              </p>
            </div>

            <RiArrowRightDoubleFill className="w-12 h-12 fill-white lg:relative lg:top-3.5 lg:right-5  xl:relative xl:top-3.5 xl:right-12" />
          </div>

          <p className={`text-sm mt-3 ${isMobile ? 'text-gray-600' : 'text-white/80'}`}>
            Cafes, Clubs, Hotels, Bars
          </p>
        </div>
      </div>
    </div>
  );

  return (
    <AuthLayout
      title="Sign In"
      subtitle="Enter your credentials to access your account"
      leftPanelContent={
        <div className="flex flex-col h-full justify-center">
          <h1 className="text-4xl font-bold text-white mb-2">Welcome Back</h1>
          <p className="text-white mb-8 max-w-sm">
            Login to manage bookings, workspace access, and your account dashboard.
          </p>
        </div>
      }
    >
      <div className="space-y-6 px-2 md:px-0 mt-4 sm:mt-6 lg:mt-0">
        <div className="grid grid-cols-1 gap-2 sm:gap-3 sm:grid-cols-2">
          {[
            { id: 'password', label: 'Password' },
            { id: 'email-otp', label: 'Email OTP' },
          ].map((mode) => (
            <button
              key={mode.id}
              type="button"
              onClick={() => handleAuthModeChange(mode.id)}
              className={`rounded-lg border px-3 sm:px-4 py-2 sm:py-3 text-xs sm:text-sm font-semibold transition-all ${
                authMode === mode.id
                  ? 'border-primary bg-[#0d9488] text-white'
                  : 'border-gray-300 bg-white text-gray-700 hover:border-primary hover:text-[#0d9488]'
              }`}
            >
              {mode.label}
            </button>
          ))}

          {/* <button
            type="button"
            onClick={() => handleAuthModeChange('mobile-otp')}
            className={`rounded-lg border px-4 py-3 text-sm font-semibold transition-all ${
              authMode === 'mobile-otp'
                ? 'border-primary bg-[#0d9488] text-white'
                : 'border-gray-300 bg-white text-gray-700 hover:border-primary hover:text-[#0d9488]'
            }`}
          >
            Mobile OTP
          </button> */}
        </div>

        {authMode === 'password' ? renderPasswordForm() : renderOtpForm()}
      </div>

      <div id="signin-phone-recaptcha" className="hidden" />

      <AuthCards isMobile={true} />

      <div className="flex flex-col gap-3 sm:gap-4 mt-6 sm:mt-8 justify-center items-center w-full px-2 md:px-0">
        <div className="mt-2 text-center">
          <p className="text-xs sm:text-sm text-gray-600">
            Don&apos;t have an account?{' '}
            <button
              onClick={() => {
                dispatch(addRole('professional'));
                navigate(
                  '/register' +
                    (redirectFrom
                      ? `?redirect=${encodeURIComponent(redirectFrom)}${isQrScan ? '&qr=true' : ''}`
                      : ''),
                );
              }}
              className="text-[#0d9488] font-semibold hover:underline"
            >
              Sign Up
            </button>
          </p>
        </div>
      </div>
    </AuthLayout>
  );
};

export default SignIn;
