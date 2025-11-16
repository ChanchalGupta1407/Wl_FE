import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { MapPin, Clock, Users, Phone, Mail, Star } from 'lucide-react';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import BookingModal from '../../features/BookingOverview/BookingModal';
import { Badge } from './ui/badge';
import { useGetEntityDataByIdQuery } from '../../store/services/bookingApi';
import { toast } from 'react-toastify';
import { setRedirectIntent, clearPostLoginBooking } from '@/store/slices/bookingSlice';
import SEO from '../../components/common/SEO';

const WorkspaceDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [showBookingModal, setShowBookingModal] = useState(false);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);

  const isAuthenticated = useSelector((s) => s?.auth?.isAuthenticated);
  const userRole = useSelector((s) => s?.auth?.user?.role?.toLowerCase()?.trim());
  const postLoginBooking = useSelector((s) => s?.booking?.postLoginBooking);

  // Fetch workspace data using the API
  const { data: response, isLoading, isError, error } = useGetEntityDataByIdQuery(id);

  const workspace = response?.data;

  //Using backend-provided rating and reviews directly
  const averageRating = workspace?.mockReview?.rating || 0;
  const totalReviews = workspace?.mockReview?.totalReviews || 0;
  const workspaceReviews = workspace?.mockReview?.reviews || [];
  // Calculate total available seats from tables
  const totalAvailableSeats = workspace?.totalAvailableSeats || 0;
  const totalSeats = workspace?.totalSeats || 0;
  const pricePerHour = workspace?.pricePerHour ?? 0;

  //address for display
  const workspaceAddress = workspace?.address
    ? [
        workspace.address.street,
        workspace.address.city,
        workspace.address.state,
        workspace.address.pincode,
        workspace.address.country,
      ]
        .filter(Boolean)
        .join(', ')
    : 'Address not available';

  useEffect(() => {
    if (isError) {
      console.error('Error fetching workspace:', error);
      toast.error('Failed to load workspace details');
    }
  }, [isError, error]);

  useEffect(() => {
    if (
      isAuthenticated &&
      userRole === 'professional' &&
      postLoginBooking?.openBooking &&
      postLoginBooking?.workspaceId &&
      workspace?._id &&
      String(postLoginBooking.workspaceId) === String(workspace._id)
    ) {
      setShowBookingModal(true);
      dispatch(clearPostLoginBooking());
    }
  }, [isAuthenticated, userRole, workspace?._id, postLoginBooking, dispatch]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-teal-500"></div>
      </div>
    );
  }

  if (isError || !workspace) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-xl text-gray-600">
            {error?.data?.message || 'Failed to load workspace details'}
          </div>
          <div className="mt-4 space-x-3">
            <Button onClick={() => navigate(0)} className="btn-teal">
              Try Again
            </Button>
            <Button variant="outline" onClick={() => navigate('/')} className="ml-2">
              Back to Home
            </Button>
          </div>
        </div>
      </div>
    );
  }

  //Render Stars with proper rating
  const renderStars = (rating) => {
    const ratingValue = typeof rating === 'number' ? rating : 0;
    const rounded = Math.round(ratingValue);
    return (
      <div className="flex items-center gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`w-4 h-4 ${
              star <= rounded ? 'fill-yellow-500 text-yellow-500' : 'text-gray-300'
            }`}
          />
        ))}
      </div>
    );
  };

  const formatHours = (hours) => {
    if (!hours) return 'N/A';
    return hours === '24 hours' ? '24/7' : hours;
  };

  const workspaceType = workspace.type || 'Workspace';
  const workspaceName = workspace.name || 'Unnamed Workspace';
  const workspaceImages = Array.isArray(workspace.images) ? workspace.images : [];
  const workspaceAmenities = Array.isArray(workspace.amenities) ? workspace.amenities : [];
  const workspaceSpacetypes = Array.isArray(workspace.spacetypes) ? workspace.spacetypes : [];
  const openingTime = workspace.opening_time || '9:00 AM';
  const closingTime = workspace.closing_time || '6:00 PM';
  const isOpenNow = workspace.isOpenNow || false;

  const handleBookClick = () => {
    if (!isAuthenticated) {
      dispatch(
        setRedirectIntent({
          path: `/booking/dashboard`,
          openBooking: true,
          workspaceId: workspace._id,
          fallback: `/booking/dashboard`,
        }),
      );
      navigate('/signin');
      return;
    }

    if (userRole !== 'professional') {
      toast.error('Booking is only available for Professional accounts.');
      return;
    }

    setShowBookingModal(true);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <SEO
        title="WorkLeisure | Redefining Remote Work Experience"
        description="WorkLeisure transforms cafes & spaces into work-friendly venues. High-speed Wi-Fi, comfort & community for remote professionals in Jaipur."
        keywords="coworking Jaipur, cafe workspace, WorkLeisure, remote work cafes, work from cafe Jaipur"
        canonical="https://workleisure.in/workspace/:id"
      />
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <Button
            onClick={() => navigate(-1)}
            className="flex items-center text-gray-600 hover:text-gray-900"
          >
            <svg className="w-5 h-5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M10 19l-7-7m0 0l7-7m-7 7h18"
              />
            </svg>
            Back to Workspaces
          </Button>

          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mt-4">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Badge className="bg-gray-300 text-black px-6 py-1">{workspaceType}</Badge>
                {isOpenNow && (
                  <Badge className="bg-green-500 text-white px-4 py-1">
                    <Clock className="w-3 h-3 mr-1" />
                    Open Now
                  </Badge>
                )}
              </div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">{workspaceName}</h1>
              <div className="flex items-center gap-4 text-gray-600">
                <div className="flex items-center gap-1">
                  <MapPin className="w-4 h-4 flex-shrink-0" />
                  <span className="truncate">{workspaceAddress}</span>
                </div>
                <div className="flex items-center gap-1">
                  {renderStars(averageRating)}
                  <span className="ml-1">({totalReviews} reviews)</span>
                </div>
              </div>
            </div>

            <div className="text-right">
              <div className="text-3xl font-bold text-teal-primary mb-1">
                ₹{workspace.pricePerHour}/hr
              </div>
              <div className="text-sm text-gray-500">
                Daily: ₹{workspace.pricePerDay} • Monthly: ₹{workspace.pricePerMonth}
              </div>
              <div className="flex items-center justify-end gap-2 mt-2 text-sm">
                <Users className="w-4 h-4 text-gray-500" />
                <span className="text-gray-600">
                  {totalAvailableSeats} of {totalSeats} seats available
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardContent className="p-0">
                <div className="relative">
                  <img
                    src={workspaceImages[selectedImageIndex]}
                    alt={workspaceName}
                    className="w-full h-96 object-cover rounded-t-lg"
                  />
                  <div className="absolute bottom-4 left-4 flex gap-2">
                    {workspaceImages.map((_, index) => (
                      <button
                        key={index}
                        data-testid={`image-thumbnail-${index}`}
                        onClick={() => setSelectedImageIndex(index)}
                        className={`w-3 h-3 rounded-full ${
                          selectedImageIndex === index ? 'bg-white' : 'bg-white'
                        }`}
                      />
                    ))}
                  </div>
                </div>
                <div className="flex gap-2 p-4 overflow-x-auto">
                  {workspaceImages.map((image, index) => (
                    <img
                      key={index}
                      src={image}
                      alt={`${workspaceName} ${index + 1}`}
                      onClick={() => setSelectedImageIndex(index)}
                      className={`w-20 h-20 object-cover rounded cursor-pointer ${
                        selectedImageIndex === index
                          ? 'ring-2 ring-teal-primary'
                          : 'hover:opacity-75'
                      }`}
                    />
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Tabs for Overview, Amenities, Hours, Reviews */}
            <Tabs defaultValue="overview" className="w-full">
              {/* Tabs triggers */}
              <TabsList className="grid w-full grid-cols-4">
                <TabsTrigger value="overview">Overview</TabsTrigger>
                <TabsTrigger value="amenities">Amenities</TabsTrigger>
                <TabsTrigger value="hours">Hours</TabsTrigger>
                <TabsTrigger value="reviews">Reviews</TabsTrigger>
              </TabsList>

              {/* Overview Content */}
              <TabsContent value="overview" className="mt-6">
                <Card className="py-6">
                  <CardHeader>
                    <CardTitle>About This Space</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-gray-700 mb-4 px-6">
                      {workspace.description || 'No description available for this workspace.'}
                    </p>
                    <div className="space-y-3">
                      <h2 className="font-semibold text-gray-900 px-6 text-xl">Key Highlights</h2>
                      <div className="flex flex-wrap gap-2 px-6">
                        {workspace.keyHighlights?.length > 0 ? (
                          workspace.keyHighlights.map((highlight, index) => (
                            <Badge
                              key={index}
                              variant="outline"
                              className="border-teal-primary/30 text-teal-primary"
                            >
                              {highlight.name || highlight.title || `Highlight ${index + 1}`}
                            </Badge>
                          ))
                        ) : (
                          <p className="text-gray-500">No highlights available</p>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Amenities Content */}
              <TabsContent value="amenities" className="mt-6">
                <Card className="py-6">
                  <CardHeader>
                    <CardTitle>Available Amenities</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 px-6">
                      {workspaceAmenities.length > 0 ? (
                        workspaceAmenities.map((amenity, index) => {
                          const amenityName =
                            amenity.title || amenity.name || `Amenity ${index + 1}`;
                          return (
                            <div
                              key={index}
                              className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg"
                            >
                              {amenity.logo ? (
                                <img
                                  src={amenity.logo}
                                  alt={amenityName}
                                  className="w-6 h-6 object-contain"
                                />
                              ) : (
                                <span className="text-2xl">•</span>
                              )}
                              <span className="font-medium">{amenityName}</span>
                            </div>
                          );
                        })
                      ) : (
                        <div className="col-span-2">
                          <p className="text-gray-500 text-center py-4">
                            No amenities listed for this workspace.
                          </p>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Opening Hours */}
              <TabsContent value="hours" className="mt-6">
                <Card className="py-6">
                  <CardHeader>
                    <CardTitle>Opening Hours</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3 px-6">
                      {Object.entries(workspace.weeklyAvailability || {}).map(([day, hours]) => (
                        <div
                          key={day}
                          className="flex justify-between items-center py-2 border-b border-gray-100 last:border-0"
                        >
                          <span className="font-medium capitalize">{day}</span>
                          <span
                            className={hours.status === 'Closed' ? 'text-red-500' : 'text-gray-700'}
                          >
                            {hours.status === 'Closed'
                              ? 'Closed'
                              : `${hours.open} - ${hours.close}`}
                          </span>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Reviews */}
              <TabsContent value="reviews" className="mt-6">
                <Card className="py-6">
                  <CardHeader>
                    <CardTitle className="flex items-center justify-between">
                      <span>Reviews ({totalReviews})</span>
                      <div className="flex items-center gap-2">
                        {renderStars(averageRating)}
                        <span className="text-lg font-bold">{averageRating}</span>
                      </div>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4 px-6">
                      {workspaceReviews.length > 0 ? (
                        workspaceReviews.map((review) => (
                          <div
                            key={review.id}
                            className="border-b border-gray-100 last:border-0 pb-4 last:pb-0"
                          >
                            <div className="flex items-center justify-between mb-2">
                              <div className="flex items-center gap-3">
                                <div className="w-10 h-10 bg-teal-primary rounded-full flex items-center justify-center text-white font-bold">
                                  {review.userId?.name?.charAt(0) || 'A'}
                                </div>
                                <div>
                                  <div className="font-medium">
                                    {review.userId?.name || 'Anonymous'}
                                  </div>
                                  <div className="text-sm text-gray-500">
                                    {new Date(review.createdAt).toLocaleDateString('en-US', {
                                      year: 'numeric',
                                      month: 'short',
                                      day: 'numeric',
                                    })}
                                  </div>
                                </div>
                              </div>
                              {renderStars(review.ratings?.overall || review.ratings)}
                            </div>
                            <p className="text-gray-700">{review.feedbackText}</p>
                          </div>
                        ))
                      ) : (
                        <p className="text-gray-500">No reviews yet. Be the first to review!</p>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            <div className="sticky top-4 space-y-6">
              {/* Booking Card */}
              <Card className="px-6 py-6">
                <CardHeader>
                  <CardTitle className="text-center">Book This Space</CardTitle>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-teal-primary mb-1">
                      ₹{workspace.pricePerHour}/hour
                    </div>
                    <div className="text-sm text-gray-500">
                      ₹{workspace.pricePerDay}/day • ₹{workspace.pricePerMonth}/month
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="p-3 bg-teal-light rounded-lg">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-700">Available Seats:</span>
                      <div className="font-bold">
                        {totalAvailableSeats > 0 ? (
                          <span className="text-teal-600">
                            {totalAvailableSeats} / {totalSeats}
                          </span>
                        ) : (
                          <span className="text-red-500">No seats available</span>
                        )}
                      </div>
                    </div>
                  </div>

                  <Button
                    data-testid="book-workspace-btn"
                    onClick={handleBookClick}
                    className="w-full bg-teal-500 hover:bg-teal-600 text-white py-6 text-lg font-semibold rounded-lg shadow"
                    disabled={totalAvailableSeats === 0}
                  >
                    {totalAvailableSeats === 0 ? 'Fully Booked' : 'Book Workspace'}
                  </Button>

                  <div className="text-xs text-gray-500 text-center">
                    Free cancellation up to 24 hours before booking
                  </div>
                </CardContent>
              </Card>

              {/* Location Card */}
              <Card>
                <CardHeader>
                  <CardTitle>Location</CardTitle>
                </CardHeader>
                <CardContent className="px-6 py-6">
                  <div className="bg-gray-200 h-48 rounded-lg flex items-center justify-center mb-4">
                    <div className="text-center text-gray-600">
                      <MapPin className="w-8 h-8 mx-auto mb-2" />
                      <div className="text-sm">Interactive Map</div>
                      <div className="text-xs text-gray-500">Google Maps Integration</div>
                    </div>
                  </div>
                  <div className="text-sm text-gray-700">
                    <div className="font-medium mb-1">{workspace.name}</div>
                    <div>{workspaceAddress}</div>
                  </div>
                </CardContent>
              </Card>

              {/* Contact Host */}
              <Card>
                <CardHeader>
                  <CardTitle>Contact Host</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 px-6 py-6">
                  <Button variant="outline" className="w-full">
                    <Phone className="w-4 h-4 mr-2" />
                    Call Host
                  </Button>
                  <Button variant="outline" className="w-full justify-start">
                    <Mail className="w-4 h-4 mr-2" />
                    Send Message
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>

      {showBookingModal && (
        <BookingModal workspace={workspace} onClose={() => setShowBookingModal(false)} />
      )}
    </div>
  );
};

export default WorkspaceDetailPage;
