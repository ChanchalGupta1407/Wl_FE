import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { useMagicLoginMutation } from '../store/services/authApi';
import { loginFulfilled, logout } from '../store/slices/authSlice';
import { api } from '../store/services/api';
import toastService from '../utils/toastService';
import Loading from '../components/Loading';
import { closeGatingModal } from '../store/slices/uiSlice';
import { PURGE } from 'redux-persist';

const MagicLogin = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [magicLogin] = useMagicLoginMutation();
  const [errorMsg, setErrorMsg] = useState(null);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const token = params.get('token');

    if (!token) {
      setErrorMsg('No token provided in URL.');
      return;
    }

    const performLogin = async () => {
      try {
        const responseAction = await magicLogin({ token });

        if (responseAction.data && responseAction.data.success) {
          const responseData = responseAction.data;
          
          dispatch(logout());
          dispatch({ type: PURGE, key: 'root', result: () => null });
          dispatch(api.util.resetApiState());
          dispatch(loginFulfilled(responseData));
          dispatch(closeGatingModal());
          
          toastService.success('Magic login successful!');
          
          const userRole = responseData.user?.role?.toLowerCase()?.trim();
          
          if (userRole === 'admin') {
            navigate('/admin');
          } else if (userRole === 'entity_manager') {
            navigate('/entity-manager');
          } else if (userRole === 'organisation') {
            navigate('/org/dashboard');
          } else if (userRole === 'referral_partner') {
            navigate('/referral-partner');
          } else if (userRole === 'employee') {
            navigate('/employee/dashboard');
          } else if (userRole === 'professional' || userRole === 'user') {
            navigate('/');
          } else {
            navigate('/');
          }
        } else {
          setErrorMsg(responseAction?.error?.data?.message || 'Login failed. Invalid token.');
        }
      } catch (err) {
        console.error('Magic login failed', err);
        setErrorMsg(err?.data?.message || 'Invalid or expired magic link.');
      }
    };

    performLogin();
  }, [location.search, magicLogin, dispatch, navigate]);

  if (errorMsg) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
        <div className="max-w-md w-full bg-white rounded-xl shadow-lg p-8 text-center">
          <div className="w-16 h-16 mx-auto bg-red-100 rounded-full flex items-center justify-center mb-4">
            <svg className="w-8 h-8 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Login Failed</h2>
          <p className="text-gray-600 mb-6">{errorMsg}</p>
          <button
            onClick={() => navigate('/')}
            className="w-full bg-[#0d9488] text-white font-semibold py-3 px-4 rounded-lg hover:bg-[#0f766e] transition duration-200"
          >
            Go to Home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 flex-col">
      <Loading />
      <p className="mt-4 text-gray-600 font-medium">Authenticating magic link...</p>
    </div>
  );
};

export default MagicLogin;
