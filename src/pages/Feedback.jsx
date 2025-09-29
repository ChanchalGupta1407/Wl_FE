import React, { useState, useEffect } from 'react';
import {
  FaSearch,
  FaFilter,
  FaStar,
  FaCalendarAlt,
  FaUser,
  FaComments,
  FaThumbsUp,
  FaThumbsDown,
  FaEye,
  FaDownload,
} from 'react-icons/fa';
import { IoClose } from 'react-icons/io5';
import { motion, AnimatePresence } from 'framer-motion';
import { useGetEntityFeedbackQuery } from '@/store/services/entityManagerApi';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import DashboardHeader from '../components/DashboardHeader';

const Feedback = () => {
  const [filteredFeedbacks, setFilteredFeedbacks] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedFilter, setSelectedFilter] = useState('all');
  const [dateRange, setDateRange] = useState({ start: '', end: '' });
  const [showFilters, setShowFilters] = useState(false);
  const [selectedFeedback, setSelectedFeedback] = useState(null);
  const [showModal, setShowModal] = useState(false);

  const navigate = useNavigate();
  // Get entity data from Redux store
  const { user: entityData } = useSelector((store) => store.entityData || {});
  const entityId = entityData?._id;
  
  // Get feedback from API
  const {
    data: feedbackResponse,
    error,
    isLoading,
    isError,
  } = useGetEntityFeedbackQuery(entityId, {
    skip: !entityId, // Skip query if entityId is not available
  });

  // Map API response to expected format
  const mapApiToFeedback = (apiData) => {
    if (!apiData?.data?.data) {
      return [];
    }
    
    return apiData.data.data.map((item, index) => {
      // Extract user info - check both root level and nested userId
      const user = item.userId || {};
      const userName = user.name || item.userName || 'Guest User';
      
      // Extract venue info
      const venue = item.entityId || {};
      const venueName = venue.name || item.venueName || 'N/A';
    
      return {
        id: item._id || `feedback-${index}`,
        userName,
        userType: user.role || 'customer',
        rating: item.rating || 0,
        feedback: item.feedbackText || item.comment || 'No feedback provided',
        date: item.createdAt ? new Date(item.createdAt).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
        time: item.createdAt ? new Date(item.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) : '00:00',
        venue: venueName,
        category: (item.rating >= 4) ? 'positive' : (item.rating >= 2.5 ? 'neutral' : 'negative'),
        response: item.replies?.[0]?.message || '',
        status: item.replies?.length > 0 ? 'responded' : 'pending',
        // Include raw user data for debugging
        _rawUser: user,
        _rawItem: item
      };
    });
  };
  const feedbacks = mapApiToFeedback(feedbackResponse || {});
  // Redirect if not authenticated or missing entity data
  useEffect(() => {
    if (!entityId) {
      console.error('No entity ID found in Redux store');
      navigate('/login');
    } else if (isError) {
      console.error('Error fetching feedback:', error);
    }
  }, [entityId, isError, error, navigate]);

  // Filter and search functionality
  useEffect(() => {
    if (isLoading || !feedbacks || feedbacks.length === 0) return;
    
    // Only update if there are actual changes to avoid unnecessary re-renders
    const filtered = feedbacks.filter((feedback) => {
      // Search by name or venue
      const matchesSearch = !searchTerm || 
        feedback.userName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        feedback.venue?.toLowerCase().includes(searchTerm.toLowerCase());
      // Filter by category
      const matchesCategory = selectedFilter === 'all' || feedback.category === selectedFilter;
      // Filter by date range
      let matchesDate = true;
      if (dateRange.start && dateRange.end) {
        const feedbackDate = new Date(feedback.date);
        const startDate = new Date(dateRange.start);
        const endDate = new Date(dateRange.end);
        matchesDate = feedbackDate >= startDate && feedbackDate <= endDate;
      }
      
      return matchesSearch && matchesCategory && matchesDate;
    });
    
    // Only update state if the filtered results have actually changed
    const currentFiltered = JSON.stringify(filtered);
    const previousFiltered = JSON.stringify(filteredFeedbacks);
    
    if (currentFiltered !== previousFiltered) {
      setFilteredFeedbacks(filtered);
    }
  }, [feedbacks, searchTerm, selectedFilter, dateRange, isLoading, filteredFeedbacks]);

  const handleFilterReset = () => {
    setSearchTerm('');
    setSelectedFilter('all');
    setDateRange({ start: '', end: '' });
    setShowFilters(false);
  };

  const getRatingStars = (rating) => {
    // Ensure rating is a number
    const numericRating = typeof rating === 'string' ? parseFloat(rating) : Number(rating);
    
    return Array.from({ length: 5 }, (_, index) => {
      // Check if the star should be filled (add 0.5 to handle half-star cases)
      const isFilled = index < Math.floor(numericRating + 0.5);
      
      return (
        <FaStar
          key={index}
          className={`w-4 h-4 ${isFilled ? 'text-yellow-400' : 'text-gray-300'}`}
        />
      );
    });
  };

  const getCategoryIcon = (category) => {
    switch (category) {
      case 'positive':
        return <FaThumbsUp className="text-green-500" />;
      case 'negative':
        return <FaThumbsDown className="text-red-500" />;
      default:
        return <FaComments className="text-blue-500" />;
    }
  };

  const getCategoryColor = (category) => {
    switch (category) {
      case 'positive':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'negative':
        return 'bg-red-100 text-red-800 border-red-200';
      default:
        return 'bg-blue-100 text-blue-800 border-blue-200';
    }
  };

  const handleViewFeedback = (feedback) => {
    setSelectedFeedback(feedback);
    setShowModal(true);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-teal-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center p-6">
        <h2 className="text-xl font-semibold text-red-600 mb-2">Error Loading Feedback</h2>
        <p className="text-gray-600">Unable to load feedback data. Please try again later.</p>
      </div>
    );
  }

  if (!feedbacks || feedbacks.length === 0) {
    return (
      <div className="text-center p-6">
        <h2 className="text-xl font-semibold text-gray-700 mb-2">No Feedback Yet</h2>
        <p className="text-gray-500">You don't have any feedback yet. Check back later!</p>
      </div>
    );
  }

  return (
    <div>
      <DashboardHeader title="Feedback Management" />
      <div className="p-2 md:p-6">
        <div>
          {/* Search and Filters */}
          <div className="bg-white rounded-xl shadow-sm p-4 md:p-6 mb-6">
            <div className="flex flex-col lg:flex-row gap-4">
              {/* Search */}
              <div className="flex-1 relative">
                <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search by name or venue..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-1 md:pr-4 py-2 lg:py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent text-sm md:text-base"
                />
              </div>

              {/* Filter Toggle */}
              <button
                onClick={() => setShowFilters(!showFilters)}
                className="flex items-center gap-2 px-4 py-2 lg:py-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors text-sm md:text-base"
              >
                <FaFilter />
                Filters
              </button>
            </div>

            {/* Advanced Filters */}
            <AnimatePresence>
              {showFilters && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.3 }}
                  className="overflow-hidden mt-4"
                >
                  <div className="pt-4 border-t border-gray-200">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                      {/* Category Filter */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Category
                        </label>
                        <select
                          value={selectedFilter}
                          onChange={(e) => setSelectedFilter(e.target.value)}
                          className="w-full p-2 border border-gray-300 rounded-md focus:ring-teal-500 focus:border-teal-500"
                        >
                          <option value="all">All Categories</option>
                          <option value="positive">Positive</option>
                          <option value="neutral">Neutral</option>
                          <option value="negative">Negative</option>
                        </select>
                      </div>

                      {/* Date Range */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          From Date
                        </label>
                        <div className="relative">
                          <input
                            type="date"
                            value={dateRange.start}
                            onChange={(e) =>
                              setDateRange({ ...dateRange, start: e.target.value })
                            }
                            className="w-full p-2 border border-gray-300 rounded-md focus:ring-teal-500 focus:border-teal-500"
                          />
                          <FaCalendarAlt className="absolute right-3 top-3 text-gray-400" />
                        </div>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          To Date
                        </label>
                        <div className="relative">
                          <input
                            type="date"
                            value={dateRange.end}
                            min={dateRange.start}
                            onChange={(e) =>
                              setDateRange({ ...dateRange, end: e.target.value })
                            }
                            className="w-full p-2 border border-gray-300 rounded-md focus:ring-teal-500 focus:border-teal-500"
                          />
                          <FaCalendarAlt className="absolute right-3 top-3 text-gray-400" />
                        </div>
                      </div>

                      <div className="flex items-end">
                        <button
                          onClick={handleFilterReset}
                          className="w-full bg-gray-200 hover:bg-gray-300 text-gray-800 font-medium py-2 px-4 rounded-md transition-colors"
                        >
                          Reset Filters
                        </button>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Feedback List */}
          <div className="space-y-4">
            {filteredFeedbacks.map((feedback) => (
              <motion.div
                key={feedback.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.3 }}
                className="bg-white rounded-xl shadow-sm overflow-hidden hover:shadow-md transition-shadow"
              >
                <div className="p-4 md:p-6">
                  <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <div className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center text-gray-600">
                          <FaUser className="w-5 h-5" />
                        </div>
                        <div>
                          <h3 className="font-medium text-gray-900">
                            {feedback.userName}
                            <span className="ml-2 text-xs px-2 py-1 bg-gray-100 text-gray-600 rounded-full">
                              {feedback.userType === 'customer' ? 'Customer' : 'Partner'}
                            </span>
                          </h3>
                          <div className="flex items-center gap-1">
                            {getRatingStars(feedback.rating)}
                            <span className="text-xs text-gray-500 ml-1">
                              {feedback.rating.toFixed(1)}
                            </span>
                          </div>
                        </div>
                      </div>
                      <p className="text-gray-700 mt-2">{feedback.feedback}</p>
                      <div className="mt-3 flex flex-wrap gap-2">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium ${getCategoryColor(
                            feedback.category,
                          )}`}
                        >
                          {getCategoryIcon(feedback.category)}
                          {feedback.category.charAt(0).toUpperCase() + feedback.category.slice(1)}
                        </span>
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                          <FaCalendarAlt className="w-3 h-3" />
                          {feedback.date}
                        </span>
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                          {feedback.venue}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleViewFeedback(feedback)}
                        className="flex items-center gap-1 px-3 py-1.5 text-sm text-teal-600 hover:text-teal-700 bg-teal-50 hover:bg-teal-100 rounded-md transition-colors"
                      >
                        <FaEye className="w-3.5 h-3.5" />
                        <span>View</span>
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Feedback Detail Modal */}
        <AnimatePresence>
          {showModal && selectedFeedback && (
            <div className="fixed inset-0 z-50 overflow-y-auto">
              <motion.div
                initial={{ opacity: 0, backdropFilter: 'blur(0px)' }}
                animate={{ opacity: 1, backdropFilter: 'blur(4px)' }}
                exit={{ opacity: 0, backdropFilter: 'blur(0px)' }}
                className="fixed inset-0 bg-white bg-opacity-30 transition-all duration-300 z-40"
                onClick={() => setShowModal(false)}
              />
              
              <div className="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">

                <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">
                  &#8203;
                </span>

                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="inline-block align-bottom bg-white/95 backdrop-blur-sm rounded-lg text-left overflow-hidden shadow-2xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg w-full z-50 relative border border-gray-100"
                >
                  <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
                    <div className="sm:flex sm:items-start">
                      <div className="mt-3 text-center sm:mt-0 sm:ml-4 sm:text-left w-full">
                        <div className="flex justify-between items-start">
                          <h3 className="text-lg leading-6 font-medium text-gray-900">
                            Feedback Details
                          </h3>
                          <button
                            onClick={() => setShowModal(false)}
                            className="text-gray-400 hover:text-gray-500"
                          >
                            <IoClose className="h-6 w-6" />
                          </button>
                        </div>

                        <div className="mt-4">
                          <div className="bg-gray-50 p-4 rounded-lg">
                            <div className="flex items-center gap-3 mb-3">
                              <div className="w-12 h-12 rounded-full bg-gray-200 flex items-center justify-center text-gray-600">
                                <FaUser className="w-6 h-6" />
                              </div>
                              <div>
                                <h4 className="font-medium text-gray-900">
                                  {selectedFeedback.userName}
                                  <span className="ml-2 text-xs px-2 py-1 bg-gray-100 text-gray-600 rounded-full">
                                    {selectedFeedback.userType === 'customer' ? 'Customer' : 'Partner'}
                                  </span>
                                </h4>
                                <div className="flex items-center gap-1">
                                  {getRatingStars(selectedFeedback.rating)}
                                  <span className="text-sm text-gray-500 ml-1">
                                    {selectedFeedback.rating.toFixed(1)}
                                  </span>
                                </div>
                              </div>
                            </div>

                            <div className="space-y-3">
                              <div>
                                <h5 className="text-sm font-medium text-gray-500">Venue</h5>
                                <p className="text-gray-900">{selectedFeedback.venue}</p>
                              </div>

                              <div>
                                <h5 className="text-sm font-medium text-gray-500">Date & Time</h5>
                                <p className="text-gray-900">
                                  {selectedFeedback.date} at {selectedFeedback.time}
                                </p>
                              </div>

                              <div>
                                <h5 className="text-sm font-medium text-gray-500">Feedback</h5>
                                <p className="text-gray-900 whitespace-pre-line">
                                  {selectedFeedback.feedback}
                                </p>
                              </div>

                              {selectedFeedback.response && (
                                <div>
                                  <h5 className="text-sm font-medium text-gray-500">Your Response</h5>
                                  <p className="text-gray-900 whitespace-pre-line">
                                    {selectedFeedback.response}
                                  </p>
                                </div>
                              )}
                      </div>
                                   </div>
                      </div>
                      </div>
                    </div>
                  </div>
                  <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
                    <button
                      type="button"
                      className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-teal-600 text-base font-medium text-white hover:bg-teal-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-teal-500 sm:ml-3 sm:w-auto sm:text-sm"
                      onClick={() => setShowModal(false)}
                    >
                      Close
                    </button>
                    {!selectedFeedback.response && (
                      <button
                        type="button"
                        className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-teal-500 sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm"
                      >
                        Respond
                      </button>
                    )}
                  </div>
                </motion.div>
              </div>
            </div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default Feedback;
