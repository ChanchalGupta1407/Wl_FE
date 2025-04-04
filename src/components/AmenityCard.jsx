import React, { useState } from "react";
import { AiOutlineCloudUpload } from "react-icons/ai";

const AmenityCard = ({ title, uploaded, onUpload, iconSrc, rejectionReason, approvalMessage, amenityId }) => {
    const [fileName, setFileName] = useState("");

    const handleFileChange = (e) => {
        if (e.target.files.length > 0) {
            setFileName(e.target.files[0].name);
            onUpload(e, amenityId);
        }
    };

    return (
        <div className="flex flex-col md:flex-row md:justify-start justify-center items-center ml-6 mb-4">
            <div className="md:ml-4 md:flex md:justify-between justify-center items-center gap-x-4 md:gap-x-9">
                <div className="flex flex-col items-center justify-center">
                <div className="shadow-md border-[1px] border-gray-300 rounded-md w-24 h-24 md:w-32 md:h-32 lg:w-[146px] lg:h-[146px] flex justify-center flex-col items-center">
                    <div className="flex justify-center items-center h-[75%]">
                        <img src={iconSrc} alt="Icon" className="w-8 h-8 md:w-12 md:h-12 lg:w-16 lg:h-16" />
                    </div>
                    <div className="m-2">
                        <h2 className="text-center font-semibold mt-2 text-gray-600 text-sm md:text-base lg:text-lg">{title}</h2>
                    </div>
                </div>
                </div>

                <div className="flex flex-col items-center mt-4 md:mt-0 md:ml-4">
                    <label className="background text-white py-2 px-2 md:px-4 rounded flex items-center gap-2 cursor-pointer w-32 md:w-36 lg:w-44">
                        <AiOutlineCloudUpload size="20px" className="md:size-24px" />
                        <span className="text-xs md:text-sm lg:text-base">Upload File</span>
                        <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={handleFileChange}
                        />
                    </label>
                    {uploaded && (
                        <div className="mt-2 text-center">
                            <div className="text-xs md:text-sm font-semibold text-gray-600">{fileName}</div>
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
    );
};

export default AmenityCard;