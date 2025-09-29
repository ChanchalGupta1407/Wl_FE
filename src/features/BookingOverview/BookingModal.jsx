import React, { useState } from 'react';
import { X, Users, Clock, Calendar, CreditCard, Check, MapPin, Mail } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from './ui/dialog';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { RadioGroup, RadioGroupItem } from './ui/radio-group';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Calendar as CalendarComponent } from './ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from './ui/popover';
import { format } from 'date-fns';
import { toast } from 'react-toastify';

const BookingModal = ({ workspace, isOpen, onClose }) => {
  const [currentStep, setCurrentStep] = useState(1);
  const [bookingData, setBookingData] = useState({
    bookingType: '',
    seats: 1,
    durationType: '',
    date: null,
    startTime: '',
    endTime: '',
    duration: 1,
    contactInfo: {
      name: '',
      email: '',
      phone: '',
    },
    paymentMethod: '',
    specialRequests: '',
  });

  const steps = [
    { id: 1, title: 'Booking Type', icon: Users },
    { id: 2, title: 'Duration & Seats', icon: Clock },
    { id: 3, title: 'Date & Time', icon: Calendar },
    { id: 4, title: 'Contact Info', icon: Mail },
    { id: 5, title: 'Payment', icon: CreditCard },
    { id: 6, title: 'Confirmation', icon: Check },
  ];

  const timeSlots = [
    '09:00',
    '10:00',
    '11:00',
    '12:00',
    '13:00',
    '14:00',
    '15:00',
    '16:00',
    '17:00',
    '18:00',
    '19:00',
    '20:00',
  ];

  const calculateTotal = () => {
    if (!workspace) return 0;

    let basePrice = 0;
    switch (bookingData.durationType) {
      case 'hourly':
        basePrice = workspace.pricePerHour * bookingData.duration;
        break;
      case 'daily':
        basePrice = workspace.pricePerDay * bookingData.duration;
        break;
      case 'monthly':
        basePrice = workspace.pricePerMonth * bookingData.duration;
        break;
      default:
        basePrice = 0;
    }

    return (basePrice * bookingData.seats).toLocaleString('en-IN');
  };

  const handleNext = () => {
    if (validateCurrentStep()) {
      setCurrentStep((prev) => Math.min(prev + 1, steps.length));
    }
  };

  const handlePrevious = () => {
    setCurrentStep((prev) => Math.max(prev - 1, 1));
  };

  const validateCurrentStep = () => {
    switch (currentStep) {
      case 1:
        if (!bookingData.bookingType) {
          toast.error('Please select a booking type');
          return false;
        }
        break;
      case 2:
        if (!bookingData.durationType || bookingData.seats < 1) {
          toast.error('Please select duration type and number of seats');
          return false;
        }
        break;
      case 3:
        if (
          !bookingData.date ||
          !bookingData.startTime ||
          (bookingData.durationType === 'hourly' && !bookingData.endTime)
        ) {
          toast.error('Please select date and time');
          return false;
        }
        break;
      case 4:
        // eslint-disable-next-line no-case-declarations
        const { name, email, phone } = bookingData.contactInfo;
        if (!name || !email || !phone) {
          toast.error('Please fill in all contact information');
          return false;
        }
        break;
      case 5:
        if (!bookingData.paymentMethod) {
          toast.error('Please select a payment method');
          return false;
        }
        break;
    }
    return true;
  };

  const handleBookingSubmit = () => {
    toast.success('Booking confirmed! Check your email for details.');
    setTimeout(() => {
      onClose();
      setCurrentStep(1);
      setBookingData({
        bookingType: '',
        seats: 1,
        durationType: '',
        date: null,
        startTime: '',
        endTime: '',
        duration: 1,
        contactInfo: { name: '', email: '', phone: '' },
        paymentMethod: '',
        specialRequests: '',
      });
    }, 2000);
  };

  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return (
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">What type of booking do you need?</h3>
            <RadioGroup
              value={bookingData.bookingType}
              onValueChange={(value) => setBookingData((prev) => ({ ...prev, bookingType: value }))}
            >
              <div className="space-y-3">
                <div
                  className="flex items-center space-x-3 p-4 border rounded-lg hover:bg-gray-50 cursor-pointer"
                  onClick={() => setBookingData((prev) => ({ ...prev, bookingType: 'individual' }))}
                >
                  <RadioGroupItem
                    data-testid="individual-booking"
                    value="individual"
                    id="individual"
                  />
                  <label htmlFor="individual" className="flex-1 cursor-pointer">
                    <div className="font-medium">Individual Booking</div>
                    <div className="text-sm text-gray-500">
                      Perfect for solo work or personal use
                    </div>
                  </label>
                </div>
                <div
                  className="flex items-center space-x-3 p-4 border rounded-lg hover:bg-gray-50 cursor-pointer"
                  onClick={() => setBookingData((prev) => ({ ...prev, bookingType: 'team' }))}
                >
                  <RadioGroupItem data-testid="team-booking" value="team" id="team" />
                  <label htmlFor="team" className="flex-1 cursor-pointer">
                    <div className="font-medium">Team Booking</div>
                    <div className="text-sm text-gray-500">
                      For groups, meetings, or collaborative work
                    </div>
                  </label>
                </div>
              </div>
            </RadioGroup>
          </div>
        );

      case 2:
        return (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-semibold mb-4">Duration and Seats</h3>

              <div className="space-y-4">
                <div>
                  <Label>Booking Duration Type</Label>
                  <RadioGroup
                    value={bookingData.durationType}
                    onValueChange={(value) =>
                      setBookingData((prev) => ({ ...prev, durationType: value }))
                    }
                    className="mt-2"
                  >
                    <div className="grid grid-cols-3 gap-3">
                      <div
                        className="border rounded-lg p-3 hover:bg-gray-50 cursor-pointer"
                        onClick={() =>
                          setBookingData((prev) => ({ ...prev, durationType: 'hourly' }))
                        }
                      >
                        <RadioGroupItem
                          data-testid="hourly-booking"
                          value="hourly"
                          id="hourly"
                          className="sr-only"
                        />
                        <label htmlFor="hourly" className="cursor-pointer block text-center">
                          <Clock className="w-6 h-6 mx-auto mb-2 text-teal-primary" />
                          <div className="font-medium">Hourly</div>
                          <div className="text-sm text-teal-primary font-bold">
                            ₹{workspace?.pricePerHour}/hr
                          </div>
                        </label>
                      </div>
                      <div
                        className="border rounded-lg p-3 hover:bg-gray-50 cursor-pointer"
                        onClick={() =>
                          setBookingData((prev) => ({ ...prev, durationType: 'daily' }))
                        }
                      >
                        <RadioGroupItem
                          data-testid="daily-booking"
                          value="daily"
                          id="daily"
                          className="sr-only"
                        />
                        <label htmlFor="daily" className="cursor-pointer block text-center">
                          <Calendar className="w-6 h-6 mx-auto mb-2 text-teal-primary" />
                          <div className="font-medium">Daily</div>
                          <div className="text-sm text-teal-primary font-bold">
                            ₹{workspace?.pricePerDay}/day
                          </div>
                        </label>
                      </div>
                      <div
                        className="border rounded-lg p-3 hover:bg-gray-50 cursor-pointer"
                        onClick={() =>
                          setBookingData((prev) => ({ ...prev, durationType: 'monthly' }))
                        }
                      >
                        <RadioGroupItem
                          data-testid="monthly-booking"
                          value="monthly"
                          id="monthly"
                          className="sr-only"
                        />
                        <label htmlFor="monthly" className="cursor-pointer block text-center">
                          <Users className="w-6 h-6 mx-auto mb-2 text-teal-primary" />
                          <div className="font-medium">Monthly</div>
                          <div className="text-sm text-teal-primary font-bold">
                            ₹{workspace?.pricePerMonth}/mo
                          </div>
                        </label>
                      </div>
                    </div>
                  </RadioGroup>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Number of Seats</Label>
                    <Select
                      value={bookingData.seats.toString()}
                      onValueChange={(value) =>
                        setBookingData((prev) => ({ ...prev, seats: parseInt(value) }))
                      }
                    >
                      <SelectTrigger data-testid="seats-select">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {[...Array(Math.min(workspace?.availableSeats || 1, 10))].map((_, i) => (
                          <SelectItem key={i + 1} value={(i + 1).toString()}>
                            {i + 1} seat{i + 1 > 1 ? 's' : ''}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {bookingData.durationType && (
                    <div>
                      <Label>
                        Duration (
                        {bookingData.durationType === 'hourly'
                          ? 'hours'
                          : bookingData.durationType === 'daily'
                            ? 'days'
                            : 'months'}
                        )
                      </Label>
                      <Select
                        value={bookingData.duration.toString()}
                        onValueChange={(value) =>
                          setBookingData((prev) => ({ ...prev, duration: parseInt(value) }))
                        }
                      >
                        <SelectTrigger data-testid="duration-select">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {bookingData.durationType === 'hourly' &&
                            [...Array(8)].map((_, i) => (
                              <SelectItem key={i + 1} value={(i + 1).toString()}>
                                {i + 1} hour{i + 1 > 1 ? 's' : ''}
                              </SelectItem>
                            ))}
                          {bookingData.durationType === 'daily' &&
                            [...Array(30)].map((_, i) => (
                              <SelectItem key={i + 1} value={(i + 1).toString()}>
                                {i + 1} day{i + 1 > 1 ? 's' : ''}
                              </SelectItem>
                            ))}
                          {bookingData.durationType === 'monthly' &&
                            [...Array(12)].map((_, i) => (
                              <SelectItem key={i + 1} value={(i + 1).toString()}>
                                {i + 1} month{i + 1 > 1 ? 's' : ''}
                              </SelectItem>
                            ))}
                        </SelectContent>
                      </Select>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        );

      case 3:
        return (
          <div className="space-y-6">
            <h3 className="text-lg font-semibold">Select Date and Time</h3>

            <div>
              <Label>Date</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    data-testid="date-picker"
                    variant="outline"
                    className="w-full justify-start text-left font-normal mt-2"
                  >
                    <Calendar className="mr-2 h-4 w-4" />
                    {bookingData.date ? format(bookingData.date, 'PPP') : 'Pick a date'}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <CalendarComponent
                    mode="single"
                    selected={bookingData.date}
                    onSelect={(date) => setBookingData((prev) => ({ ...prev, date }))}
                    disabled={(date) => date < new Date(new Date().toDateString())}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Start Time</Label>
                <Select
                  value={bookingData.startTime}
                  onValueChange={(value) =>
                    setBookingData((prev) => ({ ...prev, startTime: value }))
                  }
                >
                  <SelectTrigger data-testid="start-time-select" className="mt-2">
                    <SelectValue placeholder="Select time" />
                  </SelectTrigger>
                  <SelectContent>
                    {timeSlots.map((time) => (
                      <SelectItem key={time} value={time}>
                        {time}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {bookingData.durationType === 'hourly' && (
                <div>
                  <Label>End Time</Label>
                  <Select
                    value={bookingData.endTime}
                    onValueChange={(value) =>
                      setBookingData((prev) => ({ ...prev, endTime: value }))
                    }
                  >
                    <SelectTrigger data-testid="end-time-select" className="mt-2">
                      <SelectValue placeholder="Select time" />
                    </SelectTrigger>
                    <SelectContent>
                      {timeSlots
                        .filter((time) => time > bookingData.startTime)
                        .map((time) => (
                          <SelectItem key={time} value={time}>
                            {time}
                          </SelectItem>
                        ))}
                    </SelectContent>
                  </Select>
                </div>
              )}
            </div>
          </div>
        );

      case 4:
        return (
          <div className="space-y-6">
            <h3 className="text-lg font-semibold">Contact Information</h3>

            <div className="space-y-4">
              <div>
                <Label>Full Name</Label>
                <Input
                  data-testid="contact-name"
                  value={bookingData.contactInfo.name}
                  onChange={(e) =>
                    setBookingData((prev) => ({
                      ...prev,
                      contactInfo: { ...prev.contactInfo, name: e.target.value },
                    }))
                  }
                  placeholder="Enter your full name"
                  className="mt-1"
                />
              </div>

              <div>
                <Label>Email Address</Label>
                <Input
                  data-testid="contact-email"
                  type="email"
                  value={bookingData.contactInfo.email}
                  onChange={(e) =>
                    setBookingData((prev) => ({
                      ...prev,
                      contactInfo: { ...prev.contactInfo, email: e.target.value },
                    }))
                  }
                  placeholder="Enter your email address"
                  className="mt-1"
                />
              </div>

              <div>
                <Label>Phone Number</Label>
                <Input
                  data-testid="contact-phone"
                  value={bookingData.contactInfo.phone}
                  onChange={(e) =>
                    setBookingData((prev) => ({
                      ...prev,
                      contactInfo: { ...prev.contactInfo, phone: e.target.value },
                    }))
                  }
                  placeholder="Enter your phone number"
                  className="mt-1"
                />
              </div>

              <div>
                <Label>Special Requests (Optional)</Label>
                <textarea
                  data-testid="special-requests"
                  value={bookingData.specialRequests}
                  onChange={(e) =>
                    setBookingData((prev) => ({ ...prev, specialRequests: e.target.value }))
                  }
                  placeholder="Any special requirements or requests..."
                  className="w-full mt-1 p-2 border rounded-md resize-none h-20"
                />
              </div>
            </div>
          </div>
        );

      case 5:
        return (
          <div className="space-y-6">
            <h3 className="text-lg font-semibold">Payment Information</h3>

            <div className="bg-gray-50 p-4 rounded-lg">
              <h4 className="font-medium mb-3">Booking Summary</h4>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span>Space:</span>
                  <span>{workspace?.name}</span>
                </div>
                <div className="flex justify-between">
                  <span>Type:</span>
                  <span className="capitalize">{bookingData.bookingType}</span>
                </div>
                <div className="flex justify-between">
                  <span>Seats:</span>
                  <span>{bookingData.seats}</span>
                </div>
                <div className="flex justify-between">
                  <span>Duration:</span>
                  <span>
                    {bookingData.duration} {bookingData.durationType?.replace('ly', '')}(s)
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Date:</span>
                  <span>{bookingData.date ? format(bookingData.date, 'MMM d, yyyy') : ''}</span>
                </div>
                <div className="flex justify-between">
                  <span>Time:</span>
                  <span>
                    {bookingData.startTime} {bookingData.endTime && `- ${bookingData.endTime}`}
                  </span>
                </div>
                <div className="border-t pt-2 mt-2">
                  <div className="flex justify-between font-bold text-lg text-teal-primary">
                    <span>Total:</span>
                    <span>₹{calculateTotal()}</span>
                  </div>
                </div>
              </div>
            </div>

            <div>
              <Label>Payment Method</Label>
              <RadioGroup
                value={bookingData.paymentMethod}
                onValueChange={(value) =>
                  setBookingData((prev) => ({ ...prev, paymentMethod: value }))
                }
                className="mt-2"
              >
                <div className="space-y-3">
                  <div className="flex items-center space-x-3 p-3 border rounded-lg hover:bg-gray-50">
                    <RadioGroupItem
                      data-testid="credit-card-payment"
                      value="credit-card"
                      id="credit-card"
                    />
                    <label htmlFor="credit-card" className="flex-1 cursor-pointer">
                      <div className="flex items-center gap-2">
                        <CreditCard className="w-5 h-5" />
                        <span className="font-medium">Credit/Debit Card</span>
                      </div>
                      <div className="text-sm text-gray-500">
                        Visa, Mastercard, American Express
                      </div>
                    </label>
                  </div>
                  <div className="flex items-center space-x-3 p-3 border rounded-lg hover:bg-gray-50">
                    <RadioGroupItem data-testid="paypal-payment" value="paypal" id="paypal" />
                    <label htmlFor="paypal" className="flex-1 cursor-pointer">
                      <div className="font-medium">PayPal</div>
                      <div className="text-sm text-gray-500">Pay with your PayPal account</div>
                    </label>
                  </div>
                  <div className="flex items-center space-x-3 p-3 border rounded-lg hover:bg-gray-50">
                    <RadioGroupItem
                      data-testid="apple-pay-payment"
                      value="apple-pay"
                      id="apple-pay"
                    />
                    <label htmlFor="apple-pay" className="flex-1 cursor-pointer">
                      <div className="font-medium">Apple Pay</div>
                      <div className="text-sm text-gray-500">Touch ID or Face ID</div>
                    </label>
                  </div>
                </div>
              </RadioGroup>
            </div>
          </div>
        );

      case 6:
        return (
          <div className="text-center space-y-6">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto">
              <Check className="w-8 h-8 text-green-600" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-green-600">Booking Confirmed!</h3>
              <p className="text-gray-600 mt-2">
                Your workspace has been successfully booked. A confirmation email has been sent to{' '}
                {bookingData.contactInfo.email}
              </p>
            </div>

            <Card className="text-left">
              <CardHeader>
                <CardTitle className="text-lg">Booking Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center gap-3">
                  <MapPin className="w-5 h-5 text-teal-primary" />
                  <div>
                    <div className="font-medium">{workspace?.name}</div>
                    <div className="text-sm text-gray-500">{workspace?.address}</div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Calendar className="w-5 h-5 text-teal-primary" />
                  <div>
                    <div className="font-medium">
                      {bookingData.date ? format(bookingData.date, 'EEEE, MMMM d, yyyy') : ''}
                    </div>
                    <div className="text-sm text-gray-500">
                      {bookingData.startTime} {bookingData.endTime && `- ${bookingData.endTime}`}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Users className="w-5 h-5 text-teal-primary" />
                  <div>
                    <div className="font-medium">{bookingData.seats} seat(s)</div>
                    <div className="text-sm text-gray-500 capitalize">
                      {bookingData.bookingType} booking
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <CreditCard className="w-5 h-5 text-teal-primary" />
                  <div>
                    <div className="font-medium text-teal-primary">₹{calculateTotal()}</div>
                    <div className="text-sm text-gray-500">Payment confirmed</div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <div className="text-sm text-gray-500">
              Need to make changes? Contact us at support@workspot.com or call (555) 123-4567
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  if (!workspace) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center justify-between">
            <span>Book {workspace.name}</span>
            <Button
              data-testid="close-booking-modal"
              variant="ghost"
              size="sm"
              onClick={onClose}
              className="p-1"
            >
              <X className="w-4 h-4" />
            </Button>
          </DialogTitle>
        </DialogHeader>

        {/* Progress Steps */}
        <div className="flex items-center justify-between mb-6 px-2">
          {steps.map((step, index) => (
            <div key={step.id} className="flex items-center">
              <div
                className={`flex items-center justify-center w-8 h-8 rounded-full border-2 ${
                  currentStep === step.id
                    ? 'border-teal-primary bg-teal-primary text-white'
                    : currentStep > step.id
                      ? 'border-green-500 bg-green-500 text-white'
                      : 'border-gray-300 text-gray-500'
                }`}
              >
                {currentStep > step.id ? (
                  <Check className="w-4 h-4" />
                ) : (
                  <step.icon className="w-4 h-4" />
                )}
              </div>
              {index < steps.length - 1 && (
                <div
                  className={`h-0.5 w-8 mx-2 ${
                    currentStep > step.id ? 'bg-green-500' : 'bg-gray-300'
                  }`}
                />
              )}
            </div>
          ))}
        </div>

        {/* Step Content */}
        <div className="min-h-[400px]">{renderStepContent()}</div>

        {/* Navigation Buttons */}
        <div className="flex justify-between mt-6 pt-4 border-t">
          <Button
            data-testid="previous-step-btn"
            variant="outline"
            onClick={handlePrevious}
            disabled={currentStep === 1}
          >
            Previous
          </Button>

          {currentStep < steps.length ? (
            <Button data-testid="next-step-btn" onClick={handleNext} className="btn-teal">
              Next
            </Button>
          ) : (
            <Button
              data-testid="confirm-booking-btn"
              onClick={handleBookingSubmit}
              className="btn-teal"
            >
              Confirm Booking
            </Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default BookingModal;
