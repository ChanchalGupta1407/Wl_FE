import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import {
  useGetPendingFeedbackQuery,
  useSubmitFeedbackMutation,
} from '../store/services/bookingApi';
import Button from './common/Button';
import Modal from './Modal';
import toastService from '../utils/toastService';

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
    <Modal title="Share Your Feedback" onClose={handleClose}>
      <p className="mb-4">
        How was your experience with{' '}
        <strong>{booking.entityName || 'the venue'}</strong>?
      </p>
      
      <div className="space-y-4 my-4">
        {/* Workspace Rating */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Workspace</label>
          <div className="flex gap-1">
            {[1, 2, 3, 4, 5].map((star) => (
              <span
                key={`workspace-${star}`}
                className={`cursor-pointer text-2xl ${
                  star <= ratings.workspaceExperience ? 'text-yellow-400' : 'text-gray-300'
                }`}
                onClick={() => handleStarClick('workspaceExperience', star)}
              >
                ★
              </span>
            ))}
          </div>
        </div>

        {/* Food Rating */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Food & Beverages
          </label>
          <div className="flex gap-1">
            {[1, 2, 3, 4, 5].map((star) => (
              <span
                key={`food-${star}`}
                className={`cursor-pointer text-2xl ${
                  star <= ratings.foodExperience ? 'text-yellow-400' : 'text-gray-300'
                }`}
                onClick={() => handleStarClick('foodExperience', star)}
              >
                ★
              </span>
            ))}
          </div>
        </div>

        {/* Overall Rating */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Overall Experience
          </label>
          <div className="flex gap-1">
            {[1, 2, 3, 4, 5].map((star) => (
              <span
                key={`overall-${star}`}
                className={`cursor-pointer text-2xl ${
                  star <= ratings.overallExperience ? 'text-yellow-400' : 'text-gray-300'
                }`}
                onClick={() => handleStarClick('overallExperience', star)}
              >
                ★
              </span>
            ))}
          </div>
        </div>
      </div>

      <textarea
        className="w-full border p-2 rounded-md text-sm"
        rows="4"
        placeholder="Write your feedback..."
        value={feedbackText}
        onChange={(e) => setFeedbackText(e.target.value)}
      />

      <div className="flex justify-end gap-2 mt-4">
        <Button variant="outline" onClick={handleClose}>
          Cancel
        </Button>
        <Button disabled={isSubmitting || !ratings.overallExperience} onClick={handleSubmit}>
          {isSubmitting ? 'Submitting...' : 'Submit'}
        </Button>
      </div>
    </Modal>
  );
};

export default GlobalFeedbackModal;
