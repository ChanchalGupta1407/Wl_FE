import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const EventPaymentPage = () => {
  const navigate = useNavigate();

  useEffect(() => {
    // Redirect to event booking confirmation page
    // This page is no longer used as payment is handled via modal
    navigate('/events/confirm-booking', { replace: true });
  }, [navigate]);

  return (
    <div className="min-h-screen bg-[#f8fffe] flex items-center justify-center">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#0d9488] mx-auto mb-4"></div>
        <p className="text-slate-600">Redirecting to payment...</p>
      </div>
    </div>
  );
};

export default EventPaymentPage;
