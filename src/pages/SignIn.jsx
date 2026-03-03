import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { useLoginMutation, useGoogleLoginMutation } from '@/store/services/authApi';
import { motion } from 'framer-motion';
import Icon from '../components/Icon/Icon';
import { loginFulfilled, loginRejected } from '@/store/slices/authSlice';
import AuthLayout from '../components/AuthLayout';
import toastService from '../utils/toastService';
import { setPostLoginBooking, clearRedirectIntent } from '@/store/slices/bookingSlice';
import {
  GoogleAuthProvider,
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
} from 'firebase/auth';
import executeRecaptcha from '../utils/recaptcha';
import { auth } from '../firebase';
import { RequiredLabel } from '../utils/helperFunctions';
import { Link } from 'react-router-dom';
import { RiArrowRightDoubleFill } from 'react-icons/ri';
import { addRole } from '@/store/slices/currentUserSlice';

const SignIn = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectFrom =
    location?.state?.from || new URLSearchParams(location.search).get('redirect') || null;
  const [login] = useLoginMutation();
  const [googleLogin] = useGoogleLoginMutation();
  const [isLoading, setIsLoading] = useState(false);
  const [isRecaptchaReady, setIsRecaptchaReady] = useState(false);
  const [recaptchaToken, setRecaptchaToken] = useState('');

  const isAuthenticated = useSelector((store) => store?.auth?.isAuthenticated);
  const role = useSelector((store) => store?.auth?.user?.role);
  const redirectIntent = useSelector((store) => store?.booking?.redirectIntent);

  useEffect(() => {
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
    getRedirectResult(auth)
      .then((result) => {
        if (result) {
          const user = result.user;
          user.getIdToken().then((idToken) => {
            googleLogin({
              idToken: idToken,
              email: user.email,
              name: user.displayName,
              photoURL: user.photoURL,
            })
              .unwrap()
              .then((response) => {
                if (response.success) {
                  toastService.success('Google Sign-In successful!');
                  dispatch(loginFulfilled(response));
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

  useEffect(() => {
    if (isAuthenticated && role) {
      // Prioritize redirection from URL query parameter
      if (redirectFrom) {
        navigate(redirectFrom, { replace: true });
        return;
      }

      const lowerCaseRole = role.toLowerCase().trim();

      const intent = redirectIntent || null;
      if (intent) dispatch(clearRedirectIntent());

      const openBooking = intent?.openBooking === true;
      const workspaceId = intent?.workspaceId;
      const fallback = intent?.fallback || '/booking/dashboard';

      if (lowerCaseRole === 'entity_manager') {
        navigate('/entity-manager');
      } else if (lowerCaseRole === 'referral_partner') {
        navigate('/referral-partner');
      } else if (lowerCaseRole === 'admin') {
        navigate('/admin');
      } else if (lowerCaseRole === 'professional') {
        if (openBooking && workspaceId) {
          dispatch(setPostLoginBooking({ openBooking: true, workspaceId }));
        }
        // Redirect to profile instead of dashboard/fallback
        navigate('/booking/profile', { replace: true });
      } else if (lowerCaseRole === 'employee') {
        navigate('/employee/dashboard');
      } else if (lowerCaseRole === 'organisation') {
        navigate('/org/dashboard');
      }
    }
  }, [isAuthenticated, role, redirectIntent, navigate, dispatch, redirectFrom]);

  const onHandleClick = () => {
    navigate('/forgot-password');
  };

  const onChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleGoogleSignIn = async () => {
    setIsLoading(true);
    try {
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: 'select_account' });

      if (window.innerWidth < 768) {
        await signInWithRedirect(auth, provider);
        return; // Execution stops here, redirect happens
      }

      const result = await signInWithPopup(auth, provider);
      const user = result.user;

      // Get ID Token from Firebase
      const idToken = await user.getIdToken();

      // Send to backend
      const response = await googleLogin({
        idToken: idToken,
        email: user.email,
        name: user.displayName,
        photoURL: user.photoURL,
      }).unwrap();

      if (response.success) {
        toastService.success('Google Sign-In successful!');
        dispatch(loginFulfilled(response));
        // Let useEffect handle navigation based on role
      } else {
        const errorMessage = response.message || 'Google Sign-In failed.';
        dispatch(loginRejected({ message: errorMessage }));
        toastService.error(errorMessage);
      }
    } catch (error) {
      console.error('Error during Google Sign-In:', error);

      let errorMessage = 'Google Sign-In failed.';

      // Handle specific Firebase errors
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
      setRecaptchaToken(currentRecaptchaToken);
    } catch (error) {
      console.error('reCAPTCHA execution error:', error);
      toastService.error(error.message || 'reCAPTCHA verification failed. Please try again.');
      setIsLoading(false);
      return;
    }

    // Double-check token is valid before proceeding
    if (!currentRecaptchaToken) {
      console.error('reCAPTCHA token is null or undefined');
      toastService.error('Security verification failed. Please refresh the page and try again.');
      setIsLoading(false);
      return;
    }

    try {
      const responseAction = await login({ ...formData, recaptchaToken: currentRecaptchaToken });

      if (responseAction.data) {
        const responseData = responseAction.data;

        if (responseData.success === true) {
          if (!responseData.user) {
            throw new Error('User data is missing in the response');
          }

          dispatch(loginFulfilled(responseData));

          const userRole = responseData.user?.role?.toLowerCase()?.trim();
          const isNewUser = responseData.user?.isNewUser === true;

          if (redirectFrom) {
            navigate(redirectFrom);
            return;
          }

          if (!userRole) {
            throw new Error('User role is missing');
          }

          const intent = redirectIntent || null;
          if (intent) dispatch(clearRedirectIntent());

          const openBooking = intent?.openBooking === true;
          const workspaceId = intent?.workspaceId;
          const fallback = intent?.fallback || '/booking/dashboard';

          if (userRole === 'entity_manager') {
            navigate(isNewUser ? '/entity-manager/profile' : '/entity-manager');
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
        toastService.error(errorMessage);
      } else {
        throw new Error('Unexpected response format from server');
      }
    } catch (err) {
      const errorMessage = err.data?.message || 'Login failed. Please check your credentials.';
      dispatch(loginRejected(err.data));
      toastService.error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const handleRoleSelection = (role) => {
    dispatch(addRole(role));
    navigate('/register');
  };

  const AuthCards = ({ isMobile = false }) => (
    <div className={`grid grid-cols-1 gap-4 ${isMobile ? 'mt-8 lg:hidden' : 'mt-6'}`}>
      <div onClick={() => handleRoleSelection('professional')} className="cursor-pointer">
        <div
          className={`${
            isMobile
              ? 'bg-white border border-gray-200'
              : 'bg-white/10 backdrop-blur-sm border border-white/20'
          } rounded-xl shadow-md p-4 flex flex-col justify-between hover:scale-[1.02] transition-all duration-300`}
        >
          <div className="flex items-center justify-between w-full">
            <div className="flex items-center gap-4">
              <div className="h-12 w-12 rounded-md bg-primary grid place-items-center shrink-0">
                <Icon name="WorkingProfessional" className="w-8 h-8 object-contain" />
              </div>

              <p
                className={`font-medium text-lg leading-snug ${isMobile ? 'text-gray-800' : 'text-white'}`}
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

      <div onClick={() => handleRoleSelection('entity_manager')} className="cursor-pointer">
        <div
          className={`${
            isMobile
              ? 'bg-white border border-gray-200'
              : 'bg-white/10 backdrop-blur-sm border border-white/20'
          } rounded-xl shadow-md p-4 flex flex-col justify-between hover:scale-[1.02] transition-all duration-300`}
        >
          <div className="flex items-center justify-between w-full">
            <div className="flex items-center gap-4">
              <div className="h-12 w-12 rounded-md bg-primary grid place-items-center shrink-0">
                <Icon name="EntityOwner" className="w-8 h-8 object-contain" />
              </div>

              <p
                className={`font-medium text-lg leading-snug ${isMobile ? 'text-gray-800' : 'text-white'}`}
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
          <h1 className="text-4xl font-bold white-text mb-2">Welcome Back</h1>
          <p className="white-text mb-8 max-w-sm">
            Login to manage bookings, workspace access, and your account dashboard.
          </p>

          <AuthCards />
        </div>
      }
    >
      <form onSubmit={onSubmit} className="space-y-6 px-2 md:px-0 mt-6 lg:mt-0">
        <motion.div className="animate-fade-in">
          <label htmlFor="email" className=" items-center gap-2 text-sm md:text-m font-bold flex">
            <Icon name="Email" className="h-6 w-6 md:h-12 md:w-12" /> Email <RequiredLabel />
          </label>
          <input
            type="email"
            placeholder="Email"
            name="email"
            value={formData.email}
            onChange={onChange}
            className="mt-1 border border-gray rounded-md w-full p-3 focus:outline-none focus:ring-2 focus:ring-[var(--focus-color)] focus:border-transparent"
            required
          />
        </motion.div>
        <motion.div className="animate-fade-in-delay-1">
          <label htmlFor="password" className="flex items-center gap-2 text-sm md:text-m font-bold">
            <Icon name="Lock" className="h-6 w-6 md:h-12 md:w-12" /> Password <RequiredLabel />
          </label>
          <div className="relative">
            <input
              type={showPassword ? 'text' : 'password'}
              placeholder="Password"
              name="password"
              value={formData.password}
              onChange={onChange}
              className="mt-1 border border-gray rounded-md w-full p-3 focus:outline-none focus:ring-2 focus:ring-[var(--focus-color)] focus:border-transparent pr-10"
              required
            />
            <span
              className="absolute right-3 top-[55%] transform -translate-y-1/2 cursor-pointer text-black-hover-teal"
              onClick={() => setShowPassword((prev) => !prev)}
              tabIndex={0}
              role="button"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? (
                <Icon name="EyeHidden" className="h-7 w-7 md:h-12 md:w-12" />
              ) : (
                <Icon name="EyeVisible" className="h-7 w-7 md:h-12 md:w-12" />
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
          className="button w-full white-text py-2 bg-primary rounded-lg text-lg font-semibold transition-transform duration-300 ease-in-out"
          disabled={isLoading || !isRecaptchaReady}
        >
          {isLoading ? 'Signing In..' : 'Sign In'}
        </button>
      </form>

      <div className="flex flex-col gap-4 mt-8 justify-center items-center w-full px-2 md:px-0">
        <button
          type="button"
          className="flex justify-center gap-3 items-center py-2 px-4 border border-gray rounded-md shadow-sm white-bg text-sm font-medium gray-button"
          onClick={handleGoogleSignIn}
          disabled={isLoading}
        >
          <img
            src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg"
            alt="Google logo"
            className="w-5 h-5 md:w-6 md:h-6"
          />
          <span>Sign in with Google</span>
        </button>

        <div className="mt-4 text-center">
          <p className="text-sm text-gray-600">
            Don't have an account?{' '}
            <button
              onClick={() => {
                dispatch(addRole('professional'));
                navigate('/register');
              }}
              className="text-teal-primary font-semibold hover:underline"
            >
              Sign Up
            </button>
          </p>
        </div>
      </div>
      <AuthCards isMobile={true} />
    </AuthLayout>
  );
};

export default SignIn;
