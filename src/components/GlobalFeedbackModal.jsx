import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import {
  useGetPendingFeedbackQuery,
  useSubmitFeedbackMutation,
} from '../store/services/bookingApi';
import Button from './common/Button';
import Modal from './Modal';
import toastService from '../utils/toastService';
import { FiStar } from 'react-icons/fi';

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

  // Check for pending feedback for any authenticated user
  const shouldFetch = !!user;
  const { data, isLoading } = useGetPendingFeedbackQuery(undefined, {
    skip: !shouldFetch,
    pollingInterval: 0, // Don't poll, just check on mount/refresh
    refetchOnMountOrArgChange: true,
  });

  const [submitFeedback, { isLoading: isSubmitting }] = useSubmitFeedbackMutation();

  useEffect(() => {
    // Correctly access data from the response structure
    if (data?.success && data?.hasPending) {
       // Force open if there is pending feedback
       setIsOpen(true);
    }
  }, [data]);

  const handleClose = () => {
    setIsOpen(false);
    resetForm();
  };

  const resetForm = () => {
    setFeedbackText('');
    setRatings({
      workspaceExperience: 0,
      foodExperience: 0,
      overallExperience: 0,
    });
    setIsAnonymous(false);
  };

  const handleSkip = () => {
    if (data?.booking?._id) {
      localStorage.setItem('skipped_feedback_booking_id', data.booking._id);
      localStorage.setItem('skipped_feedback_timestamp', Date.now().toString());
    }
    setIsOpen(false);
    resetForm();
  };

  const handleStarClick = (category, value) => {
    setRatings((prev) => ({ ...prev, [category]: value }));
  };

  const handleSubmit = async () => {
    if (!ratings.overallExperience) {
      toastService.error('Please provide an overall rating');
      return;
    }

    try {
      await submitFeedback({
        bookingId: data.booking._id,
        feedbackText,
        ratings,
        isAnonymous,
      }).unwrap();

      toastService.success('Thank you for your feedback!');
      setIsOpen(false);
      resetForm();
    } catch (error) {
      console.error('Feedback submission error:', error);
      toastService.error(error?.data?.message || 'Failed to submit feedback');
    }
  };

  if (!isOpen || !data?.booking) return null;

  const { booking } = data;

  const renderStars = (category, label) => (
    <div className="mb-4">
      <label className="block text-sm font-semibold text-gray-700 mb-2">{label}</label>
      <div className="flex gap-2">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            onClick={() => handleStarClick(category, star)}
            className="focus:outline-none transition-all hover:scale-120 active:scale-90"
          >
            <FiStar
              className={`w-7 h-7 ${
                star <= ratings[category] 
                  ? 'text-yellow-400 fill-yellow-400' 
                  : 'text-gray-300'
              } transition-colors duration-200`}
            />
          </button>
        ))}
      </div>
    </div>
  );

  return (
    <Modal title="Share Your Feedback" onClose={handleClose}>
      <p className="mb-4">
        How was your experience with{' '}
        <strong>{booking.entityName || 'the venue'}</strong>?
      </p>
      
      <div className="space-y-4 my-6">
        {renderStars('workspaceExperience', 'Workspace')}
        {renderStars('foodExperience', 'Food & Beverages')}
        {renderStars('overallExperience', 'Overall Experience')}
      </div>

      <textarea
        className="w-full border border-gray-200 p-3 rounded-xl text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all resize-none shadow-inner bg-gray-50/30"
        rows="4"
        placeholder="How can we improve? Write your thoughts here..."
        value={feedbackText}
        onChange={(e) => setFeedbackText(e.target.value)}
      />

      <div className="flex justify-end gap-3 mt-6">
        <Button 
          onClick={handleClose}
          className="px-6 py-2.5 rounded-xl border border-gray-300 text-gray-700 font-semibold hover:bg-gray-50 transition-colors shadow-sm"
        >
          Cancel
        </Button>
        <Button 
          disabled={isSubmitting || !ratings.overallExperience} 
          onClick={handleSubmit}
          className="px-8 py-2.5 rounded-xl bg-primary text-white font-semibold hover:bg-primary/90 transition-all shadow-md active:scale-95 disabled:shadow-none"
        >
          {isSubmitting ? 'Submitting...' : 'Submit'}
        </Button>
      </div>
    </Modal>
  );
};

export default GlobalFeedbackModal;
