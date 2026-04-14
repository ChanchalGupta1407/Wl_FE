import { useState, useEffect } from 'react';
import { AiOutlineCloudUpload } from 'react-icons/ai';
import Icon from './Icon/Icon';
import Button from './common/Button';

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
        return <Icon name="Checkmark" className="text-green-500 w-4 h-4 md:w-5 md:h-5" />;
      case 'rejected':
        return <Icon name="Close" className="text-red-500 w-4 h-4 md:w-5 md:h-5" />;
      default:
        return <Icon name="QuestionMark" className="text-yellow-500 w-4 h-4 md:w-5 md:h-5" />;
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
    <div className="flex flex-col lg:flex-row items-stretch gap-6 md:gap-8 py-4 md:py-6 px-3 md:px-4 border border-gray-100 rounded-lg">
      {/* GST Input Section */}
      <div className="flex flex-col space-y-2 flex-1">
        <label className="text-xs md:text-sm font-medium text-gray-600">GST Number</label>
        <input
          type="text"
          placeholder="Enter GST No."
          className="border-2 shadow-md px-3 py-2 md:px-4 md:py-2 text-xs md:text-sm border-gray-100 rounded-md outline-none w-full focus:border-primary"
          value={gstInput}
          onChange={handleInputChange}
        />
      </div>

      {/* Upload Section */}
      <div className="flex flex-col items-center justify-start space-y-3 md:space-y-4 flex-1">
        <label className="flex items-center gap-2 text-xs md:text-sm text-white bg-[#0d9488] px-3 py-2 md:px-4 md:py-2 rounded-md cursor-pointer hover:bg-[#0d9488]-dark transition-colors">
          <AiOutlineCloudUpload size="18px" />
          <span className="text-nowrap">Upload Certificate</span>
          <input
            type="file"
            className="hidden"
            onChange={handleGstUpload}
            accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
            disabled={isUploading}
          />
        </label>

        {/* Upload Status */}
        {isUploading && <div className="text-[#0d9488] text-sm font-medium">Uploading...</div>}

        {/* Verification Status */}
        {!isUploading && (
          <div className="text-center space-y-3">
            {/* Show uploaded file info if available */}
            {(gstUploaded || gstFileName) && (
              <div className="flex items-center justify-center gap-2 text-xs md:text-sm text-[#0d9488] font-medium bg-[#ccfbf1] px-2 py-1 md:px-3 md:py-1.5 rounded-full">
                <Icon name="Document" className="w-4 h-4 md:w-5 md:h-5" />
                <span className="truncate max-w-[120px] md:max-w-[150px]">{gstFileName || 'Document Uploaded'}</span>
                <Icon name="Checkmark" className="w-4 h-4 md:w-5 md:h-5" />
              </div>
            )}

            {onManualVerify ? (
              <div className="flex items-center justify-center gap-2 text-xs md:text-sm text-gray-600">
                {getStatusIcon(auditStatus)}
                <span>Status: {getStatusText(auditStatus)}</span>
              </div>
            ) : (
              <>
                {auditStatus === 'approved' && (
                  <div className="text-xs md:text-sm text-green-500 font-semibold flex items-center justify-center gap-1">
                    <Icon name="Checkmark" className="w-4 h-4 md:w-5 md:h-5" />
                    {approvalMessage || 'Verified'}
                  </div>
                )}
              </>
            )}
          </div>
        )}

        {onManualVerify && (
          <div className="flex gap-2 mt-2 flex-wrap">
            <Button
              className="bg-[#0d9488] text-white px-4 py-2 md:px-6 md:py-2"
              onClick={() => onManualVerify('Approved')}
              disabled={auditStatus.toLowerCase() === 'approved'}
            >
              Approve
            </Button>
            <Button
              className="bg-red-500 text-white px-4 py-2 md:px-6 md:py-2"
              onClick={() => onManualVerify('Rejected')}
              disabled={auditStatus.toLowerCase() === 'rejected'}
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
