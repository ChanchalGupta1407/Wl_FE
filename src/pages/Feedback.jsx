import React, { useState, useEffect } from "react";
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
} from "react-icons/fa";
import { IoClose } from "react-icons/io5";
import { motion, AnimatePresence } from "framer-motion";
import DashboardHeader from "../components/DashboardHeader";

const Feedback = () => {
  const [feedbacks, setFeedbacks] = useState([]);
  const [filteredFeedbacks, setFilteredFeedbacks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedFilter, setSelectedFilter] = useState("all");
  const [dateRange, setDateRange] = useState({ start: "", end: "" });
  const [showFilters, setShowFilters] = useState(false);
  const [selectedFeedback, setSelectedFeedback] = useState(null);
  const [showModal, setShowModal] = useState(false);

  // Mock data - replace with actual API call
  useEffect(() => {
    const mockFeedbacks = [
      {
        id: 1,
        userName: "John Smith",
        userType: "customer",
        rating: 5,
        feedback:
          "Excellent workspace! The atmosphere is perfect for productivity. The staff is very helpful and the amenities are top-notch. Highly recommend this venue for anyone looking for a professional workspace.",
        date: "2024-01-15",
        time: "14:30",
        venue: "Jokers The Club",
        category: "positive",
        response:
          "Thank you for your wonderful feedback! We're glad you enjoyed your experience.",
        status: "responded",
      },
      {
        id: 2,
        userName: "Sarah Johnson",
        userType: "referral_partner",
        rating: 4,
        feedback:
          "Great partnership experience. The platform is easy to use and the commission structure is fair. Would love to see more venues in our area.",
        date: "2024-01-14",
        time: "11:20",
        venue: "Douse Cafe",
        category: "positive",
        response: "",
        status: "pending",
      },
      {
        id: 3,
        userName: "Mike Wilson",
        userType: "customer",
        rating: 3,
        feedback:
          "The workspace is good but could use more power outlets. The WiFi speed is decent but sometimes drops during peak hours.",
        date: "2024-01-13",
        time: "16:45",
        venue: "Kehwa Restaurant",
        category: "neutral",
        response:
          "We appreciate your feedback. We're working on adding more power outlets and improving WiFi stability.",
        status: "responded",
      },
      {
        id: 4,
        userName: "Emily Davis",
        userType: "customer",
        rating: 2,
        feedback:
          "The booking process was confusing and the venue was not as described. The space was too noisy for focused work.",
        date: "2024-01-12",
        time: "09:15",
        venue: "Just Chill Cafe",
        category: "negative",
        response:
          "We apologize for the inconvenience. We're reviewing our booking process and venue descriptions.",
        status: "responded",
      },
      {
        id: 5,
        userName: "David Brown",
        userType: "referral_partner",
        rating: 5,
        feedback:
          "Outstanding platform! The analytics dashboard is comprehensive and the support team is very responsive. Our venue bookings have increased significantly.",
        date: "2024-01-11",
        time: "13:00",
        venue: "Tamsa Cafe",
        category: "positive",
        response:
          "Thank you for being such a great partner! We're thrilled to see your success.",
        status: "responded",
      },
    ];

    setFeedbacks(mockFeedbacks);
    setFilteredFeedbacks(mockFeedbacks);
    setLoading(false);
  }, []);

  // Filter and search functionality
  useEffect(() => {
    let filtered = feedbacks;

    // Search by name or venue
    if (searchTerm) {
      filtered = filtered.filter(
        (feedback) =>
          feedback.userName.toLowerCase().includes(searchTerm.toLowerCase()) ||
          feedback.venue.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Filter by category
    if (selectedFilter !== "all") {
      filtered = filtered.filter(
        (feedback) => feedback.category === selectedFilter
      );
    }

    // Filter by date range
    if (dateRange.start && dateRange.end) {
      filtered = filtered.filter((feedback) => {
        const feedbackDate = new Date(feedback.date);
        const startDate = new Date(dateRange.start);
        const endDate = new Date(dateRange.end);
        return feedbackDate >= startDate && feedbackDate <= endDate;
      });
    }

    setFilteredFeedbacks(filtered);
  }, [feedbacks, searchTerm, selectedFilter, dateRange]);

  const handleFilterReset = () => {
    setSearchTerm("");
    setSelectedFilter("all");
    setDateRange({ start: "", end: "" });
    setShowFilters(false);
  };

  const getRatingStars = (rating) => {
    return Array.from({ length: 5 }, (_, index) => (
      <FaStar
        key={index}
        className={`w-4 h-4 ${
          index < rating ? "text-yellow-400" : "text-gray-300"
        }`}
      />
    ));
  };

  const getCategoryIcon = (category) => {
    switch (category) {
      case "positive":
        return <FaThumbsUp className="text-green-500" />;
      case "negative":
        return <FaThumbsDown className="text-red-500" />;
      default:
        return <FaComments className="text-blue-500" />;
    }
  };

  const getCategoryColor = (category) => {
    switch (category) {
      case "positive":
        return "bg-green-100 text-green-800 border-green-200";
      case "negative":
        return "bg-red-100 text-red-800 border-red-200";
      default:
        return "bg-blue-100 text-blue-800 border-blue-200";
    }
  };

  const handleViewFeedback = (feedback) => {
    setSelectedFeedback(feedback);
    setShowModal(true);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-teal-600"></div>
      </div>
    );
  }

  return (
    <div>
      <DashboardHeader title="Feedback Management" />
      <div className="p-2 md:p-6">
        <div>
          {/* Header */}
          {/* <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-gray-600 text-lg">Monitor and respond to customer and partner feedback</p>
            </div>
            <div className="flex items-center gap-4 mt-4 md:mt-0">
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <FaComments className="text-teal-600" />
                <span>{filteredFeedbacks.length} feedbacks</span>
              </div>
              <button className="bg-teal-600 text-white px-4 py-2 rounded-lg hover:bg-teal-700 transition-colors flex items-center gap-2">
                <FaDownload />
                Export
              </button>
            </div>
          </div>
        </div> */}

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
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="mt-4 pt-4 border-t border-gray-200"
                >
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {/* Category Filter */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Category
                      </label>
                      <select
                        value={selectedFilter}
                        onChange={(e) => setSelectedFilter(e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                      >
                        <option value="all">All Categories</option>
                        <option value="positive">Positive</option>
                        <option value="neutral">Neutral</option>
                        <option value="negative">Negative</option>
                      </select>
                    </div>

                    {/* Date Range */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Start Date
                      </label>
                      <input
                        type="date"
                        value={dateRange.start}
                        onChange={(e) =>
                          setDateRange({ ...dateRange, start: e.target.value })
                        }
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        End Date
                      </label>
                      <input
                        type="date"
                        value={dateRange.end}
                        onChange={(e) =>
                          setDateRange({ ...dateRange, end: e.target.value })
                        }
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                      />
                    </div>
                  </div>

                  <div className="mt-4 flex justify-end">
                    <button
                      onClick={handleFilterReset}
                      className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors"
                    >
                      Reset Filters
                    </button>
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
                className="bg-white rounded-xl shadow-sm p-2 md:p-6 hover:shadow-md transition-shadow"
              >
                <div className="flex flex-col lg:flex-row lg:items-start gap-4">
                  {/* User Info */}
                  <div className="flex items-start gap-3 flex-1">
                    <div className="h-7 w-14 md:w-12 md:h-12 bg-teal-100 rounded-full flex items-center justify-center">
                      <FaUser className="text-teal-600" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h3 className="md:font-semibold text-gray-900">
                          {feedback.userName}
                        </h3>
                        <span
                          className={`px-2 py-1 rounded-full text-xs font-medium border ${getCategoryColor(
                            feedback.userType === "customer"
                              ? "positive"
                              : "neutral"
                          )}`}
                        >
                          {feedback.userType === "customer"
                            ? "Customer"
                            : "Partner"}
                        </span>
                        {getCategoryIcon(feedback.category)}
                      </div>
                      <div className="flex items-center gap-4 text-sm text-gray-500 mb-3">
                        <span className="flex items-center gap-1">
                          <FaCalendarAlt />
                          {new Date(feedback.date).toLocaleDateString()}
                        </span>
                        <span>{feedback.time}</span>
                        <span>{feedback.venue}</span>
                      </div>
                      <div className="flex items-center gap-2 mb-3">
                        {getRatingStars(feedback.rating)}
                        <span className="text-sm text-gray-600">
                          ({feedback.rating}/5)
                        </span>
                      </div>
                      <p className="text-gray-700 leading-relaxed">
                        {feedback.feedback}
                      </p>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex flex-col gap-2 lg:flex-shrink-0 items-center md:items-end lg:items-center">
                    <button
                      onClick={() => handleViewFeedback(feedback)}
                      className="flex items-center gap-2 px-4 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition-colors"
                    >
                      <FaEye />
                      View Details
                    </button>
                    {feedback.status === "pending" && (
                      <button className="flex items-center gap-2 px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors">
                        <FaComments />
                        Respond
                      </button>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Empty State */}
          {filteredFeedbacks.length === 0 && (
            <div className="text-center py-12">
              <FaComments className="mx-auto text-gray-400 text-6xl mb-4" />
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                No feedback found
              </h3>
              <p className="text-gray-600">
                Try adjusting your search or filter criteria
              </p>
            </div>
          )}
        </div>

        {/* Feedback Detail Modal */}
        <AnimatePresence>
          {showModal && selectedFeedback && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
              <div
                className="absolute inset-0 bg-black/50 backdrop-blur-sm"
                onClick={() => setShowModal(false)}
              />
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="relative bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
              >
                <div className="p-6">
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-2xl font-bold text-gray-900">
                      Feedback Details
                    </h2>
                    <button
                      onClick={() => setShowModal(false)}
                      className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                    >
                      <IoClose size={20} />
                    </button>
                  </div>

                  <div className="space-y-6">
                    {/* User Info */}
                    <div className="flex items-center gap-4">
                      <div className="w-16 h-16 bg-teal-100 rounded-full flex items-center justify-center">
                        <FaUser className="text-teal-600 text-xl" />
                      </div>
                      <div>
                        <h3 className="text-xl font-semibold text-gray-900">
                          {selectedFeedback.userName}
                        </h3>
                        <p className="text-gray-600">
                          {selectedFeedback.venue}
                        </p>
                        <div className="flex items-center gap-2 mt-1">
                          {getRatingStars(selectedFeedback.rating)}
                          <span className="text-sm text-gray-600">
                            ({selectedFeedback.rating}/5)
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Feedback Content */}
                    <div>
                      <h4 className="font-semibold text-gray-900 mb-2">
                        Feedback
                      </h4>
                      <p className="text-gray-700 leading-relaxed bg-gray-50 p-4 rounded-lg">
                        {selectedFeedback.feedback}
                      </p>
                    </div>

                    {/* Response */}
                    {selectedFeedback.response && (
                      <div>
                        <h4 className="font-semibold text-gray-900 mb-2">
                          Your Response
                        </h4>
                        <p className="text-gray-700 leading-relaxed bg-teal-50 p-4 rounded-lg border-l-4 border-teal-500">
                          {selectedFeedback.response}
                        </p>
                      </div>
                    )}

                    {/* Metadata */}
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="font-medium text-gray-700">Date:</span>
                        <p className="text-gray-600">
                          {new Date(selectedFeedback.date).toLocaleDateString()}
                        </p>
                      </div>
                      <div>
                        <span className="font-medium text-gray-700">Time:</span>
                        <p className="text-gray-600">{selectedFeedback.time}</p>
                      </div>
                      <div>
                        <span className="font-medium text-gray-700">
                          User Type:
                        </span>
                        <p className="text-gray-600 capitalize">
                          {selectedFeedback.userType.replace("_", " ")}
                        </p>
                      </div>
                      <div>
                        <span className="font-medium text-gray-700">
                          Status:
                        </span>
                        <span
                          className={`px-2 py-1 rounded-full text-xs font-medium ${
                            selectedFeedback.status === "responded"
                              ? "bg-green-100 text-green-800"
                              : "bg-orange-100 text-orange-800"
                          }`}
                        >
                          {selectedFeedback.status}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default Feedback;
