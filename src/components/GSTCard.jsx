import { useState, useEffect } from 'react';
import { AiOutlineCloudUpload } from 'react-icons/ai';
import { Button } from '@mui/material';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCheckCircle, faTimesCircle, faQuestionCircle } from '@fortawesome/free-solid-svg-icons';

const GSTCard = ({
  setGstNumber = () => {},
  handleGstUpload = () => {},
  gstUploaded = false,
  gstFileName = '',
  isUploading = false,
  rejectionReason = '',
  approvalMessage = '',
  gstNumber = '',
  isVerified = false,
  onManualVerify = null, // New prop for manual verification (optional)
  auditStatus = 'pending', // New prop for current audit status
  entityId = '',
}) => {
  const [gstInput, setGstInput] = useState(gstNumber || '');

  const handleInputChange = (e) => {
    const value = e.target.value;
    setGstInput(value);
    setGstNumber(value);
  };
  useEffect(() => {
    setGstInput(gstNumber);
  }, [gstNumber]);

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
    <div className="flex flex-col md:flex-row items-start space-y-4 md:space-y-0 md:space-x-8 p-6 border-2 border-gray-200 rounded-lg">
      {/* GST Input Section */}
      <div className="flex flex-col space-y-2">
        <label className="text-sm font-medium text-gray-700">GST Number</label>
        <input
          type="text"
          placeholder="Enter GST No."
          className="border-2 shadow-md px-4 py-2 text-sm border-gray-300 rounded-md outline-none w-full md:w-80 focus:border-primary"
          value={gstInput}
          onChange={handleInputChange}
        />
      </div>

      {/* Upload Section */}
      <div className="flex flex-col items-center space-y-4">
        <label className="flex items-center gap-2 text-sm text-white bg-primary px-4 py-2 rounded-md cursor-pointer hover:bg-primary-dark transition-colors">
          <AiOutlineCloudUpload size="20px" />
          <span>Upload Certificate</span>
          <input
            type="file"
            className="hidden"
            onChange={handleGstUpload}
            accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
            disabled={isUploading}
          />
        </label>

        {/* Upload Status */}
        {isUploading && <div className="text-blue-500 text-sm font-medium">Uploading...</div>}

        {/* Verification Status */}
        {!isUploading && (
          <div className="text-center space-y-1">
            {onManualVerify ? (
              <div className="flex items-center text-sm text-gray-700 mb-2 justify-center">
                {getStatusIcon(auditStatus)}
                <span>Status: {getStatusText(auditStatus)}</span>
              </div>
            ) : (
              <>
                {isVerified && (
                  <div className="text-sm text-green-600 font-semibold flex items-center justify-center gap-1">
                    <FontAwesomeIcon icon={faCheckCircle} />
                    {approvalMessage || 'Verified'}
                  </div>
                )}

                {rejectionReason && (
                  <div className="text-sm text-red-600 font-semibold flex items-center justify-center gap-1">
                    <FontAwesomeIcon icon={faTimesCircle} />
                    {rejectionReason}
                  </div>
                )}

                {gstUploaded && !isVerified && !rejectionReason && (
                  <div className="text-sm text-yellow-600 font-semibold">
                    {gstFileName} - Pending verification
                  </div>
                )}

                {!gstUploaded && !isVerified && !rejectionReason && (
                  <div className="text-sm text-gray-500">No file uploaded</div>
                )}
              </>
            )}
          </div>
        )}

        {onManualVerify && (
          <div className="flex space-x-2 mt-2">
            <Button
              variant="contained"
              color="success"
              size="small"
              onClick={() => onManualVerify('Approved')}
              disabled={auditStatus.toLowerCase() !== 'pending'}
            >
              Approve
            </Button>
            <Button
              variant="contained"
              color="error"
              size="small"
              onClick={() => onManualVerify('Rejected')}
              disabled={auditStatus.toLowerCase() !== 'pending'}
            >
              Reject
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

export default GSTCard;
