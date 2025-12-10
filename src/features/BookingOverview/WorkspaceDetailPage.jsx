import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';

import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import BookingModal from '../../features/BookingOverview/BookingModal';
import { Badge } from './ui/badge';
import { useGetEntityDataByIdQuery } from '../../store/services/bookingApi';
import { toast } from 'react-toastify';
import { setRedirectIntent, clearPostLoginBooking } from '@/store/slices/bookingSlice';
import SEO from '../../components/common/SEO';
import Footer from '../../components/Footer';
import Icon from '../../components/Icon/Icon';
import Button from '../../components/common/Button';


const WorkspaceDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();

  const [showBookingModal, setShowBookingModal] = useState(false);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [showContactModal, setShowContactModal] = useState(false); // add state
  const [prefilledData, setPrefilledData] = useState(null);

  const isAuthenticated = useSelector((s) => s?.auth?.isAuthenticated);
  const userRole = useSelector((s) => s?.auth?.user?.role?.toLowerCase()?.trim());
  const postLoginBooking = useSelector((s) => s?.booking?.postLoginBooking);

  const { data: response, isLoading, isError, error } = useGetEntityDataByIdQuery(id);
  const workspace = response?.data;

  const averageRating = workspace?.mockReview?.rating || 0;
  const totalReviews = workspace?.mockReview?.totalReviews || 0;
  const workspaceReviews = workspace?.mockReview?.reviews || [];

  const totalAvailableSeats = workspace?.totalAvailableSeats || 0;
  const totalSeats = workspace?.totalSeats || 0;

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
      toast.error('Failed to load workspace details');
    }
  }, [isError, error]);

  // Extract prefilled data from navigation state (when reboking)
  useEffect(() => {
    if (location.state?.prefilledData) {
      setPrefilledData(location.state.prefilledData);
    }
  }, [location.state]);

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

  if (isLoading)
    return (
      <div className="fixed inset-0 z-[9999] flex items-center justify-center">
        <img
          className="w-1/2 h-1/2 object-contain"
          src="https://workleisure-restaurant-fe.s3.ap-south-1.amazonaws.com/loadinglogo.gif"
          alt="Loading..."
        />
      </div>
    );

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

  const renderStars = (rating) => {
    const rounded = Math.round(rating || 0);
    return (
      <div className="flex items-center gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <Icon
            key={star}
            name="StarFilled"
            className={`w-7 h-7 ${star <= rounded ? 'fill-yellow-500 text-yellow-500' : 'text-gray-300'
              }`}
          />
        ))}
      </div>
    );
  };

  const workspaceImages = Array.isArray(workspace.images) ? workspace.images : [];
  const workspaceAmenities = Array.isArray(workspace.amenities) ? workspace.amenities : [];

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
    <div>
      <SEO
        title="WorkLeisure | Redefining Remote Work Experience"
        description="WorkLeisure transforms cafes & spaces into work-friendly venues."
        keywords="coworking Jaipur, cafe workspace, WorkLeisure"
        canonical="https://workleisure.in/workspace/:id"
      />

      <div className="">
        <div className="max-w-7xl flex mx-auto px-4 py-4">
          <Button
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 text-[18px] font-medium px-4 py-2 rounded-lg bg-white shadow hover:bg-gray-50 transition"
            variant="teal"
          >
            <span className="flex items-center justify-center">
              <Icon name="LeftArrow" className="w-6 h-6 text-[#20B08E]" />
            </span>
            <span>Back</span>
          </Button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-2 space-y-6">
        <Card>
          <CardContent className="p-0">
            <div className="w-full h-96 rounded-[20px] flex items-center justify-center bg-gray-100 overflow-hidden">
              {workspaceImages[selectedImageIndex] ? (
                <img
                  src={workspaceImages[selectedImageIndex]}
                  alt={workspace.name}
                  className="w-full h-96 object-cover rounded-[20px]"
                />
              ) : (
                <Icon
                  name="ImageGallery"
                  className="w-40 h-40 opacity-40"
                />
              )}
            </div>


            <div className="flex items-center justify-between p-0">
              <div className="absolute mb-40 w-96 px-7 py-3 rounded-tr-3xl rounded-bl-3xl -bottom-[27px]  bg-[#00000080] xl:-bottom-[-63px]">
                <h1 className="text-3xl font-bold text-white mb-2">{workspace.name}</h1>
                <div className="flex items-center gap-1 ">
                  {renderStars(averageRating)}
                  <span className="ml-1 text-white">({totalReviews} reviews)</span>
                </div>
              </div>

              {/* <div className="flex items-center gap-1 text-gray-600">
                <MapPin className="w-4 h-4" />
                <span>{workspaceAddress}</span>
              </div> */}
            </div>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <Tabs defaultValue="overview">
              <TabsList className="grid w-full grid-cols-4">
                <TabsTrigger value="overview">Overview</TabsTrigger>
                <TabsTrigger value="amenities">Amenities</TabsTrigger>
                <TabsTrigger value="hours">Hours</TabsTrigger>
                <TabsTrigger value="reviews">Reviews</TabsTrigger>
              </TabsList>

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
                      <h2 className="font-bold tracking-normal text-[#20B08E] px-6 text-xl">
                        Key Highlights
                      </h2>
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

              <TabsContent value="amenities" className="mt-6">
                <Card className="py-6">
                  <CardHeader>
                    <CardTitle>Available Amenities</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-6 px-6">
                      {workspaceAmenities.length ? (
                        workspaceAmenities.map((amenity, index) => {
                          // Prefer icon if present, otherwise fallback to image or default
                          const iconName = amenity.icon;
                          const imageUrl =
                            amenity?.imageUrl ||
                            amenity?.image ||
                            'https://cdn-icons-png.flaticon.com/512/565/565547.png';

                          return (
                            <div key={index} className="flex flex-col items-center text-center">
                              <div className="w-12 h-12 flex items-center justify-center rounded-xl border border-[#1DBA8E] shadow-sm">
                                {iconName ? (
                                  <Icon
                                    name={iconName}
                                    className="w-8 h-8 text-white"
                                  />
                                ) : (
                                  <img
                                    src={imageUrl}
                                    alt={amenity?.value || amenity?.name || 'Amenity'}
                                    className="w-6 h-6 object-contain filter brightness-0 invert"
                                    onError={(e) =>
                                    (e.currentTarget.src =
                                      'https://cdn-icons-png.flaticon.com/512/565/565547.png')
                                    }
                                  />
                                )}
                              </div>
                              <p className="mt-2 text-sm font-medium text-gray-700">
                                {amenity?.value || amenity?.name || `Amenity ${index + 1}`}
                              </p>
                            </div>
                          );
                        })
                      ) : (
                        <p className="text-gray-500 text-center py-4 col-span-4">
                          No amenities listed.
                        </p>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="hours" className="mt-6">
                <Card className="py-6">
                  <CardHeader>
                    <CardTitle>Opening Hours</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-6 px-6">
                      {Object.entries(workspace.weeklyAvailability || {}).map(([day, hours]) => (
                        <div
                          key={day}
                          className="flex justify-between items-center py-2 border-b border-teal-300 last:border-0"
                        >
                          <span className="font-semibold capitalize">{day}</span>
                          <span
                            className={
                              hours.status === 'Closed' ? 'text-red-500' : 'text-[#20B08E] '
                            }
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
                    {workspaceReviews.length ? (
                      workspaceReviews.map((review) => (
                        <div key={review.id} className="border-b pb-4 last:border-0">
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
                                  {new Date(review.createdAt).toLocaleDateString()}
                                </div>
                              </div>
                            </div>
                            {renderStars(review.ratings?.overall || review.ratings)}
                          </div>
                          <p className="text-gray-700">{review.feedbackText}</p>
                        </div>
                      ))
                    ) : (
                      <p className="text-gray-500 ml-6">No reviews yet. Be the first to review!</p>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>

          <div className="space-y-6 sticky top-4 h-fit">
            <Card className="py-2 mt-16">
              <CardHeader>
                <CardTitle className="mb-1">Book This Space</CardTitle>
                <div className="">
                  <div className="text-2xl font-bold mb-2">₹{workspace.pricePerHour}/hour</div>
                  <div className="text-sm text-gray-500">
                    ₹{workspace.pricePerDay}/day • ₹{workspace.pricePerMonth}/month
                  </div>
                </div>
              </CardHeader>

              <CardContent className="space-y-6 px-6 mb-2">
                <div className="p-3 bg-teal-light rounded-lg">
                  <div className="flex items-center justify-between text-sm">
                    <span>Available Seats:</span>
                    <span
                      className={
                        totalAvailableSeats ? 'text-teal-600 font-bold' : 'text-red-500 font-bold'
                      }
                    >
                      {totalAvailableSeats} / {totalSeats}
                    </span>
                  </div>
                </div>

                <Button
                  onClick={handleBookClick}
                  className="w-full bg-[#20B08E] text-white py-6 text-lg font-semibold rounded-lg shadow"
                  disabled={!totalAvailableSeats}
                >
                  {totalAvailableSeats ? 'Book Workspace' : 'Fully Booked'}
                </Button>

                <div className="text-xs text-gray-500 text-center">
                  Free cancellation up to 24 hours before booking
                </div>
              </CardContent>
            </Card>

            <Card
              className="mt-16"
              style={{
                border: '1.5px solid #20B08E',
                borderRadius: '20px',
                boxShadow: 'none',
              }}
            >
              <CardHeader>
                <CardTitle className="text-[#20B08E] text-2xl font-semibold mb-2">
                  Contact Host
                </CardTitle>
              </CardHeader>
              <div className="flex items-center gap-2 px-8 mb-4">
                <Icon name="MapPin" className="w-12 h-12 text-[#20B08E]" />
                <span className="text-gray-700 text-base">{workspaceAddress}</span>
              </div>
              <CardContent className="flex flex-col items-center px-8 pb-8">
                <Button
                  className="flex items-center justify-center rounded-[20px] py-2 px-5 w-full max-w-xs bg-[#20B08E] hover:bg-[#17997A] text-white text-lg font-semibold shadow-none"
                  style={{
                    boxShadow: 'none',
                  }}
                  onClick={() => setShowContactModal(true)}
                >
                  <span className="flex items-center justify-center w-8 h-8 rounded-full bg-white/20 mr-2">
                    <Icon name="PhoneNumberWhite" className="w-5 h-5" />
                  </span>
                  <span className="font-medium">Call Host</span>
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
      <div className="mt-4">
        <Footer />
      </div>
      {showContactModal && (
        <div className="fixed inset-0 z-[99999] flex items-center justify-center pointer-events-none">
          <div className="absolute pointer-events-auto bg-white rounded-xl shadow-lg p-4 flex flex-col items-center"
            style={{
              minWidth: '260px',
              top: '20%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              border: '1.5px solid #20B08E'
            }}
          >
            <Icon name="PhoneNumber" className="w-8 h-8 text-[#20B08E] mb-2" />
            <div className="text-base font-bold text-[#20B08E] mb-1">Call Host</div>
            <div className="text-lg font-medium mb-3">+91 7877531410</div>
            <Button
              className="bg-[#20B08E] hover:bg-[#17997A] text-white rounded-lg px-4 py-1 font-semibold text-sm"
              onClick={() => setShowContactModal(false)}
            >
              Close
            </Button>
          </div>
        </div>
      )}
      {showBookingModal && (
        <BookingModal workspace={workspace} onClose={() => setShowBookingModal(false)} prefilledData={prefilledData} />
      )}
    </div>
  );
};

export default WorkspaceDetailPage;
