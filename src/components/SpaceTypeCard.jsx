import React, { useState, useEffect } from 'react';
import { getIconUrl } from '@deotech-solutions/icon-library';
import Button from './common/Button';
import { validateImageForUpload } from '../utils/imageValidator';
import toastService from '../utils/toastService';
const SpaceTypeCard = ({
  title,
  uploaded,
  isUploading,
  fileName,
  onUpload,
  rejectionReason,
  approvalMessage,
  icon = '',
  imageUrl = '',
  auditStatus = 'pending',
  bedrockResponse = '', // New prop for bedrock response
}) => {
  const [showRejectionPopup, setShowRejectionPopup] = useState(false);
  const [dynamicIconUrl, setDynamicIconUrl] = useState('');
  const [loadingIcon, setLoadingIcon] = useState(true);
  const [uploadIconUrl, setUploadIconUrl] = useState('');
  const [eyeIconUrl, setEyeIconUrl] = useState('');
  const [imagesOutlineIconUrl, setImagesOutlineIconUrl] = useState('');
  const [checkIconUrl, setCheckIconUrl] = useState('');
  const [timesIconUrl, setTimesIconUrl] = useState('');

  useEffect(() => {
    const fetchIcons = async () => {
      setLoadingIcon(true);
      try {
        if (icon) setDynamicIconUrl(await getIconUrl(icon));
        setUploadIconUrl(await getIconUrl('Upload'));
        setEyeIconUrl(await getIconUrl('Search')); // Using 'Search'
        setImagesOutlineIconUrl(await getIconUrl('ProfileUpload')); // Using 'ProfileUpload'
        setCheckIconUrl(await getIconUrl('ApprovedBooking')); // Using 'ApprovedBooking'
        setTimesIconUrl(await getIconUrl('RejectedReservation')); // Using 'RejectedReservation'
      } catch (error) {
        console.error('Error loading icons:', error);
      } finally {
        setLoadingIcon(false);
      }
    };
    fetchIcons();
  }, [icon]);

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (file && !isUploading) {
      const validationResult = await validateImageForUpload(file);
      if (!validationResult.isValid) {
        toastService.error(validationResult.reason);
        // Optionally clear the file input here if needed
        e.target.value = ''; // Clear the selected file
        return;
      }
      onUpload(e);
    }
  };

  const Spinner = () => (
    <svg
      className="animate-spin -ml-1 mr-3 h-5 w-5 text-gray-700"
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
    >
      <circle
        className="opacity-25"
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        strokeWidth="4"
      ></circle>
      <path
        className="opacity-75"
        fill="currentColor"
        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
      ></path>
    </svg>
  );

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
                  alt={title}
                  // onError={(e) => {
                  //   console.error('Error loading image:', imageUrl, e);
                  //   e.target.src = '/placeholder-icon.png'; // Fallback to placeholder on error
                  // }}
                />
              ) : (
                <div className="w-full h-full bg-gray-200 flex items-center justify-center">
                  {imagesOutlineIconUrl ? (
                    <img
                      src={imagesOutlineIconUrl}
                      alt="Images"
                      className="h-16 w-16 text-gray-400"
                    />
                  ) : (
                    <svg
                      className="h-16 w-16 text-gray-400"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                      />
                    </svg>
                  )}
                </div>
              )}
              <div className="absolute top-1 left-1 p-0 rounded-lg bg-white text-white">
                {dynamicIconUrl ? (
                  <img src={dynamicIconUrl} alt={icon} className="h-14 w-16" />
                ) : (
                  <img src="/placeholder-icon.png" className="h-14 w-16" alt="Placeholder" />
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
                  <Spinner />
                ) : uploadIconUrl ? (
                  <img src={uploadIconUrl} alt="Upload" className="h-5 w-5 md:size-24px" />
                ) : (
                  <svg
                    className="h-5 w-5 md:size-24px"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"
                    />
                  </svg>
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
                      {checkIconUrl ? (
                        <img src={checkIconUrl} alt="Check" className="h-5 w-5" />
                      ) : (
                        <svg
                          className="h-5 w-5"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="2"
                            d="M5 13l4 4L19 7"
                          />
                        </svg>
                      )}
                      {approvalMessage || 'Verified'}
                    </div>
                  </div>
                )}

                {auditStatus?.toLowerCase() === 'rejected' && (
                  <div className="text-center">
                    <div className="text-xs md:text-sm text-red-600 font-semibold flex items-center gap-1">
                      {timesIconUrl ? (
                        <img src={timesIconUrl} alt="Times" className="h-5 w-5" />
                      ) : (
                        <svg
                          className="h-5 w-5"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="2"
                            d="M6 18L18 6M6 6l12 12"
                          />
                        </svg>
                      )}
                      <Button
                        type="button"
                        className="ml-1 text-red-500 hover:text-red-800"
                        onClick={() => setShowRejectionPopup(true)}
                        title="View rejection reason"
                      >
                        {eyeIconUrl ? (
                          <img src={eyeIconUrl} alt="Eye" className="w-5 h-5" />
                        ) : (
                          <svg
                            className="w-5 h-5"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth="2"
                              d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                            />
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth="2"
                              d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                            />
                          </svg>
                        )}
                      </Button>
                    </div>
                    {showRejectionPopup && (
                      <div className="fixed inset-0 z-50 flex items-center justify-center bg-blur-smoke">
                        <div className="bg-white rounded-lg shadow-lg p-6 max-w-xs w-full relative">
                          <Button
                            className="absolute top-2 right-2 text-gray-400 hover:text-gray-700 text-xl"
                            onClick={() => setShowRejectionPopup(false)}
                            aria-label="Close"
                          >
                            &times;
                          </Button>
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

export default SpaceTypeCard;
