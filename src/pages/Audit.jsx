import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import SectionHeader from '../components/SectionHeader';
import AmenityCard from '../components/AmenityCard';
import SpaceTypeCard from '../components/SpaceTypeCard';
import DashboardHeader from '../components/DashboardHeader';
import GSTCard from '../components/GSTCard';
import { Button } from '@mui/material';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  useGetAmenityMasterDataQuery,
  useGetEntityDetailsQuery,
  useGetSpaceMasterDataQuery,
  useUploadDocumentMutation,
  useGetVerifiedMutation,
} from '@services/entityManagerApi';
import { processEntityData } from '../utils/auditHelpers';

import toastService from '../utils/toastService';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';

const Audit = () => {
  // Collapse/Expand states
  const [isAmenitiesOpen, setIsAmenitiesOpen] = useState(true);
  const [isSpaceTypeOpen, setIsSpaceTypeOpen] = useState(true);
  const [isGSTOpen, setIsGSTOpen] = useState(true);
  const location = useLocation();

  // Uploaded states
  const [uploadedAmenities, setUploadedAmenities] = useState({});
  const [uploadedSpaceTypes, setUploadedSpaceTypes] = useState({});
  const [uploadedGST, setUploadedGST] = useState(false);
  const [gstFileName, setGstFileName] = useState('');
  const [uploadedGstUrl, setUploadedGstUrl] = useState('');
  const [verificationResponse, setVerificationResponse] = useState(null);

  // Data states
  const [displayAmenities, setDisplayAmenities] = useState([]);
  const [displaySpaceTypes, setDisplaySpaceTypes] = useState([]);
  const [gstNumber, setGstNumber] = useState('');

  // Auth
  const { entity_id } = useSelector((store) => store.auth.user);

  // API Hooks
  const { data: masterDataAmenities = {} } = useGetAmenityMasterDataQuery();
  const { data: masterDataSpace = {} } = useGetSpaceMasterDataQuery();
  const { data: fetchedResData = {}, refetch } = useGetEntityDetailsQuery({
    id: entity_id,
  });

  const [uploadDocument] = useUploadDocumentMutation();

  const [isAmenityUploading, setIsAmenityUploading] = useState({});
  const [isSpaceTypeUploading, setIsSpaceTypeUploading] = useState({});
  const [isGstUploading, setIsGstUploading] = useState(false);
  const [getVerified] = useGetVerifiedMutation();
  useEffect(() => {
    if (fetchedResData?.data) {
      // GST Data
      if (fetchedResData.data.gst_number) {
        setGstNumber(fetchedResData.data.gst_number);
      }
      if (fetchedResData.data.gst_certificate_url) {
        setUploadedGstUrl(fetchedResData.data.gst_certificate_url);
        setUploadedGST(true);
        if (fetchedResData.data.gst_certificate_filename) {
          setGstFileName(fetchedResData.data.gst_certificate_filename);
        } else {
          const urlParts = fetchedResData.data.gst_certificate_url.split('/');
          const filename = urlParts[urlParts.length - 1] || 'gst_certificate.pdf';
          setGstFileName(filename);
        }
      }

      // Amenities Data
      const { displayData: amenityDisplayData, existingUploads: amenityExistingUploads } =
        processEntityData(fetchedResData.data.amenities, masterDataAmenities.masterData, 'amenity');
      setDisplayAmenities(amenityDisplayData);
      setUploadedAmenities(amenityExistingUploads);

      // Space Types Data
      const { displayData: spaceTypeDisplayData, existingUploads: spaceTypeExistingUploads } =
        processEntityData(fetchedResData.data.spacetypes, masterDataSpace.masterData, 'spacetype');
      setDisplaySpaceTypes(spaceTypeDisplayData);
      setUploadedSpaceTypes(spaceTypeExistingUploads);
    }
  }, [fetchedResData, masterDataAmenities, masterDataSpace]);

  // Generic upload handler
  const handleDocumentUpload = async (file, entityId, entityType, documentType = null) => {
    if (!file) return null;

    try {
      const response = await uploadDocument({
        file,
        entityId,
        entityType,
        documentType,
      }).unwrap();
      refetch();
      return response;
    } catch (err) {
      console.error(`${entityType} upload failed:`, err);
      throw err;
    }
  };

  const handleAmenitiesUpload = async (e, amenityId) => {
    const file = e.target.files[0];
    if (!file) return;
    const validImageTypes = ['image/jpeg', 'image/png', 'image/jpg'];

    if (!validImageTypes.includes(file.type)) {
      toastService.error('Please upload only JPEG, JPG, or PNG images');
      return;
    }
    setIsAmenityUploading((prev) => ({ ...prev, [amenityId]: true }));
    const toastId = toastService.loading('Uploading amenity image...');

    try {
      const response = await handleDocumentUpload(file, amenityId, 'amenity');

      setUploadedAmenities((prev) => {
        const newState = {
          ...prev,
          [amenityId]: {
            url: response.imageUrl || response.fileUrl,
            uploaded: true,
            fileName: file.name,
          },
        };
        return newState;
      });

      setDisplayAmenities((prev) =>
        prev.map((a) =>
          a.id === amenityId ? { ...a, imageUrl: response.imageUrl || response.fileUrl } : a,
        ),
      );

      toastService.update(toastId, {
        render: 'Amenity image uploaded successfully!',
        type: 'success',
        isLoading: false,
        autoClose: 3000,
      });
    } catch (err) {
      console.error('Amenity upload error:', err);
      toastService.update(toastId, {
        render: 'Failed to upload amenity image. Please try again.',
        type: 'error',
        isLoading: false,
        autoClose: 5000,
      });
    } finally {
      setIsAmenityUploading((prev) => ({ ...prev, [amenityId]: false }));
    }
  };

  const handleSpaceTypesUpload = async (e, spaceTypeId) => {
    const file = e.target.files[0];
    if (!file) return;
    const validImageTypes = ['image/jpeg', 'image/png', 'image/jpg'];

    if (!validImageTypes.includes(file.type)) {
      toastService.error('Please upload only JPEG, JPG, or PNG images');
      return;
    }
    setIsSpaceTypeUploading((prev) => ({ ...prev, [spaceTypeId]: true }));
    const toastId = toastService.loading('Uploading space type image...');

    try {
      const response = await handleDocumentUpload(file, spaceTypeId, 'spaceType');

      setUploadedSpaceTypes((prev) => {
        const newState = {
          ...prev,
          [spaceTypeId]: {
            url: response.imageUrl || response.fileUrl,
            uploaded: true,
            fileName: file.name,
          },
        };
        return newState;
      });

      setDisplaySpaceTypes((prev) =>
        prev.map((s) =>
          s.id === spaceTypeId ? { ...s, imageUrl: response.imageUrl || response.fileUrl } : s,
        ),
      );

      toastService.update(toastId, {
        render: 'Space type image uploaded successfully!',
        type: 'success',
        isLoading: false,
        autoClose: 3000,
      });
    } catch (err) {
      console.error('Space Type upload error:', err);
      toastService.update(toastId, {
        render: 'Failed to upload space type image. Please try again.',
        type: 'error',
        isLoading: false,
        autoClose: 5000,
      });
    } finally {
      setIsSpaceTypeUploading((prev) => ({ ...prev, [spaceTypeId]: false }));
    }
  };

  // GST Upload Handler
  const handleGSTUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const validImageTypes = ['image/jpeg', 'image/png', 'image/jpg'];
    const validDocumentTypes = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    ];

    if (![...validImageTypes, ...validDocumentTypes].includes(file.type)) {
      toastService.error(
        'Invalid file format. Please upload JPEG, JPG, PNG images or PDF/DOC/DOCX documents',
      );
      return;
    }
    setIsGstUploading(true);
    const toastId = toastService.loading('Uploading GST certificate...');

    try {
      const response = await handleDocumentUpload(file, entity_id, 'gst', 'gst_certificate');
      setUploadedGST(true);
      setGstFileName(response.fileName || file.name);
      setUploadedGstUrl(response.fileUrl);
      toastService.update(toastId, {
        render: 'GST certificate uploaded successfully!',
        type: 'success',
        isLoading: false,
        autoClose: 3000,
      });
    } catch (err) {
      console.error('GST upload error:', err);
      toastService.update(toastId, {
        render: 'Failed to upload GST certificate. Please try again.',
        type: 'error',
        isLoading: false,
        autoClose: 5000,
      });
    } finally {
      setIsGstUploading(false);
    }
  };

  // Create request body for audit verification
  const createRequestBody = () => {
    const verifications = [];

    displayAmenities.forEach((amenity) => {
      const imageUrl = uploadedAmenities[amenity.id]?.url || amenity.imageUrl;
      if (imageUrl) {
        verifications.push({
          type: 'amenity',
          id: amenity.id,
          imageUrl: imageUrl,
        });
      }
    });

    displaySpaceTypes.forEach((spaceType) => {
      const imageUrl = uploadedSpaceTypes[spaceType.id]?.url || spaceType.imageUrl;
      if (imageUrl) {
        verifications.push({
          type: 'spaceType',
          id: spaceType.id,
          imageUrl: imageUrl,
        });
      }
    });

    if (gstNumber && uploadedGstUrl) {
      verifications.push({
        type: 'gst',
        gstNumber: gstNumber,
        imageUrl: uploadedGstUrl,
      });
    }

    console.log('Audit.jsx - Request Body Verifications:', verifications);
    return {
      entityId: entity_id,
      verifications: verifications,
    };
  };

  // Submit for verification
  const handleSubmit = async () => {
    const requestBody = createRequestBody();

    const gstVerification = requestBody.verifications.find((v) => v.type === 'gst');
    if (!gstVerification || !gstVerification.gstNumber || !gstVerification.gstNumber.trim()) {
      toastService.error('Please enter GST number.');
      return;
    }

    const gstRegex = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;
    if (!gstRegex.test(gstVerification.gstNumber)) {
      toastService.error('Invalid GST number format.');
      return;
    }

    if (!gstVerification.imageUrl) {
      toastService.error('Please upload GST certificate.');
      return;
    }

    const missingAmenityImage = requestBody.verifications.find(
      (v) => v.type === 'amenity' && !v.imageUrl,
    );
    if (missingAmenityImage) {
      const amenityName =
        displayAmenities.find((a) => a.id === missingAmenityImage.id)?.title || 'an amenity';
      toastService.error(`Please upload an image for amenity: ${amenityName}`);
      return;
    }

    const missingSpaceTypeImage = requestBody.verifications.find(
      (v) => v.type === 'spaceType' && !v.imageUrl,
    );
    if (missingSpaceTypeImage) {
      const spaceTypeName =
        displaySpaceTypes.find((s) => s.id === missingSpaceTypeImage.id)?.title || 'a space type';
      toastService.error(`Please upload an image for space type: ${spaceTypeName}`);
      return;
    }

    try {
      const response = await getVerified(requestBody).unwrap();
      const processedResponse = {
        verifiedAmenities: [],
        verifiedSpaceType: [],
        gst_verification: null,
      };

      response.data.map((item) => {
        if (item.type === 'amenity') {
          processedResponse.verifiedAmenities.push({
            id: item.id,
            status: item.status.toUpperCase(),
            description: item.verificationResults,
          });
        } else if (item.type === 'spaceType') {
          processedResponse.verifiedSpaceType.push({
            id: item.id,
            status: item.status.toUpperCase(),
            description: item.verificationResults,
          });
        } else if (item.type === 'gst') {
          processedResponse.gst_verification = {
            status: item.status.toUpperCase(),
            statusReason: item.verificationResults,
          };
        }
      });

      setVerificationResponse(processedResponse);
      toastService.success('Verification request submitted successfully!');
    } catch (error) {
      console.error('Verification error:', error);
      toastService.error('Failed to submit verification request. Please try again.');
    }
  };

  const isAnyUploading =
    isGstUploading ||
    Object.values(isAmenityUploading).some(Boolean) ||
    Object.values(isSpaceTypeUploading).some(Boolean);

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
            {displayAmenities.map((amenity) => {
              const verificationResult = verificationResponse?.verifiedAmenities?.find(
                (a) => a.id === amenity.id,
              );
              const rejectionReason =
                verificationResult?.status === 'REJECTED' ? verificationResult?.description : null;
              const approvalMessage =
                verificationResult?.status === 'APPROVED' ? 'Successfully approved' : null;
              const uploaded = uploadedAmenities[amenity.id]?.uploaded || !!amenity.imageUrl;
              const fileName = uploadedAmenities[amenity.id]?.fileName;

              return (
                <AmenityCard
                  key={amenity.id}
                  title={amenity.title}
                  uploaded={uploaded}
                  icon={amenity.icon}
                  imageUrl={amenity.imageUrl}
                  fileName={fileName}
                  rejectionReason={rejectionReason}
                  approvalMessage={approvalMessage}
                  onUpload={(e) => handleAmenitiesUpload(e, amenity.id)}
                  isUploading={isAmenityUploading[amenity.id]}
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
            {displaySpaceTypes.map((spaceType) => {
              const verificationResult = verificationResponse?.verifiedSpaceType?.find(
                (s) => s.id === spaceType.id,
              );
              const rejectionReason =
                verificationResult?.status === 'REJECTED' ? verificationResult?.description : null;
              const approvalMessage =
                verificationResult?.status === 'APPROVED' ? 'Successfully approved' : null;
              const uploaded = uploadedSpaceTypes[spaceType.id]?.uploaded || !!spaceType.imageUrl;
              const fileName = uploadedSpaceTypes[spaceType.id]?.fileName;

              return (
                <SpaceTypeCard
                  key={`spacetype-${spaceType.id}`}
                  title={spaceType.title}
                  uploaded={uploaded}
                  fileName={fileName}
                  onUpload={(e) => handleSpaceTypesUpload(e, spaceType.id)}
                  rejectionReason={rejectionReason}
                  approvalMessage={approvalMessage}
                  icon={spaceType.icon}
                  imageUrl={spaceType.imageUrl}
                  isUploading={isSpaceTypeUploading[spaceType.id]}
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
              isUploading={isGstUploading}
              rejectionReason={
                verificationResponse?.gst_verification?.status === 'REJECTED'
                  ? verificationResponse?.gst_verification?.statusReason
                  : null
              }
              approvalMessage={
                verificationResponse?.gst_verification?.status === 'APPROVED'
                  ? 'Successfully approved'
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
            sx={{ bgcolor: '#20b08e' }}
            disabled={isAnyUploading}
          >
            {isAnyUploading ? 'Uploading...' : 'Submit for Verification'}
          </Button>
        </div>
      </div>
    </>
  );
};
export default Audit;
