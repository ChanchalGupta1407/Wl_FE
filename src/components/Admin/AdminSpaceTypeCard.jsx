import React from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCheckCircle, faTimesCircle, faQuestionCircle } from '@fortawesome/free-solid-svg-icons';
import { Button } from '@mui/material';

const AdminSpaceTypeCard = ({
  title = '',
  description = '', // New prop for feature detail
  uploaded = false,
  isUploading = false,
  fileName = '',
  onUpload = () => {},
  icon = '',
  imageUrl = '',
  rejectionReason = '',
  approvalMessage = '',
  spaceTypeId = '',
  auditStatus = 'pending', // Status from entity.spacetypes
  onManualVerify = () => {}, // New prop for manual verification
}) => {
  const getStatusIcon = (status) => {
    switch (status?.toLowerCase()) {
      case 'approved':
        return <FontAwesomeIcon icon={faCheckCircle} className="text-green-500 mr-1" />;
      case 'rejected':
        return <FontAwesomeIcon icon={faTimesCircle} className="text-red-500 mr-1" />;
      default:
        return <FontAwesomeIcon icon={faQuestionCircle} className="text-yellow-500 mr-1" />;
    }
  };

  const getStatusText = (status) => {
    switch (status?.toLowerCase()) {
      case 'approved':
        return 'Approved';
      case 'rejected':
        return 'Rejected';
      default:
        return 'Pending';
    }
  };

  return (
    <div className="flex flex-col items-center p-4 border border-gray-200 rounded-lg shadow-sm bg-gray-50 hover:shadow-md transition-shadow duration-200">
      <div className="flex items-center mb-3">
        {icon && <FontAwesomeIcon icon={icon} className="text-indigo-600 text-xl mr-2" />}
        <h3 className="text-lg font-semibold text-gray-800">{title}</h3>
      </div>

      {description && <p className="text-sm text-gray-600 text-center mb-2">{description}</p>}

      {imageUrl ? (
        <div className="relative w-full h-32 mb-3 rounded-md overflow-hidden">
          <img src={imageUrl} alt={title} className="w-full h-full object-cover" />
          <a
            href={imageUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="absolute inset-0 bg-black bg-opacity-25 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity duration-300 text-white text-xl"
          >
            &#x1F50D; {/* Magnifying Glass Icon */}
          </a>
        </div>
      ) : (
        <div className="w-full h-32 mb-3 flex items-center justify-center bg-gray-200 text-gray-500 rounded-md">
          No Image Uploaded
        </div>
      )}

      <div className="flex items-center text-sm text-gray-700 mb-2">
        {getStatusIcon(auditStatus)}
        <span>Status: {getStatusText(auditStatus)}</span>
      </div>

      {rejectionReason && (
        <p className="text-red-500 text-xs text-center mb-2">Reason: {rejectionReason}</p>
      )}
      {approvalMessage && (
        <p className="text-green-500 text-xs text-center mb-2">{approvalMessage}</p>
      )}

      <div className="flex space-x-2 mt-2">
        <Button
          variant="contained"
          color="success"
          size="small"
          onClick={() => onManualVerify(spaceTypeId, 'Approved')}
          disabled={auditStatus.toLowerCase() !== 'pending'}
        >
          Approve
        </Button>
        <Button
          variant="contained"
          color="error"
          size="small"
          onClick={() => onManualVerify(spaceTypeId, 'Rejected')}
          disabled={auditStatus.toLowerCase() !== 'pending'}
        >
          Reject
        </Button>
      </div>
    </div>
  );
};

export default AdminSpaceTypeCard;
