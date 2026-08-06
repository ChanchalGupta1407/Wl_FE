import React, { useState, useEffect } from 'react';
import {
  FaFilter,
  FaStar,
  FaCalendarAlt,
  FaUser,
  FaComments,
  FaThumbsUp,
  FaThumbsDown,
  FaEye,
} from 'react-icons/fa';
import { IoClose } from 'react-icons/io5';
import { motion, AnimatePresence } from 'framer-motion';
import { useGetEntityFeedbackQuery } from '@/store/services/entityManagerApi';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import Icon from '../components/Icon/Icon';
import DashboardHeader from '../components/DashboardHeader';
import Loading from '../components/Loading';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../features/BookingOverview/ui/select';

const Feedback = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [selectedFeedback, setSelectedFeedback] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [feedbacks, setFeedbacks] = useState([]);
  const [ratingFilter, setRatingFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [userTypeFilter, setUserTypeFilter] = useState('');

  const navigate = useNavigate();
  const entityId = useSelector((store) => store.auth?.user?.entity_id || store.auth?.entity_id);
  const {
    data: feedbackResponse,
    error,
    isLoading,
    isError,
  } = useGetEntityFeedbackQuery(
    {
      id: entityId,
      search: searchTerm,
      filters: {
        rating: ratingFilter,
        category: categoryFilter,
        userType: userTypeFilter,
      },
    },
    {
      skip: !entityId,
    },
  );

  useEffect(() => {
    if (!entityId) {
      console.error('No entity Found');
      navigate('/error');
    } else if (isError) {
      console.error('Error fetching feedback:', error);
    }
  }, [entityId, isError, error, navigate]);

  const mapApiToFeedback = (apiData) => {
    if (!apiData?.data) return [];
    return apiData.data.map((item, index) => {
      const user = item.userId || {};
      const userName = user.name || item.userName || 'Guest User';
      const ratings = item.ratings || {};
      const avgRating =
        (ratings.workspaceExperience || 0) +
        (ratings.foodExperience || 0) +
        (ratings.overallExperience || 0);
      const average = avgRating / 3;

      return {
        id: item._id || `feedback-${index}`,
        userName,
        userType: user.role || 'customer',
        ratings,
        avgRating: average,
        feedback: item.feedbackText || item.comment || 'No feedback provided',
        date: item.createdAt
          ? new Date(item.createdAt).toISOString().split('T')[0]
          : new Date().toISOString().split('T')[0],
        time: item.createdAt
          ? new Date(item.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          : '00:00',
        category: average >= 4 ? 'positive' : average >= 2.5 ? 'neutral' : 'negative',
        response: item.replies?.[0]?.message || '',
        status: item.replies?.length > 0 ? 'responded' : 'pending',
        _rawUser: user,
        _rawItem: item,
      };
    });
  };

  useEffect(() => {
    setFeedbacks(mapApiToFeedback(feedbackResponse || {}));
  }, [feedbackResponse]);

  const getRatingStars = (rating = 0) => {
    const fullStars = Math.floor(rating);
    const halfStar = rating % 1 >= 0.5;
    const emptyStars = 5 - fullStars - (halfStar ? 1 : 0);

    return (
      <div className="flex items-center gap-0.5">
        {[...Array(fullStars)].map((_, i) => (
          <FaStar key={`full-${i}`} className="text-amber-400 w-5 h-5 md:w-6 md:h-6" />
        ))}
        {halfStar && <FaStar key="half" className="text-amber-400 opacity-50 w-5 h-5 md:w-6 md:h-6" />}
        {[...Array(emptyStars)].map((_, i) => (
          <FaStar key={`empty-${i}`} className="text-gray-200 w-5 h-5 md:w-6 md:h-6" />
        ))}
      </div>
    );
  };

  const getCategoryIcon = (category) => {
    switch (category) {
      case 'positive':
        return <FaThumbsUp className="text-yellow-400" />;
      case 'negative':
        return <FaThumbsDown className="text-yellow-400" />;
      default:
        return <FaComments className="text-yellow-400" />;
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
    return <Loading />;
  }

  if (error) {
    return (
      <div className="text-center p-6">
        <h2 className="text-xl font-semibold text-red-500 mb-2">Error Loading Feedback</h2>
        <p className="text-gray-600">Unable to load feedback data. Please try again later.</p>
      </div>
    );
  }

  return (
    <div>
      <DashboardHeader title="Feedback Management" />
      <div className="p-2 md:px-4 md:py-4 md:mt-0 mt-4 max-w-7xl mx-auto">
        {/* Search and Filters */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 md:p-6 mb-6">
          <div className="flex flex-col lg:flex-row gap-4 items-center">
            <div className="flex-1 relative w-full">
              <Icon name="Search" className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 md:w-6 md:h-6 text-teal-600" />
              <input
                type="text"
                placeholder="Search feedback..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-3 md:pr-4 py-2.5 md:py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 bg-gray-50 focus:bg-white text-sm md:text-base transition-colors"
              />
            </div>
            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`flex items-center justify-center gap-2 px-4 py-2.5 md:py-3 border rounded-lg transition-colors text-sm md:text-base font-medium w-full lg:w-auto ${
                showFilters || ratingFilter || categoryFilter || userTypeFilter 
                ? 'bg-teal-50 text-teal-700 border-teal-200' 
                : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'
              }`}
            >
              <FaFilter className="w-4 h-4 md:w-5 md:h-5" /> 
              {ratingFilter || categoryFilter || userTypeFilter ? 'Filters Applied' : 'Filters'}
            </button>
          </div>

          {/* Filter Modal */}
          <AnimatePresence>
            {showFilters && (
              <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="mt-4 p-4 bg-gray-50 rounded-lg border border-gray-100"
              >
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {/* Rating Filter */}
                  <div>
                    <label htmlFor="ratingFilter" className="block text-xs md:text-sm font-medium text-gray-600">
                      Rating
                    </label>
                    <Select variant="modern" value={ratingFilter} onValueChange={setRatingFilter}>
                      <SelectTrigger className="mt-1">
                        <SelectValue placeholder="All Ratings" />
                      </SelectTrigger>

                      <SelectContent>
                        <SelectItem value="">All</SelectItem>
                        <SelectItem value="5">5 Stars & Up</SelectItem>
                        <SelectItem value="4">4 Stars & Up</SelectItem>
                        <SelectItem value="3">3 Stars & Up</SelectItem>
                        <SelectItem value="2">2 Stars & Up</SelectItem>
                        <SelectItem value="1">1 Star & Up</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Category Filter */}
                  <div>
                    <label htmlFor="categoryFilter" className="block text-xs md:text-sm font-medium text-gray-600">
                      Category
                    </label>
                    <Select
                      variant="modern"
                      value={categoryFilter}
                      onValueChange={setCategoryFilter}
                    >
                      <SelectTrigger className="mt-1">
                        <SelectValue placeholder="All Categories" />
                      </SelectTrigger>

                      <SelectContent>
                        <SelectItem value="">All</SelectItem>
                        <SelectItem value="positive">Positive</SelectItem>
                        <SelectItem value="neutral">Neutral</SelectItem>
                        <SelectItem value="negative">Negative</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {/* User Type Filter */}
                  <div>
                    <label htmlFor="userTypeFilter" className="block text-xs md:text-sm font-medium text-gray-600">
                      User Type
                    </label>
                    <Select
                      variant="modern"
                      value={userTypeFilter}
                      onValueChange={setUserTypeFilter}
                    >
                      <SelectTrigger className="mt-1">
                        <SelectValue placeholder="All Users" />
                      </SelectTrigger>

                      <SelectContent>
                        <SelectItem value="">All</SelectItem>
                        <SelectItem value="customer">Customer</SelectItem>
                        <SelectItem value="partner">Partner</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="mt-4 flex justify-end gap-2 flex-col md:flex-row">
                  <button
                    onClick={() => {
                      setRatingFilter('');
                      setCategoryFilter('');
                      setUserTypeFilter('');
                      setShowFilters(false);
                    }}
                    className="px-3 py-2 md:px-4 md:py-2 text-xs md:text-sm font-medium text-gray-600 bg-white border border-gray-100 rounded-md hover:bg-[var(--bg-hover)] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[var(--focus-color)]"
                  >
                    Clear Filters
                  </button>
                  <button
                    onClick={() => setShowFilters(false)}
                    className="px-3 py-2 md:px-4 md:py-2 text-xs md:text-sm font-medium text-white bg-[#0d9488] border border-transparent rounded-md focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[var(--focus-color)]"
                  >
                    Apply Filters
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Feedback List or No Feedback Message */}
        {feedbacks.length === 0 ? (
          <div className="text-center p-8 bg-white rounded-xl shadow-sm border border-gray-100">
            <div className="w-24 h-24 mx-auto bg-gray-50 rounded-full flex items-center justify-center mb-4">
              <FaComments className="w-12 h-12 text-gray-400" />
            </div>
            <h2 className="text-xl font-semibold text-gray-800 mb-2">No Feedback Yet</h2>
            <p className="text-gray-500">You don't have any feedback yet. Check back later!</p>
          </div>
        ) : (
          <div className="grid gap-4 md:gap-6">
            {feedbacks.map((feedback) => (
              <motion.div
                key={feedback.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.3 }}
                className={`bg-white rounded-xl shadow-sm hover:shadow-md transition-all duration-300 border border-gray-100 overflow-hidden relative group border-l-4 ${
                  feedback.category === 'positive' 
                    ? 'border-l-green-500' 
                    : feedback.category === 'negative' 
                    ? 'border-l-red-500' 
                    : 'border-l-yellow-400'
                }`}
              >
                <div className="p-4 md:p-6">
                  <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 md:gap-4 mb-3">
                        <div className="w-12 h-12 md:w-14 md:h-14 rounded-full bg-teal-50 border border-teal-100 flex items-center justify-center text-teal-600 flex-shrink-0 shadow-sm">
                          <FaUser className="w-6 h-6 md:w-8 md:h-8" />
                        </div>
                        <div className="min-w-0">
                          <h2 className="font-semibold text-gray-800 text-sm md:text-base flex items-center flex-wrap gap-2">
                            {feedback.userName}
                            <span className="text-[10px] md:text-xs px-2 py-0.5 bg-gray-100 text-gray-600 font-medium rounded-full uppercase tracking-wider">
                              {feedback.userType === 'customer' ? 'Customer' : 'Partner'}
                            </span>
                          </h2>
                          <div className="flex items-center gap-1.5 mt-0.5">
                            {getRatingStars(feedback.avgRating)}
                            <span className="text-sm font-semibold text-teal-700">
                              {feedback.avgRating.toFixed(1)}
                            </span>
                          </div>
                        </div>
                      </div>
                      <p className="text-gray-700 mt-2 text-sm md:text-base leading-relaxed bg-gray-50/50 p-3 rounded-lg border border-gray-50">
                        {feedback.feedback}
                      </p>
                      <div className="mt-4 flex flex-wrap gap-2 items-center">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold border ${getCategoryColor(feedback.category)}`}
                        >
                          <span className="w-3.5 h-3.5 flex items-center justify-center">{getCategoryIcon(feedback.category)}</span>
                          <span>{feedback.category.charAt(0).toUpperCase() + feedback.category.slice(1)}</span>
                        </span>
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium bg-gray-100 text-gray-700 border border-gray-200">
                          <FaCalendarAlt className="w-3.5 h-3.5 text-gray-500" />
                          <span className="hidden md:inline">{feedback.date}</span>
                          <span className="inline md:hidden text-xs">{feedback.date?.split('-').slice(1).join('/')}</span>
                        </span>
                        {feedback.venue && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium bg-teal-50 text-teal-700 border border-teal-100">
                            {feedback.venue}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center mt-3 md:mt-0">
                      <button
                        onClick={() => handleViewFeedback(feedback)}
                        className="flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-teal-700 bg-teal-50 hover:bg-teal-100 border border-teal-200 rounded-lg transition-colors w-full md:w-auto justify-center group-hover:bg-teal-600 group-hover:text-white group-hover:border-teal-600"
                      >
                        <FaEye className="w-4 h-4" /> <span>View Details</span>
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}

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
                <span
                  className="hidden sm:inline-block sm:align-middle sm:h-screen"
                  aria-hidden="true"
                >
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
                          <h3 className="text-lg leading-6 font-medium ">Feedback Details</h3>
                          <button
                            onClick={() => setShowModal(false)}
                            className="text-gray-400 hover:text-gray-500"
                          >
                            <IoClose className="h-6 w-6" />
                          </button>
                        </div>

                        <div className="mt-4">
                          <div className="bg-gray-50 p-4 rounded-lg">
                              <div className="flex items-center gap-3 md:gap-4 mb-3">
                              <div className="w-12 h-12 md:w-14 md:h-14 rounded-full bg-teal-50 border border-teal-100 flex items-center justify-center text-teal-600 flex-shrink-0 shadow-sm">
                                <FaUser className="w-6 h-6 md:w-8 md:h-8" />
                              </div>
                              <div className="min-w-0">
                                <h4 className="font-semibold text-gray-800 text-sm md:text-base flex items-center flex-wrap gap-2">
                                  {selectedFeedback.userName}
                                  <span className="text-[10px] md:text-xs px-2 py-0.5 bg-gray-100 text-gray-600 font-medium rounded-full uppercase tracking-wider">
                                    {selectedFeedback.userType === 'customer'
                                      ? 'Customer'
                                      : 'Partner'}
                                  </span>
                                </h4>
                                <div className="flex items-center gap-1.5 mt-0.5">
                                  {getRatingStars(selectedFeedback.avgRating)}
                                  <span className="text-sm font-semibold text-teal-700">
                                    {selectedFeedback.avgRating.toFixed(1)}
                                  </span>
                                </div>
                              </div>
                            </div>

                            <div className="space-y-3">
                              <div>
                                <h5 className="text-xs md:text-sm font-medium text-gray-600">Date & Time</h5>
                                <p className="text-xs md:text-sm">
                                  {selectedFeedback.date} at {selectedFeedback.time}
                                </p>
                              </div>

                              <div>
                                <h5 className="text-xs md:text-sm font-medium text-gray-600">Feedback</h5>
                                <p className="text-xs md:text-sm whitespace-pre-line">{selectedFeedback.feedback}</p>
                              </div>

                              {/* Detailed Ratings */}
                              <div className="space-y-2">
                                <h5 className="text-xs md:text-sm font-medium text-gray-600">Detailed Ratings</h5>
                                <div className="flex items-center gap-2 flex-wrap text-xs md:text-sm">
                                  <span>🍽️ Food:</span>
                                  {getRatingStars(selectedFeedback.ratings?.foodExperience)}
                                </div>
                                <div className="flex items-center gap-2 flex-wrap text-xs md:text-sm">
                                  <span>🏢 Workspace:</span>
                                  {getRatingStars(selectedFeedback.ratings?.workspaceExperience)}
                                </div>
                                <div className="flex items-center gap-2 flex-wrap text-xs md:text-sm">
                                  <span>⭐ Overall:</span>
                                  {getRatingStars(selectedFeedback.ratings?.overallExperience)}
                                </div>
                              </div>

                              {selectedFeedback.response && (
                                <div>
                                  <h5 className="text-xs md:text-sm font-medium text-gray-600">Your Response</h5>
                                  <p className="text-xs md:text-sm whitespace-pre-line">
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
                  <div className="bg-gray-50 px-3 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
                    <button
                      type="button"
                      className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-3 py-2 md:px-4 md:py-2 bg-[#0d9488] text-xs md:text-sm lg:text-base font-medium text-white focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[var(--focus-color)] sm:ml-3 sm:w-auto"
                      onClick={() => setShowModal(false)}
                    >
                      Close
                    </button>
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
