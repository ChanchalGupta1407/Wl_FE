import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import {
  useGetPendingFeedbackQuery,
  useSubmitFeedbackMutation,
} from '../store/services/bookingApi';
import Button from './common/Button';
import Icon from './Icon/Icon';
import { toast } from 'react-toastify';

const GlobalFeedbackModal = () => {
  const { user } = useSelector((state) => state.auth);
  const [isOpen, setIsOpen] = useState(false);
  const [feedbackText, setFeedbackText] = useState('');
  const [ratings, setRatings] = useState({
    workspaceExperience: 0,
    foodExperience: 0,
    overallExperience: 0,
  });
  const [isAnonymous, setIsAnonymous] = useState(false);

  // Skip query if not professional or not logged in
  const shouldFetch = user?.role === 'professional';
  const { data, isLoading } = useGetPendingFeedbackQuery(undefined, {
    skip: !shouldFetch,
    pollingInterval: 0, // Don't poll, just check on mount/refresh
    refetchOnMountOrArgChange: true,
  });

  const [submitFeedback, { isLoading: isSubmitting }] = useSubmitFeedbackMutation();

  useEffect(() => {
    if (data?.success && data?.data?.hasPending) {
      const bookingId = data.data.booking._id;
      const skippedBookingId = localStorage.getItem('skipped_feedback_booking_id');
      const skippedTime = localStorage.getItem('skipped_feedback_timestamp');
      
      // Check if user skipped this specific booking recently (e.g., within last 24 hours)
      const isRecentlySkipped = 
        skippedBookingId === bookingId && 
        skippedTime && 
        (Date.now() - parseInt(skippedTime)) < 24 * 60 * 60 * 1000;

      if (!isRecentlySkipped) {
        // Small delay to not be jarring on login
        const timer = setTimeout(() => {
          setIsOpen(true);
        }, 2000);
        return () => clearTimeout(timer);
      }
    }
  }, [data]);

  const handleClose = () => {
    setIsOpen(false);
  };

  const handleSkip = () => {
    if (data?.data?.booking?._id) {
      localStorage.setItem('skipped_feedback_booking_id', data.data.booking._id);
      localStorage.setItem('skipped_feedback_timestamp', Date.now().toString());
    }
    setIsOpen(false);
  };

  const handleStarClick = (category, value) => {
    setRatings((prev) => ({ ...prev, [category]: value }));
  };

  const handleSubmit = async () => {
    if (!ratings.overallExperience) {
      toast.error('Please provide an overall rating');
      return;
    }

    try {
      await submitFeedback({
        bookingId: data.data.booking._id,
        feedbackText,
        ratings,
        isAnonymous,
      }).unwrap();
      
      toast.success('Thank you for your feedback!');
      setIsOpen(false);
    } catch (error) {
      console.error('Feedback submission error:', error);
      toast.error(error?.data?.message || 'Failed to submit feedback');
    }
  };

  if (!isOpen || !data?.data?.booking) return null;

  const { booking } = data.data;

  const renderStars = (category, label) => (
    <div className="mb-4">
      <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            onClick={() => handleStarClick(category, star)}
            className="focus:outline-none transition-transform hover:scale-110"
          >
            <Icon
              name="Star"
              className={`w-6 h-6 ${
                star <= ratings[category] ? 'text-yellow-400 fill-current' : 'text-gray-300'
              }`}
            />
          </button>
        ))}
      </div>
    </div>
  );

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-fade-in-up">
        <div className="p-6">
          <div className="text-center mb-6">
            <h2 className="text-2xl font-bold text-gray-900">How was your experience?</h2>
            <p className="text-gray-500 mt-1">
              at <span className="font-semibold text-primary">{booking.entityName}</span>
            </p>
            <p className="text-xs text-gray-400 mt-1">
              {new Date(booking.booking_start_date).toLocaleDateString()}
            </p>
          </div>

          <div className="space-y-2">
            {renderStars('workspaceExperience', 'Workspace')}
            {renderStars('foodExperience', 'Food & Beverages')}
            {renderStars('overallExperience', 'Overall Experience')}
            
            <div className="mt-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Any comments? (Optional)
              </label>
              <textarea
                value={feedbackText}
                onChange={(e) => setFeedbackText(e.target.value)}
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary/50 focus:border-primary outline-none resize-none text-sm"
                rows="3"
                placeholder="Tell us what you liked or what we can improve..."
              />
            </div>

            <div className="flex items-center gap-2 mt-2">
              <input
                type="checkbox"
                id="anonymous"
                checked={isAnonymous}
                onChange={(e) => setIsAnonymous(e.target.checked)}
                className="rounded border-gray-300 text-primary focus:ring-primary"
              />
              <label htmlFor="anonymous" className="text-sm text-gray-600">
                Submit anonymously
              </label>
            </div>
          </div>

          <div className="flex gap-3 mt-8">
            <Button
              variant="outline"
              onClick={handleSkip}
              className="flex-1 border-gray-300 text-gray-600 hover:bg-gray-50"
            >
              Remind Later
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={isSubmitting || !ratings.overallExperience}
              className="flex-1 bg-primary text-white hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? 'Submitting...' : 'Submit Feedback'}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GlobalFeedbackModal;
