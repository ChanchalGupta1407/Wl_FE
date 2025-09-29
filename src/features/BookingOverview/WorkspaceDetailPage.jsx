import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, MapPin, Star, Clock, Users, Phone, Mail } from 'lucide-react';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import BookingModal from '../../features/BookingOverview/BookingModal';
import { amenityIcons, reviews, workspaces } from '../../../public/dummydata';
import { Badge } from './ui/badge';

const WorkspaceDetailPage = () => {
  const { id } = useParams();
  const [workspace, setWorkspace] = useState(null);
  const [workspaceReviews, setWorkspaceReviews] = useState([]);
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);

  useEffect(() => {
    const foundWorkspace = workspaces.find((w) => w.id === id);
    setWorkspace(foundWorkspace);
    setWorkspaceReviews(reviews[id] || []);
  }, [id]);

  if (!workspace) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-xl text-gray-600">Workspace not found</div>
          <Link to="/">
            <Button className="mt-4 btn-teal">Back to Listings</Button>
          </Link>
        </div>
      </div>
    );
  }

  const renderStars = (rating) => {
    return (
      <div className="flex items-center gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`w-4 h-4 ${star <= rating ? 'star-filled fill-current' : 'star-empty'}`}
          />
        ))}
      </div>
    );
  };

  const formatHours = (hours) => {
    return hours === '24 hours' ? '24/7' : hours;
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <Link
            to="/"
            className="inline-flex items-center text-teal-primary hover:text-teal-secondary mb-4"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Workspaces
          </Link>

          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Badge className="bg-gray-300 text-black px-6 py-1">{workspace.type}</Badge>
                {workspace.isOpenNow && (
                  <Badge className="bg-green-500 text-white px-4 py-1">
                    <Clock className="w-3 h-3 mr-1" />
                    Open Now
                  </Badge>
                )}
              </div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">{workspace.name}</h1>
              <div className="flex items-center gap-4 text-gray-600">
                <div className="flex items-center gap-1">
                  <MapPin className="w-4 h-4" />
                  <span>{workspace.address}</span>
                </div>
                <div className="flex items-center gap-1">
                  {renderStars(workspace.rating)}
                  <span className="ml-1">({workspace.reviewCount} reviews)</span>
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
                  {workspace.availableSeats} of {workspace.totalSeats} seats available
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
                    src={workspace.images[selectedImageIndex]}
                    alt={workspace.name}
                    className="w-full h-96 object-cover rounded-t-lg"
                  />
                  <div className="absolute bottom-4 left-4 flex gap-2">
                    {workspace.images.map((_, index) => (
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
                  {workspace.images.map((image, index) => (
                    <img
                      key={index}
                      src={image}
                      alt={`${workspace.name} ${index + 1}`}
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

            <Tabs defaultValue="overview" className="w-full">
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
                    <p className="text-gray-700 mb-4 px-6">{workspace.description}</p>

                    <div className="space-y-3">
                      <h4 className="font-semibold text-gray-900 px-6">Key Highlights</h4>
                      <div className="flex flex-wrap gap-2 px-6">
                        {workspace.highlights.map((highlight, index) => (
                          <Badge
                            key={index}
                            variant="outline"
                            className="border-teal-primary/30 text-teal-primary"
                          >
                            {highlight}
                          </Badge>
                        ))}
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
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 px-6">
                      {workspace.amenities.map((amenity, index) => (
                        <div
                          key={index}
                          className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg"
                        >
                          <span className="text-2xl">{amenityIcons[amenity] || '•'}</span>
                          <span className="font-medium">{amenity}</span>
                        </div>
                      ))}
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
                    <div className="space-y-3 px-6">
                      {Object.entries(workspace.openingHours).map(([day, hours]) => (
                        <div
                          key={day}
                          className="flex justify-between items-center py-2 border-b border-gray-100 last:border-0"
                        >
                          <span className="font-medium capitalize">{day}</span>
                          <span className={hours === 'Closed' ? 'text-red-500' : 'text-gray-700'}>
                            {formatHours(hours)}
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
                      <span>Reviews ({workspaceReviews.length})</span>
                      <div className="flex items-center gap-2">
                        {renderStars(workspace.rating)}
                        <span className="text-lg font-bold">{workspace.rating}</span>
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
                                  {review.name.charAt(0)}
                                </div>
                                <div>
                                  <div className="font-medium">{review.name}</div>
                                  <div className="text-sm text-gray-500">{review.date}</div>
                                </div>
                              </div>
                              {renderStars(review.rating)}
                            </div>
                            <p className="text-gray-700">{review.comment}</p>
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

          <div className="space-y-6 ">
            <div className="sticky top-4 space-y-6">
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
                      <span className="font-bold text-teal-primary">
                        {workspace.availableSeats} / {workspace.totalSeats}
                      </span>
                    </div>
                  </div>

                  <Button
                    data-testid="book-workspace-btn"
                    onClick={() => setShowBookingModal(true)}
                    className="w-full bg-teal-500 hover:bg-teal-600 text-white py-6 text-lg font-semibold rounded-lg shadow"
                    disabled={workspace.availableSeats === 0}
                  >
                    {workspace.availableSeats === 0 ? 'Fully Booked' : 'Book Workspace'}
                  </Button>

                  <div className="text-xs text-gray-500 text-center">
                    Free cancellation up to 24 hours before booking
                  </div>
                </CardContent>
              </Card>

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
                    <div>{workspace.address}</div>
                  </div>
                  <Button variant="outline" className="w-full mt-3">
                    Get Directions
                  </Button>
                </CardContent>
              </Card>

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
