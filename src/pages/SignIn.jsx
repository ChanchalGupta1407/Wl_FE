import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { useLoginMutation } from '@/store/services/authApi';
import { motion } from 'framer-motion';
import Icon from '../components/Icon/Icon';
import { loginFulfilled, loginRejected } from '@/store/slices/authSlice';
import AuthLayout from '../components/AuthLayout';
import toastService from '../utils/toastService';
import { setPostLoginBooking, clearRedirectIntent } from '@/store/slices/bookingSlice';
import { GoogleAuthProvider, signInWithPopup } from 'firebase/auth';
import executeRecaptcha from '../utils/recaptcha';
import { auth } from '../firebase';
import { RequiredLabel } from '../utils/helperFunctions';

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
        navigate(fallback, { replace: true });
      } else if (lowerCaseRole === 'employee') {
        navigate('/employee/dashboard');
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
      const result = await signInWithPopup(auth, provider);
      const user = result.user;

      toastService.success('Google Sign-In successful!');

      dispatch(loginFulfilled({ user: { email: user.email, role: 'professional' } })); // Mocking role for navigation
      // honor redirect if present (from Navbar)
      if (redirectFrom) {
        navigate(redirectFrom);
      } else {
        navigate('/booking/dashboard');
      }
    } catch (error) {
      console.error('Error during Google Sign-In:', error);
      toastService.error(error.message || 'Google Sign-In failed.');
    } finally {
      setIsLoading(false);
    }
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true); // Start loading here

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

    try {
      const responseAction = await login({ ...formData, recaptchaToken: currentRecaptchaToken });
      // Handle successful response
      if (responseAction.data) {
        const responseData = responseAction.data;

        if (responseData.success === true) {
          if (!responseData.user) {
            throw new Error('User data is missing in the response');
          }

          dispatch(loginFulfilled(responseData));

          const userRole = responseData.user?.role?.toLowerCase()?.trim();
          const isNewUser = responseData.user?.isNewUser === true;

          // If user was sent here from a subscription page, return them there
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
          // Handle navigation based on user role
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
            navigate(fallback, { replace: true });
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

  return (
    <AuthLayout title="Sign In" subtitle="Enter your credentials to access your account">
      <form onSubmit={onSubmit} className="space-y-6 ">
        <motion.div className="animate-fade-in">
          <label htmlFor="email" className=" items-center gap-1 text-m font-bold flex">
            <Icon name="Email" className="w-12 h-12" /> Email <RequiredLabel />
          </label>
          <input
            type="email"
            placeholder="Email"
            name="email"
            value={formData.email}
            onChange={onChange}
            className="mt-1 border border-gray-300 rounded-md w-full p-3 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent"
            required
          />
        </motion.div>
        <motion.div className="animate-fade-in-delay-1">
          <label htmlFor="password" className="flex items-center gap-1 text-m font-bold">
            <Icon name="Lock" className="w-12 h-12" /> Password <RequiredLabel />
          </label>
          <div className="relative">
            <input
              type={showPassword ? 'text' : 'password'}
              placeholder="Password"
              name="password"
              value={formData.password}
              onChange={onChange}
              className="mt-1 border border-gray-300 rounded-md w-full p-3 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent pr-10"
              required
            />
            <span
              className="absolute right-3 top-[55%] transform -translate-y-1/2 cursor-pointer text-gray-400 hover:text-teal-600"
              onClick={() => setShowPassword((prev) => !prev)}
              tabIndex={0}
              role="button"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? (
                <Icon name="EyeHidden" className="w-12 h-12" />
              ) : (
                <Icon name="EyeVisible" className="w-12 h-12" />
              )}
            </span>
          </div>
        </motion.div>
        <div className="flex justify-end">
          <button
            type="button"
            className="text-color font-semibold text-end hover:underline"
            onClick={onHandleClick}
          >
            Forgot Password?
          </button>
        </div>
        <button
          type="submit"
          className="button w-full text-white py-2 bg-primary hover:bg-teal-600 rounded-lg text-lg font-semibold transition-transform duration-300 ease-in-out"
          disabled={isLoading || !isRecaptchaReady}
        >
          {isLoading ? 'Signing In..' : 'Sign In'}
        </button>
      </form>
      {/* <p className="mt-6 text-center text-m font-semibold">
        Don&apos;t have an account?{' '}
        <span
          className="text-primary hover:underline cursor-pointer "
          onClick={() => navigate('/register')}
        >
          Sign Up
        </span>
      </p> */}
      {/* <div className="flex items-center my-8">
        <div className="flex-grow border-t border-gray-200"></div>
        <span className="px-4 text-sm text-gray-500">Or continue with</span>
        <div className="flex-grow border-t border-gray-200"></div>
      </div> */}

      {/* <div className="flex flex-col gap-4 justify-center items-center w-full">
         <button
          type="button"
          className="flex justify-center gap-2 items-center py-2 px-4 border border-gray-300 rounded-md shadow-sm bg-white text-sm font-medium text-gray-700 hover:bg-gray-50"
          onClick={() => navigate('/otp-login')}
        >
          <TbDeviceMobileMessage className="w-6 h-6" /> <span>MOBILE OTP LOGIN</span>
        </button> 
        <button
          type="button"
          className="flex justify-center gap-2 items-center py-2 px-4 border border-gray-300 rounded-md shadow-sm bg-white text-sm font-medium text-gray-700 hover:bg-gray-50"
          onClick={handleGoogleSignIn}
          disabled={isLoading}
        >
          <img
            src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg"
            alt="Google logo"
            className="w-6 h-6"
          />
          <span>Sign in with Google</span>
        </button>
      </div> */}
    </AuthLayout>
  );
};

export default SignIn;
