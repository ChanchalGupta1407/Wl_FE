import React, { useState } from "react";
import { FaWifi } from "react-icons/fa";
import {
  IoChevronDownCircleOutline,
  IoChevronUpCircleOutline,
} from "react-icons/io5";
import { MdInfoOutline } from "react-icons/md";
import { AiOutlineCloudUpload } from "react-icons/ai";
import AcceptedCase from "../features/Restaurant Manager/Audit/AcceptedCase";
import RejectedCase from "../features/Restaurant Manager/Audit/RejectedCase";

const Audit = () => {
  // State to control collapse/expand
  const [isAmenitiesOpen, setIsAmenitiesOpen] = useState(true);
  const [isSpaceTypeOpen, setIsSpaceTypeOpen] = useState(true);
  const [isGeneralInfoOpen, setIsGeneralInfoOpen] = useState(true);

  // State to track file uploads
  const [amenitiesUploaded, setAmenitiesUploaded] = useState(false);
  const [spaceTypeUploaded, setSpaceTypeUploaded] = useState(false);
  const [gstUploaded, setGstUploaded] = useState(false);

  // Handle file upload for Amenities
  const handleAmenitiesUpload = (e) => {
    if (e.target.files.length > 0) {
      setAmenitiesUploaded(true);
    }
  };

  // Handle file upload for Space Type
  const handleSpaceTypeUpload = (e) => {
    if (e.target.files.length > 0) {
      setSpaceTypeUploaded(true);
    }
  };

  // Handle file upload for GST Certificate
  const handleGstUpload = (e) => {
    if (e.target.files.length > 0) {
      setGstUploaded(true);
    }
  };

  return (
    <>
      <div className="sticky top-0 z-40 bg-white shadow-xl border-b-1s border-t-2 border-r-2 pb-4">
        <h2 className="text-3xl text-black text-center font-bold pt-3 mb-2">
          Audit Module
        </h2>
      </div>

      {/* Main div */}
      <div className="mx-20 mr-4 bg-white">
        {/* Amenities Section */}
        <div className="flex items-center justify-start space-x-2 mt-4 mb-4 ml-3">
          <div className="flex justify-between items-center gap-2 mt-4">
            <div>
              <h2 className="text-xl font-bold">Amenities</h2>
            </div>
            <div
              className="cursor-pointer"
              onClick={() => setIsAmenitiesOpen(!isAmenitiesOpen)}
            >
              {isAmenitiesOpen ? (
                <IoChevronUpCircleOutline />
              ) : (
                <IoChevronDownCircleOutline />
              )}
            </div>

            {/* Info Icon with Tooltip */}
            <div className="relative group">
              <MdInfoOutline className="text-[#20B08E] cursor-pointer" />
              <div className="absolute left-6 top-1/2 transform -translate-y-1/2 bg-black text-white text-sm p-2 rounded invisible group-hover:visible inline-block text-nowrap">
                Info about Amenities <br />
              </div>
            </div>
          </div>
        </div>

        {isAmenitiesOpen && (
          <>
            <div className="flex justify-start items-center ml-6 mb-4">
              <div className="ml-4 md:flex md:justify-between items-center gap-x-9">
                {/* Icons container */}
                <div className="border-2 border-[#20B08E] md:w-[146px] md:h-[100px] flex flex-col items-center">
                  <div>
                    <FaWifi size="50px" color="#20B08E" />
                  </div>
                  <div>
                    <h2 className="text-center font-bold mt-3 text-black">
                      24/7 Access
                    </h2>
                  </div>
                </div>
                <div>
                  <button className="bg-[#20B08E] text-white py-2 px-4 rounded  flex items-center gap-2 cursor-pointer  w-44">
                    <AiOutlineCloudUpload size="24px" />
                    Upload File
                    <input
                      type="file"
                      className="opacity-0 cursor-pointer w-5"
                      onChange={handleAmenitiesUpload}
                    />
                  </button>
                  {amenitiesUploaded && (
                    <div className="flex justify-center">
                      <p className="text-sm mt-1 text-green-600 font-bold">
                        Successfully uploaded
                      </p>
                    </div>
                  )}
                </div>
                <AcceptedCase />
              </div>
            </div>
          </>
        )}

        {/* Space Type Section */}
        <div className="flex items-center justify-start mb-4 ml-3 mt-4">
          <div className="flex justify-between items-center gap-2 mt-4">
            <div>
              <h2 className="text-xl font-bold">Space Type</h2>
            </div>
            <div
              className="cursor-pointer"
              onClick={() => setIsSpaceTypeOpen(!isSpaceTypeOpen)}
            >
              {isSpaceTypeOpen ? (
                <IoChevronUpCircleOutline />
              ) : (
                <IoChevronDownCircleOutline />
              )}
            </div>

            {/* Info Icon with Tooltip */}
            <div className="relative group">
              <MdInfoOutline className="text-[#20B08E] cursor-pointer" />
              <div className="absolute left-6 top-1/2 transform -translate-y-1/2 bg-black text-white text-sm p-2 rounded invisible group-hover:visible inline-block text-nowrap">
                Info about Space Type
              </div>
            </div>
          </div>
        </div>

        {isSpaceTypeOpen && (
          <>
            <div className="flex justify-start items-center ml-6 mb-4">
              <div className="ml-4 md:flex md:justify-between items-center gap-x-9">
                <div className="border-2 border-[#20B08E] md:w-[146px] md:h-[100px] flex flex-col items-center">
                  <div>
                    <FaWifi size="50px" color="#20B08E" />
                  </div>
                  <div>
                    <h2 className="text-center font-bold mt-3 text-black">
                      24/7 Access
                    </h2>
                  </div>
                </div>

                <div>
                  <button className="bg-[#20B08E] text-white py-2 px-4 rounded  flex items-center gap-2 w-44">
                    <AiOutlineCloudUpload size="24px" />
                    Upload File
                    <input
                      type="file"
                      className="opacity-0 cursor-pointer w-5"
                      onChange={handleSpaceTypeUpload}
                    />
                  </button>
                  {spaceTypeUploaded && (
                    <p className="text-sm">Successfully uploaded</p>
                  )}
                </div>
                <RejectedCase reason="This space type was rejected due to poor image quality." />
              </div>
            </div>
          </>
        )}

        {/* General Information Section */}
        <div className="flex items-center justify-start space-x-2 mt-4 mb-4 ml-3">
          <div className="flex justify-between items-center gap-2 mt-6">
            <div>
              <h2 className="text-xl font-bold">General Information</h2>
            </div>
            <div
              className="cursor-pointer"
              onClick={() => setIsGeneralInfoOpen(!isGeneralInfoOpen)}
            >
              {isGeneralInfoOpen ? (
                <IoChevronUpCircleOutline />
              ) : (
                <IoChevronDownCircleOutline />
              )}
            </div>

            {/* Info Icon with Tooltip */}
            <div className="relative group">
              <MdInfoOutline className="text-[#20B08E] cursor-pointer" />
              <div className="absolute left-6 top-1/2 transform -translate-y-1/2 bg-black text-white  p-2 rounded invisible group-hover:visible inline-block text-nowrap text-sm">
                Info about General Information
              </div>
            </div>
          </div>
        </div>

        {isGeneralInfoOpen && (
          <>
            <div className="space-x-2 mt-2 mb-4 ml-6">
              <div className="flex justify-between">
                <div className="flex justify-center">
                  <div className="flex flex-col">
                    <div className="flex ">
                      <h2 className="text-base ml-5">GSTIN</h2>
                    </div>
                    <div className="border-2 shadow-md ml-2 flex justify-center">
                      <input
                        type="text"
                        className="px-2 py-2 text-sm border-none outline-none w-80"
                      />
                    </div>
                  </div>

                  <div className="flex items-end ml-12">
                    <div>
                      <button className="bg-[#20B08E] text-white py-2 px-4 rounded md:mr-4 flex items-center gap-2">
                        <AiOutlineCloudUpload size="24px" />
                        Upload Certificate
                        <input
                          type="file"
                          className="opacity-0 cursor-pointer w-5"
                          onChange={handleGstUpload}
                        />
                      </button>
                    </div>
                    {gstUploaded && (
                      <div>
                        <span className="text-black ml-2">
                          Successfully uploaded
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex items-end mr-24">
                  <button className="bg-[#20B08E] text-white py-2 px-6 rounded text-lg">
                    Submit
                  </button>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </>
  );
};

export default Audit;
