import { useState, useEffect } from 'react';
import { AiOutlineCloudUpload } from 'react-icons/ai';
import Button from './common/Button';
import Icon from './Icon/Icon';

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
        return <Icon name="Checkmark" className="text-success mr-1" />;
      case 'rejected':
        return <Icon name="Close" className="text-danger mr-1" />;
      default:
        return <Icon name="QuestionMark" className="text-warning mr-1 w-14 h-14 mt-9" />;
    }
    // w-6 h-6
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
    <div className="flex flex-col lg:flex-row items-start space-y-4 md:space-y-0 md:space-x-8 p-2 border-2 border-gray rounded-lg lg:space-x-12">
      {/* GST Input Section */}
      <div className="flex flex-col space-y-2">
        <label className="text-sm font-medium text-gray">GST Number</label>
        <input
          type="text"
          placeholder="Enter GST No."
          className="border-2 shadow-md px-4 py-2 text-sm border-gray rounded-md outline-none w-full md:w-80 focus:border-primary"
          value={gstInput}
          onChange={handleInputChange}
        />
      </div>

      {/* Upload Section */}
      <div className="flex flex-col items-center space-y-4">
        <label className="flex items-center gap-2 text-sm white-text bg-primary px-4 py-2 rounded-md cursor-pointer hover:bg-primary-dark transition-colors md:relative md:top-6 md:right-8 lg:relative lg:top-8">
          <AiOutlineCloudUpload size="20px" />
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
        {isUploading && <div className="text-teal-primary text-sm font-medium">Uploading...</div>}

        {/* Verification Status */}
        {!isUploading && (
          <div className="text-center space-y-1 ">
            {onManualVerify ? (
              <div className="flex items-center text-sm text-gray mb-2 mt-9 justify-center">
                {getStatusIcon(auditStatus)}
                <span>Status: {getStatusText(auditStatus)}</span>
              </div>
            ) : (
              <>
                {auditStatus === 'approved' && (
                  <div className="text-sm text-success font-semibold flex items-center justify-center gap-1">
                    <Icon name="Checkmark" />
                    {approvalMessage || 'Verified'}
                  </div>
                )}
              </>
            )}
          </div>
        )}

        {onManualVerify && (
          <div className="flex space-x-2 mt-2">
            <Button
              onClick={() => onManualVerify('Approved')}
              disabled={auditStatus.toLowerCase() === 'approved'}
              bgColor="bg-green-500"
              textColor="white-text"
              className="px-2 py-1 text-sm"
            >
              Approve
            </Button>
            <Button
              onClick={() => onManualVerify('Rejected')}
              disabled={auditStatus.toLowerCase() === 'rejected'}
              bgColor="bg-red-500"
              textColor="white-text"
              className="px-2 py-1 text-sm"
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
