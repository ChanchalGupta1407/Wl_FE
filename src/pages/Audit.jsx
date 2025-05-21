import React, { useState, useEffect } from "react";
import SectionHeader from "../components/SectionHeader";
import AmenityCard from "../components/AmenityCard";
import SpaceTypeCard from "../components/SpaceTypeCard";
import Header from "../components/Header";
import GSTCard from "../components/GSTCard";
import { useGetEntityDetailsQuery } from "../services/Entity Manager/Entity/apiEntity";
import { useGetAmenityMasterDataQuery } from "../services/Entity Manager/amenity/apiAmenity";
import { useGetSpaceMasterDataQuery } from "../services/Entity Manager/spaceTypes/apiSpaceTypes";
import { useGetVerifiedMutation } from "../services/Audit/apiAudit";
import { Button } from "@mui/material";

const Audit = () => {
  // State to control collapse/expand
  const [isAmenitiesOpen, setIsAmenitiesOpen] = useState(true);
  const [isSpaceTypeOpen, setIsSpaceTypeOpen] = useState(true);
  const [isGeneralInfoOpen, setIsGeneralInfoOpen] = useState(true);

  // State to track file uploads
  const [uploadedAmenities, setUploadedAmenities] = useState({});
  const [uploadedSpaceTypes, setUploadedSpaceTypes] = useState({});
  const [uploadedGstUrl, setUploadedGstUrl] = useState("");
  const [gstFileName, setGstFileName] = useState("");
  const [verificationResponse, setVerificationResponse] = useState(null);

  const [mergedAmenities, setMergedAmenities] = useState([]);
  const [mergedSpaceTypes, setMergedSpaceTypes] = useState([]);
  const [gstNumber, setGstNumber] = useState("");

  const authStr = window?.localStorage?.auth;
  const authObj = JSON.parse(authStr);
  const resId = authObj.user.entity_id;
  const { data: masterDataAmenities } = useGetAmenityMasterDataQuery();
  const { data: masterDataSpace } = useGetSpaceMasterDataQuery();
  const { data: fetchedResData, refetch } = useGetEntityDetailsQuery(resId);

  const amenities = fetchedResData?.data?.amenities || [];
  const spaceTypes = fetchedResData?.data?.spacetypes || [];

  const [getVerified] = useGetVerifiedMutation();

  useEffect(() => {
    if (amenities.length > 0 && masterDataAmenities) {
      const merged = amenities.map((item) => {
        const matchingMaster = masterDataAmenities.data.find(
          (master) => master._id === item.amenity_id
        );
        if (matchingMaster) {
          return {
            ...item,
            title: matchingMaster.title,
            logo: matchingMaster.logo,
          };
        }
        return item;
      });
      setMergedAmenities(merged);
    }
  }, [amenities, masterDataAmenities]);

  useEffect(() => {
    if (spaceTypes.length > 0 && masterDataSpace) {
      const merged = spaceTypes.map((item) => {
        const matchingMaster = masterDataSpace.data.find(
          (master) => master._id === item.space_id
        );
        if (matchingMaster) {
          return {
            ...item,
            title: matchingMaster.title,
            logo: matchingMaster.logo,
          };
        }
        return item;
      });
      setMergedSpaceTypes(merged);
    }
  }, [spaceTypes, masterDataSpace]);

  const handleFileUpload = async (file, type, id) => {
    if (!file) return;

    const data = new FormData();
    data.append("file", file);
    data.append("upload_preset", "restaurant-images");
    data.append("cloud_name", "drwwaz5g9");

    try {
      const response = await fetch(
        "https://api.cloudinary.com/v1_1/drwwaz5g9/image/upload",
        {
          method: "POST",
          body: data,
        }
      );
      const result = await response.json();

      if (response.ok) {
        if (type === "amenity") {
          setUploadedAmenities((prev) => ({
            ...prev,
            [id]: { url: result.secure_url, uploaded: true },
          }));
        } else if (type === "spaceType") {
          setUploadedSpaceTypes((prev) => ({
            ...prev,
            [id]: { url: result.secure_url, uploaded: true },
          }));
        } else if (type === "gst") {
          setUploadedGstUrl(result.secure_url);
          setGstFileName(file.name);
        }
      } else {
        console.error("Cloudinary upload failed", result);
      }
    } catch (error) {
      console.error("Error uploading image to Cloudinary:", error);
    }
  };

  // Handle file upload for Amenities
  const handleAmenitiesUpload = (e, amenityId) => {
    const file = e.target.files[0];
    handleFileUpload(file, "amenity", amenityId);
  };

  // Handle file upload for Space Type
  const handleSpaceTypeUpload = (e, spaceTypeId) => {
    const file = e.target.files[0];
    handleFileUpload(file, "spaceType", spaceTypeId);
  };

  // Handle file upload for GST Certificate
  const handleGstUpload = (e) => {
    const file = e.target.files[0];
    handleFileUpload(file, "gst");
  };

  // Create request body for audit verification
  const createRequestBody = () => {
    return {
      restaurant_id: resId,
      gst_details: {
        gst_number: gstNumber,
        gst_certificate: uploadedGstUrl,
      },
      amenity_details: mergedAmenities.map((amenity) => ({
        name: amenity.title,
        id: amenity.amenity_id,
        image_url: uploadedAmenities[amenity.amenity_id]?.url || amenity.logo,
      })),
      space_details: mergedSpaceTypes.map((spaceType) => ({
        name: spaceType.title,
        id: spaceType.space_id,
        image_url:
          uploadedSpaceTypes[spaceType.space_id]?.url || spaceType.logo,
      })),
    };
  };

  // Handle form submission
  const handleSubmit = async () => {
    const requestBody = createRequestBody();
    try {
      const response = await getVerified(requestBody).unwrap();
      setVerificationResponse(response);
      console.log("Verification response:", response);
    } catch (error) {
      console.error("Verification error:", error);
    }
  };

  return (
    <>
      {/* <Header
        title="Audit"
        zIndex={40}
        className="shadow-xl border-b-1s border-t-2 border-r-2"
      /> */}
      <div className="m-0 md:m-6 bg-white p-4 md:p-6 rounded-lg shadow-lg">
        <SectionHeader
          title="Amenities"
          isOpen={isAmenitiesOpen}
          onToggle={() => setIsAmenitiesOpen(!isAmenitiesOpen)}
          infoText="Upload valid images to get each of your selected amenities verified"
        />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          {mergedAmenities &&
            mergedAmenities.map((amenity) => {
              const verificationResult =
                verificationResponse?.verifiedAmenities?.find(
                  (a) => a.id === amenity.amenity_id
                );
              const rejectionReason =
                verificationResult?.status === "REJECTED"
                  ? verificationResult?.description
                  : null;
              const approvalMessage =
                verificationResult?.status === "APPROVED"
                  ? "Successfully approved"
                  : null;
              const uploaded = uploadedAmenities[amenity.amenity_id]?.uploaded;
              return (
                <AmenityCard
                  key={amenity.amenity_id} // Assuming each amenity has a unique id
                  title={amenity.title}
                  uploaded={uploaded}
                  onUpload={(e) => handleAmenitiesUpload(e, amenity.amenity_id)}
                  iconSrc={amenity.logo}
                  rejectionReason={rejectionReason}
                  approvalMessage={approvalMessage}
                  amenityId={amenity.amenity_id}
                />
              );
            })}
        </div>

        <SectionHeader
          title="Space Types"
          isOpen={isSpaceTypeOpen}
          onToggle={() => setIsSpaceTypeOpen(!isSpaceTypeOpen)}
          infoText="Upload valid images to get each of your selected space types verified"
        />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          {isSpaceTypeOpen &&
            mergedSpaceTypes.map((spaceType) => {
              const verificationResult =
                verificationResponse?.verifiedSpaceType?.find(
                  (s) => s.id === spaceType.space_id
                );
              const rejectionReason =
                verificationResult?.status === "REJECTED"
                  ? verificationResult?.description
                  : null;
              const approvalMessage =
                verificationResult?.status === "APPROVED"
                  ? "Successfully approved"
                  : null;
              const uploaded = uploadedSpaceTypes[spaceType.space_id]?.uploaded;
              return (
                <SpaceTypeCard
                  key={spaceType.space_id} // Assuming each space type has a unique id
                  title={spaceType.title}
                  uploaded={uploaded}
                  onUpload={(e) => handleSpaceTypeUpload(e, spaceType.space_id)}
                  rejectionReason={rejectionReason}
                  approvalMessage={approvalMessage}
                  iconSrc={spaceType.logo}
                />
              );
            })}
        </div>
        <SectionHeader
          title="GSTIN"
          isOpen={isGeneralInfoOpen}
          onToggle={() => setIsGeneralInfoOpen(!isGeneralInfoOpen)}
          infoText="Upload your GST certificate to get verified"
        />
        {isGeneralInfoOpen && (
          <GSTCard
            handleGstUpload={handleGstUpload}
            gstUploaded={!!uploadedGstUrl}
            gstFileName={gstFileName}
            rejectionReason={
              verificationResponse?.gst_verification?.statusReason
            }
            approvalMessage={
              verificationResponse?.gst_verification?.status === "APPROVED"
                ? "Successfully approved"
                : null
            }
            setGstNumber={setGstNumber} // Pass the setter function
          />
        )}
        <div className="flex items-center justify-center md:justify-end">
          <Button onClick={handleSubmit} variant="contained" sx={{bgcolor: "#20b08e"}}>
            Submit
          </Button>
        </div>
      </div>
    </>
  );
};

export default Audit;
