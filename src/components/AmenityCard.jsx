import React, { useState } from 'react';
import { AiOutlineCloudUpload } from 'react-icons/ai';
import { FaCheckCircle, FaTimesCircle, FaEye } from 'react-icons/fa'; // Added for verification status
import { CircularProgress } from '@mui/material';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { getFontAwesomeIcon } from '../utils/icons';
import { IoImagesOutline } from 'react-icons/io5';

const AmenityCard = ({
  title = '',
  uploaded = false,
  isUploading = false,
  fileName = '',
  onUpload = () => {},
  icon = '',
  imageUrl = '',
  rejectionReason = '',
  approvalMessage = '',
  amenityId = '',
  auditStatus = 'pending',
  bedrockResponse = '', // New prop for bedrock response
}) => {
  const [showRejectionPopup, setShowRejectionPopup] = useState(false);

  const handleFileChange = (e) => {
    if (e.target.files.length > 0 && !isUploading) {
      onUpload(e, amenityId);
    }
  };

  const DynamicIcon = getFontAwesomeIcon(icon);

  const getBorderClass = () => {
    switch (auditStatus?.toLowerCase()) {
      case 'approved':
        return 'border-green-500';
      case 'rejected':
        return 'border-red-500';
      default:
        return 'border-yellow-500';
    }
  };

  const getStatusBadgeClass = () => {
    switch (auditStatus?.toLowerCase()) {
      case 'approved':
        return 'bg-green-500';
      case 'rejected':
        return 'bg-red-500';
      default:
        return 'bg-yellow-500';
    }
  };

  const getStatusText = () => {
    switch (auditStatus?.toLowerCase()) {
      case 'approved':
        return 'Approved';
      case 'rejected':
        return 'Rejected';
      default:
        return 'Pending';
    }
  };

  return (
    <div
      className={`group relative transition-all duration-300 cursor-pointer border-2 rounded-lg hover:shadow-md ${getBorderClass()}`}
    >
      <div
        className={`absolute top-2 right-2 px-2 py-1 rounded-full text-xs font-semibold text-white ${getStatusBadgeClass()}`}
      >
        {getStatusText()}
      </div>
      <div className="p-4">
        <div className="flex items-center flex-col justify-between">
          <div className="flex items-center pb-4 gap-4">
            <div className="relative w-full h-32 mb-4 rounded-lg overflow-hidden">
              {imageUrl && uploaded ? (
                <img
                  src={imageUrl}
                  className="w-full h-full object-cover"
                  s
                  alt={title}
                  onError={(e) => {
                    console.error('Error loading image:', imageUrl, e);
                    e.target.src = '/placeholder-icon.png'; // Fallback to placeholder on error
                  }}
                />
              ) : (
                <div className="w-full h-full bg-gray-200 flex items-center justify-center">
                  <IoImagesOutline className="h-16 w-16 text-gray-400" />
                </div>
              )}
              <div className="absolute top-2 left-2 p-2 rounded-lg bg-primary text-white">
                {DynamicIcon ? (
                  <FontAwesomeIcon icon={DynamicIcon} className="h-6 w-6" />
                ) : (
                  <img src="/placeholder-icon.png" className="h-6 w-6" alt="Placeholder" />
                )}
              </div>
            </div>
            <div className="space-y-1">
              <h3 className="font-semibold text-lg text-gray-900">{title}</h3>
              {auditStatus?.toLowerCase() !== 'approved' && (
                <p className="text-sm text-gray-600">Upload a valid image for verification</p>
              )}
            </div>
          </div>

          {auditStatus?.toLowerCase() !== 'approved' && (
            <div className="flex items-center justify-between pt-4 border-t border-gray-300 w-full">
              <label
                className={`flex items-center gap-2 text-sm ${isUploading ? 'text-gray-400 cursor-not-allowed' : 'text-gray-600 cursor-pointer'}`}
              >
                {isUploading ? (
                  <CircularProgress size={20} />
                ) : (
                  <AiOutlineCloudUpload size="20px" className="md:size-24px" />
                )}
                <span className="text-xs md:text-sm lg:text-base">
                  {isUploading ? 'Uploading...' : 'Upload File'}
                </span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/jpg"
                  className="hidden"
                  onChange={handleFileChange}
                  disabled={isUploading}
                />
              </label>
              <div className="flex flex-col items-end">
                {auditStatus === 'approved' && (
                  <div className="text-center">
                    <div className="text-xs md:text-sm text-green-600 font-semibold flex items-center gap-1">
                      <FontAwesomeIcon icon={getFontAwesomeIcon('faCheckCircle')} />
                      {approvalMessage || 'Verified'}
                    </div>
                  </div>
                )}

                {auditStatus?.toLowerCase() === 'rejected' && (
                  <div className="text-left w-full">
                    <div className="text-xs md:text-sm text-red-600 font-semibold flex items-center gap-1">
                      <FontAwesomeIcon icon={getFontAwesomeIcon('faTimesCircle')} />
                      <button
                        type="button"
                        className="ml-1 text-red-500 hover:text-red-800"
                        onClick={() => setShowRejectionPopup(true)}
                        title="View rejection reason"
                      >
                        <FaEye className="w-5 h-5" />
                      </button>
                    </div>
                    {showRejectionPopup && (
                      <div className="fixed inset-0 z-50 flex items-center justify-center bg-blur-smoke">
                        <div className="bg-white rounded-lg shadow-lg p-6 max-w-xs w-full relative">
                          <button
                            className="absolute top-2 right-2 text-gray-400 hover:text-gray-700 text-xl"
                            onClick={() => setShowRejectionPopup(false)}
                            aria-label="Close"
                          >
                            &times;
                          </button>
                          <h3 className="text-lg font-bold mb-2 text-red-600">Rejection Reason</h3>
                          <p className="text-gray-700 text-sm">
                            {rejectionReason || 'Rejected. Please upload a valid image.'}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {auditStatus === 'pending' && isUploading && (
                  <div className="text-center">
                    <div className="text-xs md:text-sm text-gray-600 font-semibold">
                      Uploading...
                    </div>
                  </div>
                )}

                {auditStatus === 'pending' && uploaded && fileName && !isUploading && (
                  <div className="text-center">
                    <div className="text-xs md:text-sm font-semibold text-gray-600 truncate max-w-32">
                      {fileName}
                    </div>
                    <div className="text-xs md:text-sm text-yellow-600 font-semibold">
                      Pending verification
                    </div>
                    {bedrockResponse && (
                      <p className="text-xs text-gray-500 mt-1">Analysis: {bedrockResponse}</p>
                    )}
                  </div>
                )}

                {!uploaded && !isUploading && (
                  <div className="text-center">
                    <div className="text-xs md:text-sm text-gray-500">No file uploaded</div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AmenityCard;
