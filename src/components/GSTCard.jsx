import { useState, useEffect } from "react";
import { AiOutlineCloudUpload } from "react-icons/ai";

const GSTCard = ({ 
  setGstNumber = () => {}, 
  handleGstUpload = () => {}, 
  gstUploaded = false, 
  gstFileName = "", 
  isUploading = false, 
  rejectionReason = "", 
  approvalMessage = "",
  gstNumber = "" 
}) => {
  const [gstInput, setGstInput] = useState(gstNumber || "");

  const handleInputChange = (e) => {
    const value = e.target.value;
    setGstInput(value);
    setGstNumber(value);
  };
  useEffect(() => {
  setGstInput(gstNumber);
}, [gstNumber]);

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
        {isUploading && (
          <div className="text-blue-500 text-sm font-medium">
            Uploading...
          </div>
        )}

        {/* Success State */}
        {gstUploaded && gstFileName && (
          <div className="text-center space-y-1">
            <div className="text-sm font-semibold text-gray-700">
              {gstFileName}
            </div>
            <div className="text-sm text-green-600 font-semibold">
              Successfully uploaded
            </div>
          </div>
        )}

        {/* Rejection Message */}
        {rejectionReason && (
          <div className="text-center">
            <div className="text-sm text-red-600 font-semibold">
              {rejectionReason}
            </div>
            <div className="text-xs text-red-500 mt-1">
              Please upload a valid GST certificate.
            </div>
          </div>
        )}

        {/* Approval Message */}
        {approvalMessage && (
          <div className="text-center">
            <div className="text-sm text-green-600 font-semibold">
              {approvalMessage}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default GSTCard;