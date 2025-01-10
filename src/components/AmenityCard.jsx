import React, { useState } from "react";
import { FaWifi } from "react-icons/fa";
import { AiOutlineCloudUpload } from "react-icons/ai";

const AmenityCard = ({ title, uploaded, onUpload, iconSrc }) => {
    const [fileName, setFileName] = useState("");

    const handleFileChange = (e) => {
        if (e.target.files.length > 0) {
            setFileName(e.target.files[0].name);
            onUpload(e);
        }
    };

    return (
        <div className="flex justify-start items-center ml-6 mb-4">
            <div className="ml-4 md:flex md:justify-between items-center gap-x-9">
                <div className="shadow-md border-[1px] border-gray-300 rounded-md md:w-[146px] md:h-[146px] flex justify-center  flex-col items-center">
                    <div className="flex justify-center items-center h-[75%]">
                        <img src={iconSrc} alt="Icon" className="w-12 h-12" />
                    </div>
                    <div className="m-2">
                        <h2 className="text-center font-semibold mt-2 text-gray-600">{title}</h2>
                    </div>
                </div>
                <div className="flex ">
                    <label className="background text-white py-2 px-4 rounded flex items-center gap-2 cursor-pointer w-44">
                        <AiOutlineCloudUpload size="24px" />
                        Upload File
                        <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={handleFileChange}
                        />
                    </label>
                    {uploaded && (
                        <div className="ml-2">
                            <div className="text-sm text-center font-semibold  text-gray-600">{fileName}</div>
                            <div className="text-sm ml-2 text-center text-green-600 font-semibold">
                                Successfully uploaded
                            </div>
                        </div>

                    )}
                </div>
            </div>
        </div>
    );
};

export default AmenityCard;