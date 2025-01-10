import React, { useState } from "react";
import SectionHeader from "../components/SectionHeader";
import AmenityCard from "../components/AmenityCard";
import SpaceTypeCard from "../components/SpaceTypeCard";
import Header from "../components/Header";
import GSTCard from "../components/GSTCard";

const Audit = () => {
  // State to control collapse/expand
  const [isAmenitiesOpen, setIsAmenitiesOpen] = useState(true);
  const [isSpaceTypeOpen, setIsSpaceTypeOpen] = useState(true);
  const [isGeneralInfoOpen, setIsGeneralInfoOpen] = useState(true);

  // State to track file uploads
  const [amenitiesUploaded, setAmenitiesUploaded] = useState(false);
  const [spaceTypeUploaded, setSpaceTypeUploaded] = useState(false);
  const [gstUploaded, setGstUploaded] = useState(false);
  const [gstFileName, setGstFileName] = useState("");

  // Handle file upload for Amenities
  const handleAmenitiesUpload = (e) => {
    if (e.target.files.length > 0) {
      console.log(e.target.files);
      setAmenitiesUploaded(true);
    }
  };

  // Handle file upload for Space Type
  const handleSpaceTypeUpload = (e) => {
    if (e.target.files.length > 0) {
      console.log(e.target.files);
      setSpaceTypeUploaded(true);
    }
  };

  // Handle file upload for GST Certificate
  const handleGST = () => {

  }
  const handleGstUpload = (e) => {
    if (e.target.files.length > 0) {
      setGstFileName(e.target.files[0].name);
      setGstUploaded(true);
    }
  };

  return (
    <>
      <Header
        title="Audit"
        zIndex={40}
        className="shadow-xl border-b-1s border-t-2 border-r-2"
      />
      <div className="m-6 bg-white p-6 rounded-lg shadow-lg">
        <SectionHeader
          title="Amenities"
          isOpen={isAmenitiesOpen}
          onToggle={() => setIsAmenitiesOpen(!isAmenitiesOpen)}
          infoText="Upload valid images to get each of your selected amenities verified"
        />
        {isAmenitiesOpen && (
          <AmenityCard
            title="24/7 Access"
            uploaded={amenitiesUploaded}
            onUpload={handleAmenitiesUpload}
            iconSrc={"https://img.icons8.com/?size=100&id=HSB537aMhYRZ&format=png&color=000000"}
          />
        )}

        <SectionHeader
          title="Space Types"
          isOpen={isSpaceTypeOpen}
          onToggle={() => setIsSpaceTypeOpen(!isSpaceTypeOpen)}
          infoText="Upload valid images to get each of your selected space types verified"
        />
        {isSpaceTypeOpen && (
          <SpaceTypeCard
            title="24/7 Access"
            uploaded={spaceTypeUploaded}
            onUpload={handleSpaceTypeUpload}
            rejectionReason="This space type was rejected due to poor image quality."
            iconSrc={"https://img.icons8.com/?size=100&id=tlyGjVXnlqUW&format=png&color=000000"}
          />
        )}

        <SectionHeader
          title="GSTIN"
          isOpen={isGeneralInfoOpen}
          onToggle={() => setIsGeneralInfoOpen(!isGeneralInfoOpen)}
          infoText="Upload yor GST certificate to get verified"
        />
        {isGeneralInfoOpen && (
          <GSTCard handleGstUpload={handleGstUpload} gstUploaded={gstUploaded} />
        )}
        <div className="flex items-center justify-center md:justify-end">
          <button className="background text-white py-2 px-6 rounded text-lg mt-4 md:mt-0">
            Submit
          </button>
        </div>
      </div>
    </>
  );
};

export default Audit;