import React from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate, useLocation } from 'react-router-dom';
import { IoClose, IoLockClosed } from 'react-icons/io5';
import { MdOutlineUpgrade, MdPersonOutline } from 'react-icons/md';
import { closeGatingModal } from '@/store/slices/uiSlice';
import Icon from './Icon/Icon';

const GatingModal = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { isOpen, neededTier, message, venueId, gatingType } = useSelector((state) => state.ui.gatingModal);
  const isAuthenticated = useSelector((state) => state.auth.isAuthenticated);

  // Close modal automatically if user becomes authenticated during auth gating
  // This handles cases where the user logs in while the modal was previously open
  React.useEffect(() => {
    if (isOpen && gatingType === 'auth' && isAuthenticated) {
      dispatch(closeGatingModal());
    }
  }, [isOpen, gatingType, isAuthenticated, dispatch]);

  // Don't show the modal on authentication pages or if it's not open
  // Also hide it if it's an auth gating and the user is already authenticated
  const isAuthPage = ['/signin', '/register', '/forgot-password', '/reset-password', '/otp-login'].some(path => location.pathname.startsWith(path));
  
  if (!isOpen || isAuthPage || (gatingType === 'auth' && isAuthenticated)) return null;

  const handleClose = () => {
    dispatch(closeGatingModal());
  };

  const handleUpgrade = () => {
    handleClose();
    navigate('/working-professional/subscription-plans');
  };

  const handleLogin = () => {
    handleClose();
    navigate('/signin');
  };

  const handleBook = () => {
    handleClose();
    if (venueId) {
      navigate(`/workspace/${venueId}`);
    } else {
      navigate('/workspace');
    }
  };

  const isAuthGating = gatingType === 'auth';
  const isSessionExpired = message?.toLowerCase().includes('expired');

  return (
    <div className="fixed inset-0 z-[10000] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-fadeIn">
      {isAuthGating ? (
        /* Simple Auth / Session Expired Modal */
        <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md p-8 relative overflow-hidden transform animate-scaleIn border border-slate-100">
          <button 
            onClick={handleClose}
            className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-700 bg-slate-50 hover:bg-slate-100 rounded-full transition-all z-20"
          >
            <IoClose size={20} />
          </button>
          
          <div className="flex flex-col items-center text-center mt-4">
            <div className="w-16 h-16 bg-teal-50 rounded-full flex items-center justify-center mb-5">
              <MdPersonOutline className="text-[#0d9488] text-3xl" />
            </div>
            <h2 className="text-2xl font-bold text-slate-900 mb-3 tracking-tight">
              {isSessionExpired ? 'Session Expired' : 'Sign In Required'}
            </h2>
            <p className="text-slate-500 text-sm leading-relaxed mb-8">
              {message || 'Join our community of professionals to access exclusive networking, workspace bookings, and more.'}
            </p>
            
            <button
              onClick={handleLogin}
              className="w-full flex items-center justify-center gap-3 bg-[#0d9488] text-white py-4 rounded-xl font-bold text-base shadow-lg shadow-teal-600/20 hover:bg-[#0b7a70] transition-all hover:scale-[1.01] active:scale-[0.99]"
            >
              <Icon name="LoginICON" className="w-5 h-5 text-white" />
              Sign In / Register
            </button>
            
            <button 
              onClick={handleClose}
              className="mt-6 text-slate-400 hover:text-[#0d9488] text-xs font-bold uppercase tracking-widest transition-colors"
            >
              Maybe Later
            </button>
          </div>
        </div>
      ) : (
        /* Premium / Member Access Modal */
        <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden transform animate-scaleIn border border-slate-100">
          {/* Premium Header */}
          <div className="relative h-36 bg-slate-900 flex items-center justify-center overflow-hidden">
            <div className="absolute inset-0 opacity-20" style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, rgba(255,255,255,0.2) 1px, transparent 0)', backgroundSize: '24px 24px' }}></div>
            <div className="absolute -top-10 -right-10 w-32 h-32 bg-[#0d9488] rounded-full blur-3xl opacity-30"></div>
            <div className="absolute -bottom-10 -left-10 w-32 h-32 bg-teal-300 rounded-full blur-3xl opacity-20"></div>
            
            <button 
              onClick={handleClose}
              className="absolute top-4 right-4 p-2 text-white/70 hover:text-white bg-white/10 hover:bg-white/20 rounded-full transition-all z-20"
            >
              <IoClose size={20} />
            </button>
            
            <div className="relative z-10 w-16 h-16 bg-gradient-to-br from-[#0d9488] to-teal-700 rounded-2xl flex items-center justify-center shadow-lg shadow-teal-900/50 border border-teal-500/30">
              <IoLockClosed className="text-white text-3xl drop-shadow-md" />
            </div>
          </div>

          {/* Content */}
          <div className="p-8">
            <div className="text-center mb-8">
              <h2 className="text-2xl font-bold text-slate-900 mb-3 tracking-tight">
                Member Access Only
              </h2>
              <p className="text-slate-500 text-sm leading-relaxed">
                {message || `The ${neededTier || 'Premium'} features are reserved for members. Upgrade your plan or book a workspace to continue.`}
              </p>
            </div>

            <div className="space-y-3">
              <button
                onClick={handleUpgrade}
                className="w-full flex items-center justify-center gap-3 bg-slate-900 text-white py-4 rounded-xl font-bold text-base shadow-lg shadow-slate-900/20 hover:bg-slate-800 transition-all hover:scale-[1.01] active:scale-[0.99]"
              >
                <MdOutlineUpgrade size={22} className="text-[#0d9488]" />
                Upgrade to {neededTier || 'Premium'}
              </button>
              
              <button
                onClick={handleBook}
                className="w-full flex items-center justify-center gap-3 bg-white text-slate-700 border-2 border-slate-100 py-4 rounded-xl font-bold text-base hover:bg-slate-50 hover:border-slate-200 transition-all"
              >
                <Icon name="CalendarICON" className="w-5 h-5 text-slate-500" />
                Book a Workspace
              </button>
            </div>

            <div className="mt-8 flex flex-col items-center">
              <button 
                onClick={handleClose}
                className="text-slate-400 hover:text-slate-600 text-xs font-bold uppercase tracking-widest transition-colors"
              >
                Maybe Later
              </button>
              
              <div className="mt-8 flex items-center gap-2 text-[10px] text-slate-300 font-bold uppercase tracking-[0.2em]">
                <div className="w-8 h-[1px] bg-slate-100"></div>
                <span>Trusted by 500+ Pros</span>
                <div className="w-8 h-[1px] bg-slate-100"></div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default GatingModal;

