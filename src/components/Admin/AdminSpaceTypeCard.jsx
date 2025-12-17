import React from 'react';
import Icon from '../Icon/Icon';
import { Button } from '@mui/material';

const AdminSpaceTypeCard = ({
  title = '',
  description = '',
  icon = '',
  imageUrl = '',
  rejectionReason = '',
  approvalMessage = '',
  spaceTypeId = '',
  auditStatus = 'pending',
  onManualVerify = () => {},
}) => {
  const getStatusIcon = (status) => {
    switch (status?.toLowerCase()) {
      case 'approved':
        return <Icon name="Checkmark" className="text-success mr-1 w-6 h-6" />;
      case 'rejected':
        return <Icon name="Close" className="text-danger mr-1 w-6 h-6" />;
      default:
        return <Icon name="QuestionMark" className="text-warning mr-1 w-12 h-12" />;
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
    <div className="flex flex-col items-center p-4 border border-gray rounded-lg shadow-sm bg-gray hover:shadow-md transition-shadow duration-200">
      <div className="relative w-full h-32 mb-3 rounded-md overflow-hidden">
        {imageUrl ? (
          <img src={imageUrl} alt={title} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full bg-gray flex items-center justify-center text-gray">
            No Image Uploaded
          </div>
        )}
        <div className="absolute top-2 left-2 p-2 rounded-lg bg-primary white-text">
          {icon && <Icon name={icon} className="h-6 w-6" />}
        </div>
        {imageUrl && (
          <a
            href={imageUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="absolute inset-0 bg-black bg-opacity-25 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity duration-300 white-text text-xl"
          >
            &#x1F50D; {/* Magnifying Glass Icon */}
          </a>
        )}
      </div>

      <div className="flex items-center mb-3">
        <h3 className="text-lg font-semibold text-gray">{title}</h3>
      </div>

      {description && <p className="text-sm text-gray text-center mb-2">{description}</p>}

      <div className="flex items-center text-sm text-gray mb-2">
        {getStatusIcon(auditStatus)}
        <span>Status: {getStatusText(auditStatus)}</span>
      </div>

      {rejectionReason && (
        <p className="text-danger text-xs text-center mb-2">Reason: {rejectionReason}</p>
      )}
      {approvalMessage && (
        <p className="text-success text-xs text-center mb-2">{approvalMessage}</p>
      )}

      <div className="flex space-x-2 mt-2">
        <Button
          variant="contained"
          color="success"
          size="small"
          onClick={() => onManualVerify(spaceTypeId, 'Approved')}
          disabled={auditStatus.toLowerCase() === 'approved'}
        >
          Approve
        </Button>
        <Button
          variant="contained"
          color="error"
          size="small"
          onClick={() => onManualVerify(spaceTypeId, 'Rejected')}
          disabled={auditStatus.toLowerCase() === 'rejected'}
        >
          Reject
        </Button>
      </div>
    </div>
  );
};

export default AdminSpaceTypeCard;
