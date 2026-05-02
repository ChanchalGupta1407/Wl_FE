import React from 'react';
import Icon from '../Icon/Icon';
import Button from '../common/Button';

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
  bedrockResponse = '',
}) => {
  const getStatusIcon = (status) => {
    switch (status?.toLowerCase()) {
      case 'approved':
        return <Icon name="Checkmark" className="text-green-500 mr-1 w-6 h-6" />;
      case 'rejected':
        return <Icon name="Close" className="text-red-500 mr-1 w-6 h-6" />;
      default:
        return <Icon name="QuestionMark" className="text-yellow-500 mr-1 w-12 h-12" />;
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
    <div className="flex flex-col items-center p-4 border border-primary rounded-lg shadow-sm bg-gray-50 hover:shadow-md transition-shadow duration-200">
      <div className="relative w-full h-32 mb-3 rounded-md overflow-hidden">
        {imageUrl ? (
          <img src={imageUrl} alt={title} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full bg-gray-50 flex items-center justify-center text-gray-600">
            No Image Uploaded
          </div>
        )}
        <div className="absolute top-0 left-0 border border-primary rounded-lg">
          {icon && <Icon name={icon} className="h-14 w-14" />}
        </div>
        {imageUrl && (
          <a
            href={imageUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="absolute inset-0 bg-black bg-opacity-25 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity duration-300 text-white text-xl"
          >
            &#x1F50D; {/* Magnifying Glass Icon */}
          </a>
        )}
      </div>

      <div className="flex items-center mb-3">
        <h3 className="text-lg font-semibold text-gray-600">{title}</h3>
      </div>

      {description && <p className="text-sm text-gray-600 text-center mb-2">{description}</p>}

      <div className="flex items-center text-sm text-gray-600 mb-2">
        {getStatusIcon(auditStatus)}
        <span>Status: {getStatusText(auditStatus)}</span>
      </div>

      {rejectionReason && (
        <p className="text-red-500 text-xs text-center mb-2">Reason: {rejectionReason}</p>
      )}
      {approvalMessage && (
        <p className="text-green-500 text-xs text-center mb-2">{approvalMessage}</p>
      )}

      {bedrockResponse && (
        <div className="w-full mt-2 mb-3">
          <p className="text-[10px] text-gray-600 font-semibold mb-1 uppercase tracking-wider">
            System Reasoning:
          </p>
          <div className="bg-white/50 border border-gray-200 rounded p-2 max-h-24 overflow-y-auto">
            <p className="text-[10px] text-gray-700 whitespace-pre-wrap">{bedrockResponse}</p>
          </div>
        </div>
      )}

      <div className="flex space-x-2 mt-2">
        <Button
          className="bg-[#0d9488] text-white px-6 py-1"
          onClick={() => onManualVerify(spaceTypeId, 'Approved')}
          disabled={auditStatus.toLowerCase() === 'approved'}
        >
          Approve
        </Button>
        <Button
          className="bg-red-500 text-white px-6 py-1"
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
