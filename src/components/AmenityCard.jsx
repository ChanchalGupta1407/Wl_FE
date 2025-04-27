import React, { useState } from "react";
import { AiOutlineCloudUpload } from "react-icons/ai";

const AmenityCard = ({
  title,
  uploaded,
  onUpload,
  iconSrc,
  rejectionReason,
  approvalMessage,
  amenityId,
}) => {
  const [fileName, setFileName] = useState("");

  const handleFileChange = (e) => {
    if (e.target.files.length > 0) {
      setFileName(e.target.files[0].name);
      onUpload(e, amenityId);
    }
  };


  return (
    <div className="group transition-all duration-300 cursor-pointer border-2 rounded-lg hover:shadow-md border-gray-200">
      <div className="p-4">
        <div className="flex items-center flex-col justify-between">
          <div className="flex items-center pb-4 gap-4">
            {/* <div className="shadow-md border-[1px] border-gray-300 rounded-md w-24 h-24 md:w-32 md:h-32 lg:w-[146px] lg:h-[146px] flex justify-center flex-col items-center"> */}
            <div className="p-3 rounded-lg transition-colors duration-300 bg-primary text-white">
            <img src={iconSrc} className="h-6 w-6" />
            </div>
            {/* <div>
              <h3 className="font-semibold text-lg text-gray-900 mb-1">
                {title}
              </h3>
            </div> */}
            <div className="space-y-1">
              <h3 className="font-semibold text-lg text-gray-900">{title}</h3>
              <p className="text-sm text-gray-600">
                High-speed wireless internet access
              </p>
            </div>
            {/* </div> */}
          </div>

          <div className="flex items-center justify-between pt-4 border-t border-gray-300 w-full">
            <label className="flex items-center gap-2 text-sm text-gray-600">
              {" "}
              <AiOutlineCloudUpload size="20px" className="md:size-24px" />
              <span className="text-xs md:text-sm lg:text-base">
                Upload File
              </span>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleFileChange}
              />
            </label>
            {uploaded && (
              <div className="mt-2 text-center">
                <div className="text-xs md:text-sm font-semibold text-gray-600">
                  {fileName}
                </div>
                <div className="text-xs md:text-sm text-green-600 font-semibold">
                  Successfully uploaded
                </div>
              </div>
            )}
            {rejectionReason && (
              <div className="mt-2 text-center">
                <div className="text-xs md:text-sm text-red-600 font-semibold">
                  {rejectionReason} {"Please upload a valid image."}
                </div>
              </div>
            )}
            {approvalMessage && (
              <div className="mt-2 text-center">
                <div className="text-xs md:text-sm text-green-600 font-semibold">
                  {approvalMessage}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AmenityCard;
