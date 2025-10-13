import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const useAuthRedirect = (user) => {
  const navigate = useNavigate();

  useEffect(() => {
    if (!user?.role) return;

    const role = user.role.toLowerCase().trim();
    const isNewUser = user.isNewUser === true;

    switch (role) {
      case 'admin':
        navigate('/admin');
        break;
      case 'entity_manager':
        navigate(isNewUser ? '/entity_manager/profile' : '/entity_manager');
        break;
      case 'referral_partner':
        navigate('/referral_partner');
        break;
      case 'professional':
        navigate('/booking/dashboard');
        break;
      case 'organisation':
      case 'organisation':
        navigate('/organisation/dashboard');
        break;
      case 'employee':
        // Assuming employees are directed to the same organisation dashboard for now
        navigate('/organisation/dashboard');
        break;
      default:
        console.warn(`Unrecognized user role: ${role}`);
        // Optional: navigate to a generic dashboard or show a message
        break;
    }
  }, [user, navigate]);
};

export default useAuthRedirect;
