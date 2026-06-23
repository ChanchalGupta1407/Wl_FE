import { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { useVerifyEventMagicLinkMutation } from '../../store/services/authApi';
import { loginFulfilled } from '../../store/slices/authSlice';
import toastService from '../../utils/toastService';

const EventMagicLoginHandler = () => {
  const { token } = useParams();
  const [searchParams] = useSearchParams();
  const eventId = searchParams.get('eventId');
  const action = searchParams.get('action');
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [verifyEventMagicLink] = useVerifyEventMagicLinkMutation();
  const [status, setStatus] = useState('verifying'); // verifying, success, error
  const initiatedRef = useRef(false);

  useEffect(() => {
    if (!token) {
      setStatus('error');
      toastService.error('Invalid login link');
      return;
    }

    if (initiatedRef.current) return;
    initiatedRef.current = true;

    verifyEventMagicLink({ token })
      .unwrap()
      .then((response) => {
        dispatch(loginFulfilled(response));
        setStatus('success');
        
        const inviteStatus = response?.user?.inviteStatus;
        if (inviteStatus === 'requested' || inviteStatus === 'pending') {
          toastService.success('Interest expressed successfully! Your request is under review.');
          if (eventId) {
            navigate(`/events/${eventId}`, { replace: true });
          } else {
            navigate('/events', { replace: true });
          }
        } else {
          toastService.success('Successfully logged in');
          if (eventId) {
            navigate(`/events/confirm-booking?eventId=${eventId}`, { replace: true });
          } else if (action === 'create') {
            navigate('/booking/events/create', { replace: true });
          } else {
            navigate('/events', { replace: true });
          }
        }
      })
      .catch((error) => {
        setStatus('error');
        toastService.error(error?.data?.message || 'Failed to verify login link');
      });
  }, [token, eventId, verifyEventMagicLink, dispatch, navigate]);

  return (
    <div className="flex h-screen w-full flex-col items-center justify-center bg-white">
      <div className="text-center p-8 border rounded-xl shadow-lg border-[#0d9488]/20 bg-slate-50 max-w-md w-full">
        <h2 className="text-2xl font-bold text-[#0d9488] mb-4">
          {status === 'verifying' && 'Verifying Your Login...'}
          {status === 'success' && 'Login Successful!'}
          {status === 'error' && 'Verification Failed'}
        </h2>
        <p className="text-slate-600 mb-6">
          {status === 'verifying' && 'Please wait while we log you in...'}
          {status === 'success' && 'Redirecting you to the event...'}
          {status === 'error' && 'The link may be expired or invalid. Please try joining the event again.'}
        </p>
        
        {status === 'error' && (
          <button 
            onClick={() => navigate(eventId ? `/events/${eventId}` : '/events')}
            className="w-full rounded-lg bg-[#0d9488] px-4 py-3 text-white font-semibold hover:bg-teal-700 transition"
          >
            Go Back to Events
          </button>
        )}
      </div>
    </div>
  );
};

export default EventMagicLoginHandler;
