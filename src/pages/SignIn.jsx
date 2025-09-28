import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { useLoginMutation } from '@/store/services/authApi';
import { motion } from 'framer-motion';
import { TbDeviceMobileMessage } from 'react-icons/tb';
import { HiOutlineMail } from 'react-icons/hi';
import { RiLockPasswordLine } from 'react-icons/ri';
import { FaEye, FaEyeSlash } from 'react-icons/fa';
import { loginPending, loginFulfilled, loginRejected } from '@/store/slices/authSlice';
import AuthLayout from '../components/AuthLayout';
import toastService from '../utils/toastService';

const SignIn = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [debugInfo, setDebugInfo] = useState(null); // Add debug state
  const role = useSelector((store) => store?.auth?.user?.role);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [login] = useLoginMutation();
  const [isLoading, setIsLoading] = useState(false);
  const isAuthenticated = useSelector((store) => store?.auth?.isAuthenticated);

  // Enhanced logging function
  const logDebugInfo = (message, data = null) => {
    const debugEntry = {
      timestamp: new Date().toISOString(),
      message,
      data,
      url: window.location.href,
      userAgent: navigator.userAgent,
    };
    
    console.log('🐛 DEBUG:', debugEntry);
    setDebugInfo(prev => prev ? [...prev, debugEntry] : [debugEntry]);
    
    // Also log to localStorage for persistence
    const existingLogs = JSON.parse(localStorage.getItem('signin_debug_logs') || '[]');
    existingLogs.push(debugEntry);
    localStorage.setItem('signin_debug_logs', JSON.stringify(existingLogs.slice(-50))); // Keep last 50 logs
  };

  useEffect(() => {
    logDebugInfo('Component mounted', { 
      isAuthenticated, 
      role,
      currentPath: window.location.pathname 
    });
  }, []);

  useEffect(() => {
    logDebugInfo('Auth state changed', { isAuthenticated, role });
    
    if (isAuthenticated && role) {
      const lowerCaseRole = role.toLowerCase().trim();
      logDebugInfo('Navigation triggered', { 
        role, 
        lowerCaseRole,
        targetPath: `/${lowerCaseRole}` 
      });
      
      try {
        if (lowerCaseRole === 'entity_manager') {
          logDebugInfo('Navigating to entity_manager');
          navigate('/entity_manager');
        } else if (lowerCaseRole === 'referral_partner') {
          logDebugInfo('Navigating to referral_partner');
          navigate('/referral_partner');
        } else if (lowerCaseRole === 'admin') {
          logDebugInfo('Navigating to admin');
          navigate('/admin');
        }
      } catch (navError) {
        logDebugInfo('Navigation error', { error: navError.message, stack: navError.stack });
      }
    }
  }, [isAuthenticated, role, navigate]);

  const onHandleClick = () => {
    logDebugInfo('Forgot password clicked');
    navigate('/forgotPassword');
  };

  const onChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    
    logDebugInfo('Login attempt started', { 
      email: formData.email,
      hasPassword: !!formData.password 
    });

    dispatch(loginPending());
    
    try {
      logDebugInfo('Calling login API');
      const responseAction = await login(formData);
      
      logDebugInfo('Login API response received', {
        hasData: !!responseAction.data,
        hasError: !!responseAction.error,
        responseType: typeof responseAction,
        responseKeys: Object.keys(responseAction || {})
      });

      if (responseAction.data) {
        logDebugInfo('Processing successful response', {
          success: responseAction.data.success,
          hasUserData: !!responseAction.data.data?.user,
          userRole: responseAction.data.data?.user?.role,
          isNewUser: responseAction.data.data?.user?.isNewUser
        });

        if (responseAction.data.success === true) {
          dispatch(loginFulfilled(responseAction.data.data));

          const userRole = responseAction.data?.data?.user?.role?.toLowerCase().trim();
          logDebugInfo('Role-based navigation', { userRole });

          if (userRole === 'entity_manager') {
            const targetPath = responseAction.data?.data?.user?.isNewUser 
              ? '/entity_manager/profile' 
              : '/entity_manager';
            logDebugInfo('Entity manager navigation', { targetPath });
            navigate(targetPath);
          } else if (userRole === 'referral_partner') {
            logDebugInfo('Referral partner navigation');
            navigate('/referral_partner');
          } else if (userRole === 'admin') {
            logDebugInfo('Admin navigation');
            navigate('/admin');
          } else {
            const errorMsg = 'Login successful, but role is invalid or not recognized.';
            logDebugInfo('Invalid role error', { role: userRole });
            toastService.error(errorMsg);
          }
        } else {
          const errorMessage = responseAction.data.message || 'Login failed. Please check your credentials.';
          logDebugInfo('Login failed - unsuccessful response', { 
            message: responseAction.data.message,
            fullResponse: responseAction.data 
          });
          dispatch(loginRejected({ data: responseAction.data }));
          toastService.error(errorMessage);
        }
      } else if (responseAction.error) {
        const errorData = responseAction.error.data;
        const errorMessage = errorData?.message || 'Login failed. Please try again.';
        
        logDebugInfo('Login failed - error response', {
          status: responseAction.error.status,
          statusText: responseAction.error.statusText,
          data: errorData,
          message: errorMessage
        });
        
        dispatch(loginRejected(responseAction.error));
        toastService.error(errorMessage);
      } else {
        logDebugInfo('Unexpected response format', { responseAction });
        dispatch(loginRejected({ message: 'Unexpected response from server.' }));
        toastService.error('An unexpected error occurred during login.');
      }
    } catch (err) {
      const errorMessage = err.message || 'A critical unexpected error occurred.';
      const errorToDispatch = err.data ? err : { message: errorMessage, originalError: err };
      
      logDebugInfo('Login catch block error', {
        message: err.message,
        name: err.name,
        stack: err.stack,
        data: err.data
      });
      
      dispatch(loginRejected(errorToDispatch));
      toastService.error(errorMessage);
    } finally {
      setIsLoading(false);
      logDebugInfo('Login attempt completed');
    }
  };

  // Function to export debug logs
  const exportDebugLogs = () => {
    const logs = JSON.parse(localStorage.getItem('signin_debug_logs') || '[]');
    const dataStr = JSON.stringify(logs, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    
    const exportFileDefaultName = `signin_debug_${new Date().toISOString().slice(0,10)}.json`;
    
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
  };

  // Function to clear debug logs
  const clearDebugLogs = () => {
    localStorage.removeItem('signin_debug_logs');
    setDebugInfo(null);
    logDebugInfo('Debug logs cleared');
  };

  return (
    <AuthLayout title="Sign In" subtitle="Enter your credentials to access your account">
      {/* Debug Panel - Remove this in production */}
      {process.env.NODE_ENV === 'development' && debugInfo && (
        <div className="mb-4 p-4 bg-gray-100 border rounded-lg">
          <div className="flex justify-between items-center mb-2">
            <h3 className="font-bold text-sm">Debug Info:</h3>
            <div className="space-x-2">
              <button 
                onClick={exportDebugLogs}
                className="px-2 py-1 bg-blue-500 text-white text-xs rounded"
              >
                Export Logs
              </button>
              <button 
                onClick={clearDebugLogs}
                className="px-2 py-1 bg-red-500 text-white text-xs rounded"
              >
                Clear
              </button>
            </div>
          </div>
          <div className="max-h-40 overflow-y-auto text-xs">
            {debugInfo.slice(-5).map((info, idx) => (
              <div key={idx} className="mb-1 p-1 bg-white rounded">
                <strong>{info.timestamp.split('T')[1].slice(0,8)}:</strong> {info.message}
                {info.data && <pre className="text-xs mt-1">{JSON.stringify(info.data, null, 2)}</pre>}
              </div>
            ))}
          </div>
        </div>
      )}

      <form onSubmit={onSubmit} className="space-y-6 ">
        <motion.div className="animate-fade-in">
          <label htmlFor="email" className=" items-center gap-1 text-m font-bold flex">
            <HiOutlineMail /> Email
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
            <RiLockPasswordLine /> Password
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
              {showPassword ? <FaEyeSlash size={20} /> : <FaEye size={20} />}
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
          disabled={isLoading}
        >
          {isLoading ? 'Signing In..' : 'Sign In'}
        </button>
      </form>
      <p className="mt-6 text-center text-m font-semibold">
        Don&apos;t have an account?{' '}
        <span
          className="text-primary hover:underline cursor-pointer "
          onClick={() => navigate('/register')}
        >
          Sign Up
        </span>
      </p>
      <div className="flex items-center my-8">
        <div className="flex-grow border-t border-gray-200"></div>
        <span className="px-4 text-sm text-gray-500">Or continue with</span>
        <div className="flex-grow border-t border-gray-200"></div>
      </div>

      <div className="flex justify-center items-center w-full">
        <button
          type="button"
          className="flex justify-center gap-2 items-center py-2 px-4 border border-gray-300 rounded-md shadow-sm bg-white text-sm font-medium text-gray-700 hover:bg-gray-50"
          onClick={() => navigate('/otp-login')}
        >
          <TbDeviceMobileMessage className="w-12 h-12" /> <span>MOBILE OTP LOGIN</span>
        </button>
      </div>
    </AuthLayout>
  );
};

export default SignIn;