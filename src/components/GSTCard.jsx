import { useState } from "react";
import { AiOutlineCloudUpload } from "react-icons/ai";

const GSTCard = ({ handleGstUpload, gstUploaded, gstFileName, rejectionReason, approvalMessage, setGstNumber }) => {
    const [gstInput, setGstInput] = useState("");

    const handleInputChange = (e) => {
        const value = e.target.value;
        setGstInput(value);
        setGstNumber(value); // Update the parent component's state
    };

    return (
        <div className="flex flex-col md:flex-row items-center space-y-4 md:space-y-0">
            <input
                type="text"
                placeholder="Enter GST No."
                className="border-2 shadow-md px-4 py-2 text-sm border-gray-300 rounded-md outline-none w-full md:w-80"
                value={gstInput}
                onChange={handleInputChange}
            />
            <div className="md:flex flex-col justify-center items-center mt-4 md:mt-0 md:ml-8">
                <label className="background text-white py-2 px-4 rounded flex items-center gap-2 cursor-pointer w-full md:w-auto">
                    <AiOutlineCloudUpload size="24px" />
                    <span className="text-xs md:text-sm lg:text-base">Upload Certificate</span>
                    <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={handleGstUpload}
                    />
                </label>
                {gstUploaded && (
                    <div className="ml-2 text-center">
                        <div className="text-xs md:text-sm font-semibold text-gray-600">{gstFileName}</div>
                        <div className="text-xs md:text-sm text-green-600 font-semibold">
                            Successfully uploaded
                        </div>
                    </div>
                )}
                {rejectionReason && (
                    <div className="mt-2 text-center">
                        <div className="text-xs md:text-sm text-red-600 font-semibold">
                            {rejectionReason} {"Please upload a valid file."}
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
    );
};

export default GSTCard;