import React, { useState, useRef, useEffect, useMemo } from 'react';
import { useSelector } from 'react-redux';
import toastService from '../../utils/toastService';
import Icon from '../../components/Icon/Icon';
import { useCreateSupportTicketMutation } from '../../store/services/supportTicketApi';
import { useGetUserBookingsQuery } from '../../store/services/bookingApi';
import useDocumentUpload from '../../hooks/useDocumentUpload';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
const CATEGORY_OPTIONS = [
  { value: 'BOOKING_ISSUE', label: 'Booking Issue' },
  { value: 'PAYMENT_DISPUTE', label: 'Payment Dispute' },
  { value: 'TECHNICAL_ISSUE', label: 'Technical Issue' },
  { value: 'OTHER', label: 'Other' },
];
const PRIORITY_OPTIONS = [
  { value: 'LOW', label: 'Low' },
  { value: 'MEDIUM', label: 'Medium' },
  { value: 'HIGH', label: 'High' },
];
const RaiseTicketModal = ({ onClose, preselectedBookingId = null }) => {
  const user = useSelector((store) => store.auth.user);
  const fileInputRef = useRef(null);
  const [formData, setFormData] = useState({
    category: preselectedBookingId ? 'BOOKING_ISSUE' : '',
    subject: '',
    description: '',
    bookingId: preselectedBookingId || '',
    priority: 'MEDIUM',
  });
  const [images, setImages] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [createTicket] = useCreateSupportTicketMutation();
  const { uploadFile } = useDocumentUpload();
  // Fetch user's recent bookings for the dropdown
  const { data: bookingsData } = useGetUserBookingsQuery(
    { userId: user?.id, status: '' },
    { skip: !user?.id },
  );
  const bookings = useMemo(() => {
    if (!bookingsData) return [];
    // Sort by date descending (newest first)
    return [...bookingsData].sort((a, b) => new Date(b.starts_at) - new Date(a.starts_at));
  }, [bookingsData]);
  useEffect(() => {
    if (bookings.length > 0 && !formData.bookingId && !preselectedBookingId) {
      setFormData((prev) => ({ ...prev, bookingId: bookings[0]._id }));
    }
  }, [bookings, preselectedBookingId]);
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };
  const handleFileSelect = (e) => {
    const files = Array.from(e.target.files);

    // Validate file count
    if (images.length + files.length > 5) {
      toastService.error('Maximum 5 images allowed');
      return;
    }
    // Validate file types and sizes
    const validFiles = files.filter((file) => {
      if (!file.type.startsWith('image/')) {
        toastService.error(`${file.name} is not an image`);
        return false;
      }
      if (file.size > 5 * 1024 * 1024) {
        toastService.error(`${file.name} is too large (max 5MB)`);
        return false;
      }
      return true;
    });
    // Add preview URLs
    const newImages = validFiles.map((file) => ({
      file,
      preview: URL.createObjectURL(file),
    }));
    setImages((prev) => [...prev, ...newImages]);
  };
  const removeImage = (index) => {
    setImages((prev) => {
      const newImages = [...prev];
      URL.revokeObjectURL(newImages[index].preview);
      newImages.splice(index, 1);
      return newImages;
    });
  };
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.category) {
      toastService.error('Please select a category');
      return;
    }
    if (!formData.subject.trim()) {
      toastService.error('Please enter a subject');
      return;
    }
    if (!formData.description.trim()) {
      toastService.error('Please describe your issue');
      return;
    }
    setIsSubmitting(true);
    try {
      // Upload images first
      const uploadedImageUrls = [];
      for (const img of images) {
        const result = await uploadFile({
          file: img.file,
          successMessage: `Uploaded ${img.file.name}`,
          errorMessage: `Failed to upload ${img.file.name}`,
        });

        if (result?.data?.imageUrl || result?.data?.fileUrl) {
          uploadedImageUrls.push(result.data.imageUrl || result.data.fileUrl);
        }
      }
      // Create payload
      const payload = {
        category: formData.category,
        subject: formData.subject.trim(),
        description: formData.description.trim(),
        bookingId: formData.bookingId || null,
        images: uploadedImageUrls,
        priority: formData.priority,
        role: user.role === 'entity_manager' ? 'entity' : 'professional',
      };
      await createTicket(payload).unwrap();
      toastService.success('Support ticket submitted successfully');
      onClose();
    } catch (err) {
      toastService.error(err?.data?.message || 'Failed to submit ticket');
    } finally {
      setIsSubmitting(false);
    }
  };
  const isEntityManager = user.role === 'entity_manager';
  return (
    <div className="fixed inset-0 backdrop-blur-sm bg-black/50  flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="px-5 py-6 md:p-6 border-b flex justify-between items-center">
          <div>
            <h2 className="text-lg md:text-xl font-bold text-gray-800">Raise Support Ticket</h2>
            <p className="text-gray-500 text-sm mt-1">
              Describe your issue and we'll get back to you soon
            </p>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 p-1">
            <Icon name="Close" className="w-4 h-4 md:w-5 md:h-5" />
          </button>
        </div>
        {/* Form */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6">
          {/* Category */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Category <span className="text-red-500">*</span>
            </label>
            <Select
              variant="modern"
              value={formData.category}
              onValueChange={(value) => setFormData((prev) => ({ ...prev, category: value }))}
            >
              <SelectTrigger className="mt-1">
                <SelectValue placeholder="Select a category" />
              </SelectTrigger>

              <SelectContent>
                {CATEGORY_OPTIONS.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          {/* Related Booking */}
          {!isEntityManager && (
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Related Booking (Optional)
              </label>
              <Select
                variant="modern"
                value={formData.bookingId}
                onValueChange={(value) => setFormData((prev) => ({ ...prev, bookingId: value }))}
              >
                <SelectTrigger className="mt-1">
                  <SelectValue placeholder="Select a booking" />
                </SelectTrigger>

                <SelectContent>
                  {bookings.map((booking) => (
                    <SelectItem key={booking._id} value={booking._id}>
                      {booking.entity_id?.name || 'Unknown Venue'} -{' '}
                      {new Date(booking.starts_at).toLocaleDateString('en-IN', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}
          {/* Subject */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Subject <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="subject"
              value={formData.subject}
              onChange={handleChange}
              placeholder="Brief summary of your issue"
              maxLength={200}
              className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
              required
            />
            <p className="text-xs text-gray-500 mt-1">{formData.subject.length}/200 characters</p>
          </div>
          {/* Description */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Description <span className="text-red-500">*</span>
            </label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows={4}
              placeholder="Please describe your issue in detail..."
              maxLength={2000}
              className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 resize-none"
              required
            />
            <p className="text-xs text-gray-500 mt-1">
              {formData.description.length}/2000 characters
            </p>
          </div>
          {/* Priority */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Priority <span className="text-red-500">*</span>
            </label>
            <Select
              variant="modern"
              value={formData.priority}
              onValueChange={(value) => setFormData((prev) => ({ ...prev, priority: value }))}
            >
              <SelectTrigger className="mt-1">
                <SelectValue />
              </SelectTrigger>

              <SelectContent>
                {PRIORITY_OPTIONS.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          {/* Image Upload */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Attach Images (Optional)
            </label>
            <p className="text-xs text-gray-500 mb-2">Upload up to 5 images (max 5MB each)</p>
            {/* Upload Area */}
            <div
              onClick={() = className="cursor-pointer"> fileInputRef.current?.click()}
              className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center cursor-pointer hover:border-teal-500 transition-colors"
            >
              <Icon name="Upload" className="w-8 h-8 mx-auto text-gray-400" />
              <p className="text-gray-500 mt-2">Click to upload images</p>
              <p className="text-xs text-gray-400">JPG, PNG, GIF up to 5MB</p>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              onChange={handleFileSelect}
              className="hidden"
            />
            {/* Image Previews */}
            {images.length > 0 && (
              <div className="grid grid-cols-3 md:grid-cols-5 gap-2 mt-4">
                {images.map((img, index) => (
                  <div key={index} className="relative">
                    <img
                      src={img.preview}
                      alt={`Upload ${index + 1}`}
                      className="w-full h-20 object-cover rounded-lg"
                    />
                    <button
                      type="button"
                      onClick={() => removeImage(index)}
                      className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs hover:bg-red-600"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
          {/* Submit Button */}
          <div className="flex justify-end gap-3 pb-8 lg:pb-0">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs md:text-sm lg:text-base border rounded-lg hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-6 py-2 text-xs md:text-sm lg:text-base bg-teal-600 text-white rounded-lg hover:bg-teal-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              {isSubmitting ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  Submitting...
                </>
              ) : (
                <>
                  <Icon name="SendWhite" className="w-6 h-6" />
                  Submit Ticket
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
export default RaiseTicketModal;
