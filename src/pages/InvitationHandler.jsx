import React, { useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import toastService from '../utils/toastService';
import { useRespondToInvitationMutation } from '../store/services/organisationApi';
import Loading from '../components/Loading';

const InvitationHandler = () => {
  const { token } = useParams();
  const navigate = useNavigate();
  const [respondToInvitation, { isLoading, isSuccess, isError, error }] =
    useRespondToInvitationMutation();
  const hasHandledInvitation = useRef(false);

  useEffect(() => {
    if (token && !hasHandledInvitation.current) {
      hasHandledInvitation.current = true; // Mark as handled
      const handleInvitation = async () => {
        try {
          await respondToInvitation({ token, response: 'accept' }).unwrap();
          // toastService.success('Invitation accepted successfully! Please log in.'); // Removed toast
          navigate('/signin'); // Redirect to login page
        } catch (err) {
          const errorMessage = err.data?.message || 'Failed to accept invitation.';
          if (errorMessage === 'User not found. Please register first.') {
            toastService.info(errorMessage);
            const invitationEmail = err.data?.error?.email; // Extract email from error body
            const invitationRole = err.data?.error?.role; // Extract role from error body
            const invitationCompanyName = err.data?.error?.companyName; // Extract company name from error body
            navigate('/register', {
              state: {
                email: invitationEmail,
                role: invitationRole,
                companyName: invitationCompanyName,
              },
            }); // Pass email, role, and company name as state
          } else {
            toastService.error(errorMessage);
            navigate('/error'); // Redirect to error page
          }
        }
      };
      handleInvitation();
    } else if (!token) {
      toastService.error('Invitation token not found.');
      navigate('/error');
    }
  }, [token, navigate, respondToInvitation]);

  if (isLoading) {
    return <Loading message="Accepting invitation..." />;
  }

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100">
      <div className="text-center p-6 bg-white rounded-lg shadow-md">
        <h2 className="text-2xl font-semibold text-gray-800">Processing Invitation...</h2>
        <p className="mt-4 text-gray-600">Please wait while we process your invitation.</p>
      </div>
    </div>
  );
};

export default InvitationHandler;
