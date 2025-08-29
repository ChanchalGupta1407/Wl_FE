import React, { useState, useEffect } from "react";
import SectionHeader from "../components/SectionHeader";
import AmenityCard from "../components/AmenityCard";
import SpaceTypeCard from "../components/SpaceTypeCard";
import DashboardHeader from "../components/DashboardHeader";
import GSTCard from "../components/GSTCard";
import { Button } from "@mui/material";

import { useGetEntityDetailsQuery } from "../services/EntityManager/Entity/apiEntity";
import { useGetAmenityMasterDataQuery } from "../services/EntityManager/amenity/apiAmenity";
import { useGetSpaceMasterDataQuery } from "../services/EntityManager/spaceTypes/apiSpaceTypes";
import { useGetVerifiedMutation } from "../services/Audit/apiAudit";
import { useUploadDocumentMutation  } from "../services/EntityManager/Audit/apiDoucumentUpload";

const Audit = () => {
  // Collapse/Expand states
  const [isAmenitiesOpen, setIsAmenitiesOpen] = useState(true);
  const [isSpaceTypeOpen, setIsSpaceTypeOpen] = useState(true);
  const [isGSTOpen, setIsGSTOpen] = useState(true);

  // Uploaded states
  const [uploadFile, { isLoading, isError, error }] = useUploadDocumentMutation();
  const [uploadedAmenities, setUploadedAmenities] = useState({});
  const [uploadedSpaceTypes, setUploadedSpaceTypes] = useState({});
  const [uploadedGST, setUploadedGST] = useState(false);
  const [gstFileName, setGstFileName] = useState("");
  const [uploadedGstUrl, setUploadedGstUrl] = useState("");

  const [verificationResponse, setVerificationResponse] = useState(null);

  // Data states
  const [mergedAmenities, setMergedAmenities] = useState([]);
  const [mergedSpaceTypes, setMergedSpaceTypes] = useState([]);
  const [gstNumber, setGstNumber] = useState("");

  // Auth
  const authStr = window?.localStorage?.auth;
  const authObj = JSON.parse(authStr);
  const resId = authObj.user.entity_id;

  // API Hooks - Single upload mutation for all document types
  const { data: masterDataAmenities } = useGetAmenityMasterDataQuery();
  const { data: masterDataSpace } = useGetSpaceMasterDataQuery();
  const { data: fetchedResData, refetch } = useGetEntityDetailsQuery(resId);
  const [getVerified] = useGetVerifiedMutation();
  const [uploadDocument, { isLoading: isUploading }] = useUploadDocumentMutation();

  // Data
  const amenities = fetchedResData?.data?.amenities || [];
  const spaceTypes = fetchedResData?.data?.spacetypes || [];

  // Load existing GST data on component mount
  useEffect(() => {
  if (fetchedResData?.data?.gst_number) {
    setGstNumber(fetchedResData.data.gst_number);
  }
  if (fetchedResData?.data?.gst_certificate_url) {
    setUploadedGstUrl(fetchedResData.data.gst_certificate_url);
    setUploadedGST(true);
  }
}, [fetchedResData]);

  // Effects for merging data
 useEffect(() => {
  if (amenities && amenities.length > 0 && masterDataAmenities && masterDataAmenities.data) {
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

  // Generic upload handler
  const handleDocumentUpload = async (file, entityId, entityType, documentType = null) => {
    if (!file) return null;

    try {
      const response = await uploadDocument({
        file,
        entityId,
        entityType,
        documentType
      }).unwrap();
      
      refetch(); 
      return response;
    } catch (err) {
      console.error(`${entityType} upload failed:`, err);
      throw err;
    }
  };

  // Specific upload handlers using the generic function
  const handleAmenitiesUpload = async (e, amenityId) => {
    const file = e.target.files[0];
    if (!file) return;

    try {
      const response = await handleDocumentUpload(file, amenityId, 'amenity');
      
      setUploadedAmenities((prev) => ({
        ...prev,
        [amenityId]: { 
          url: response.imageUrl || response.fileUrl, 
          uploaded: true,
          fileName: file.name 
        },
      }));
    } catch (err) {
      // Error already logged in handleDocumentUpload
    }
  };

  const handleSpaceTypeUpload = async (e, spaceTypeId) => {
    const file = e.target.files[0];
    if (!file) return;

    try {
      const response = await handleDocumentUpload(file, spaceTypeId, 'spaceType');
      
      setUploadedSpaceTypes((prev) => ({
        ...prev,
        [spaceTypeId]: { 
          url: response.imageUrl || response.fileUrl, 
          uploaded: true,
          fileName: file.name 
        },
      }));
    } catch (err) {
      // Error already logged in handleDocumentUpload
    }
  };

  // GST Upload Handler
  const handleGSTUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    try {
      const response = await handleDocumentUpload(file, resId, 'gst', 'gst_certificate');
      
      setUploadedGST(true);
      setGstFileName(response.fileName || file.name);
      setUploadedGstUrl(response.fileUrl);
    } catch (err) {
      // Error already logged in handleDocumentUpload
      // You can add toast notification here
    }
  };

  // Create request body for audit verification
  const createRequestBody = () => {
    return {
      restaurant_id: resId,
      amenity_details: mergedAmenities.map((amenity) => ({
        name: amenity.title,
        id: amenity.amenity_id,
        image_url: uploadedAmenities[amenity.amenity_id]?.url || amenity.imageUrl,
      })),
      space_details: mergedSpaceTypes.map((spaceType) => ({
        name: spaceType.title,
        id: spaceType.space_id,
        image_url: uploadedSpaceTypes[spaceType.space_id]?.url || spaceType.imageUrl,
      })),
      gst_number: gstNumber,
      gst_certificate_url: uploadedGstUrl,
    };
  };

  // Submit for verification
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
      <DashboardHeader title="Audit" />

      <div className="p-6">
        {/* Amenities */}
        <SectionHeader
          title="Amenities"
          isOpen={isAmenitiesOpen}
          onToggle={() => setIsAmenitiesOpen(!isAmenitiesOpen)}
          infoText="Upload valid images to get each of your selected amenities verified"
        />
        {isAmenitiesOpen && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
            {mergedAmenities.map((amenity) => {
              const verificationResult = verificationResponse?.verifiedAmenities?.find(
                (a) => a.id === amenity.amenity_id
              );
              const rejectionReason = verificationResult?.status === "REJECTED"
                ? verificationResult?.description : null;
              const approvalMessage = verificationResult?.status === "APPROVED"
                ? "Successfully approved" : null;
              const uploaded = uploadedAmenities[amenity.amenity_id]?.uploaded || !!amenity.imageUrl;
              const fileName = uploadedAmenities[amenity.amenity_id]?.fileName;
              
              return (
                <AmenityCard
                  key={amenity.amenity_id}
                  title={amenity.title}
                  uploaded={uploaded}
                  fileName={fileName}
                  onUpload={(e) => handleAmenitiesUpload(e, amenity.amenity_id)}
                  iconSrc={amenity.logo}
                  rejectionReason={rejectionReason}
                  approvalMessage={approvalMessage}
                  isUploading={isUploading}
                  amenityId={amenity.amenity_id}
                />
              );
            })}
          </div>
        )}

        {/* Space Types */}
        <SectionHeader
          title="Space Types"
          isOpen={isSpaceTypeOpen}
          onToggle={() => setIsSpaceTypeOpen(!isSpaceTypeOpen)}
          infoText="Upload valid images to get each of your selected space types verified"
        />
        {isSpaceTypeOpen && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
            {mergedSpaceTypes.map((spaceType) => {
              const verificationResult = verificationResponse?.verifiedSpaceType?.find(
                (s) => s.id === spaceType.space_id
              );
              const rejectionReason = verificationResult?.status === "REJECTED"
                ? verificationResult?.description : null;
              const approvalMessage = verificationResult?.status === "APPROVED"
                ? "Successfully approved" : null;
              const uploaded = uploadedSpaceTypes[spaceType.space_id]?.uploaded || !!spaceType.imageUrl;
              const fileName = uploadedSpaceTypes[spaceType.space_id]?.fileName;
              
              return (
                <SpaceTypeCard
                  key={spaceType.space_id}
                  title={spaceType.title}
                  uploaded={uploaded}
                  fileName={fileName}
                  onUpload={(e) => handleSpaceTypeUpload(e, spaceType.space_id)}
                  rejectionReason={rejectionReason}
                  approvalMessage={approvalMessage}
                  iconSrc={spaceType.logo}
                  isUploading={isUploading}
                />
              );
            })}
          </div>
        )}

        {/* GST Section */}
        <SectionHeader
          title="GST Certificate"
          isOpen={isGSTOpen}
          onToggle={() => setIsGSTOpen(!isGSTOpen)}
          infoText="Upload your GST certificate for verification"
        />
        {isGSTOpen && (
          <div className="mb-8">
            <GSTCard
              handleGstUpload={handleGSTUpload}
              gstUploaded={uploadedGST}
              gstFileName={gstFileName}
              isUploading={isUploading}
              rejectionReason={
                verificationResponse?.gst_verification?.status === "REJECTED"
                  ? verificationResponse?.gst_verification?.statusReason
                  : null
              }
              approvalMessage={
                verificationResponse?.gst_verification?.status === "APPROVED"
                  ? "Successfully approved"
                  : null
              }
              setGstNumber={setGstNumber}
              gstNumber={gstNumber}
            />
          </div>
        )}

        <div className="flex items-center justify-center mt-8 md:mt-0 md:justify-end">
          <Button
            onClick={handleSubmit}
            variant="contained"
            sx={{ bgcolor: "#20b08e" }}
            disabled={isUploading}
          >
            {isUploading ? "Uploading..." : "Submit for Verification"}
          </Button>
        </div>
      </div>
    </>
  );
};

export default Audit;