import React, { useState, useEffect } from 'react';
import Icon from '../components/Icon/Icon';
import { useSelector } from 'react-redux';
import SectionHeader from '../components/SectionHeader';
import AmenityCard from '../components/AmenityCard';
import SpaceTypeCard from '../components/SpaceTypeCard';
import DashboardHeader from '../components/DashboardHeader';
import GSTCard from '../components/GSTCard';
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
// import { getIconUrl } from '@deotech-solutions/icon-library'; // Removed eager import
import Button from '../components/common/Button';

const Audit = () => {
  const [checkCircleIconUrl, setCheckCircleIconUrl] = useState('');

  useEffect(() => {
    let mounted = true;
    const fetchIcons = async () => {
      try {
        const { getIconUrl } = await import('@deotech-solutions/icon-library');
        if (mounted) {
          setCheckCircleIconUrl(await getIconUrl('ApprovedBooking'));
        }
      } catch (error) {
        console.error('Failed to load icons', error);
      }
    };
    fetchIcons();
    return () => {
      mounted = false;
    };
  }, []);
  // Collapse/Expand states
  const [isAmenitiesOpen, setIsAmenitiesOpen] = useState(true);
  const [isSpaceTypeOpen, setIsSpaceTypeOpen] = useState(true);
  const [isGSTOpen, setIsGSTOpen] = useState(true);
  const location = useLocation();

  // Uploaded states
  const [uploadedAmenities, setUploadedAmenities] = useState({});
  const [uploadedSpaceTypes, setUploadedSpaceTypes] = useState({});
  const [isNewGstUploadPending, setIsNewGstUploadPending] = useState(false);
  const [gstFileName, setGstFileName] = useState('');
  const [uploadedGstUrl, setUploadedGstUrl] = useState('');
  const [verificationResponse, setVerificationResponse] = useState(null);
  const [pendingAmenityUploads, setPendingAmenityUploads] = useState({}); // New state for pending amenity uploads
  const [pendingSpaceTypeUploads, setPendingSpaceTypeUploads] = useState({}); // New state for pending space type uploads
  const [isGstVerified, setIsGstVerified] = useState(false); // New state for GST verification status
  const [gstAuditStatus, setGstAuditStatus] = useState('pending'); // Make gstAuditStatus a state variable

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
      if (fetchedResData.data.gst?.gstNumber) {
        setGstNumber(fetchedResData.data.gst.gstNumber);
      }
      // Only set uploadedGstUrl from fetchedData if it hasn't been set by a local upload
      if (!uploadedGstUrl && fetchedResData.data.gst?.fileUrl) {
        setUploadedGstUrl(fetchedResData.data.gst.fileUrl);
        // Do not set isNewGstUploadPending here, as it's for existing files
        // setUploadedGST(true); // Removed
        // Extract filename from fileUrl if gst_certificate_filename is not available
        if (fetchedResData.data.gst?.fileUrl) {
          const urlParts = fetchedResData.data.gst.fileUrl.split('/');
          const filename = urlParts[urlParts.length - 1] || 'gst_certificate.pdf';
          setGstFileName(filename);
        }
      }
      setIsGstVerified(fetchedResData.data.gst?.status === 'Approved');
      setGstAuditStatus(fetchedResData.data.gst?.status?.toLowerCase() || 'pending');

      // Amenities Data
      const { displayData: amenityDisplayData } = processEntityData(
        fetchedResData.data.amenities,
        masterDataAmenities.masterData || [],
        'amenity',
      );

      // Merge fetched data with locally uploaded amenities
      const mergedAmenities = amenityDisplayData.map((amenity) => ({
        ...amenity,
        imageUrl: pendingAmenityUploads[amenity.id]?.url || amenity.imageUrl,
      }));
      setDisplayAmenities(mergedAmenities);

      // Space Types Data
      const { displayData: spaceTypeDisplayData } = processEntityData(
        fetchedResData.data.spacetypes,
        masterDataSpace.masterData || [],
        'spacetype',
      );

      // Merge fetched data with locally uploaded space types
      const mergedSpaceTypes = spaceTypeDisplayData.map((spaceType) => ({
        ...spaceType,
        imageUrl: pendingSpaceTypeUploads[spaceType.id]?.url || spaceType.imageUrl,
      }));
      setDisplaySpaceTypes(mergedSpaceTypes);
    }
  }, [fetchedResData, masterDataAmenities, masterDataSpace, uploadedAmenities, uploadedSpaceTypes]);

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

      setPendingAmenityUploads((prev) => ({
        ...prev,
        [amenityId]: {
          url: response.imageUrl || response.fileUrl,
          uploaded: true,
          fileName: file.name,
        },
      }));

      setUploadedAmenities((prev) => {
        const newState = {
          ...prev,
          [amenityId]: {
            uploaded: true,
            fileName: file.name,
          },
        };
        return newState;
      });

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

      setPendingSpaceTypeUploads((prev) => ({
        ...prev,
        [spaceTypeId]: {
          url: response.imageUrl || response.fileUrl,
          uploaded: true,
          fileName: file.name,
        },
      }));

      setUploadedSpaceTypes((prev) => {
        const newState = {
          ...prev,
          [spaceTypeId]: {
            uploaded: true,
            fileName: file.name,
          },
        };
        return newState;
      });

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
      setIsNewGstUploadPending(true);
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
      const isPendingOrRejected = amenity.status !== 'Approved';
      const hasNewUpload = !!pendingAmenityUploads[amenity.id]?.url;
      const imageUrlToSend = pendingAmenityUploads[amenity.id]?.url || amenity.imageUrl;

      if (isPendingOrRejected && hasNewUpload && imageUrlToSend) {
        verifications.push({
          type: 'amenity',
          id: amenity.id,
          imageUrl: imageUrlToSend,
        });
      }
    });

    displaySpaceTypes.forEach((spaceType) => {
      const isPendingOrRejected = spaceType.status !== 'Approved';
      const hasNewUpload = !!pendingSpaceTypeUploads[spaceType.id]?.url;
      const imageUrlToSend = pendingSpaceTypeUploads[spaceType.id]?.url || spaceType.imageUrl;

      if (isPendingOrRejected && hasNewUpload && imageUrlToSend) {
        verifications.push({
          type: 'spaceType',
          id: spaceType.id,
          imageUrl: imageUrlToSend,
        });
      }
    });

    if (gstNumber && uploadedGstUrl) {
      const isGstPendingOrRejected = gstAuditStatus !== 'approved';
      const hasNewGstUpload = isNewGstUploadPending;

      if (isGstPendingOrRejected && hasNewGstUpload) {
        verifications.push({
          type: 'gst',
          gstNumber: gstNumber,
          imageUrl: uploadedGstUrl,
        });
      }
    }

    return {
      entityId: entity_id,
      verifications: verifications,
    };
  };

  // Submit for verification
  const handleSubmit = async () => {
    const requestBody = createRequestBody();

    const gstVerification = requestBody.verifications.find((v) => v.type === 'gst');

    if (gstVerification) {
      if (!gstVerification.gstNumber || !gstVerification.gstNumber.trim()) {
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
            description: item.verificationDetails, // Corrected from verificationResults
            imageUrl: item.imageUrl, // Assuming imageUrl is returned in verification response
          });
          setDisplayAmenities((prev) =>
            prev.map((amenity) =>
              amenity.id === item.id
                ? {
                    ...amenity,
                    imageUrl: item.imageUrl,
                    bedrockResponse: item.verificationDetails,
                    status: item.status,
                  }
                : amenity,
            ),
          );
        } else if (item.type === 'spaceType') {
          processedResponse.verifiedSpaceType.push({
            id: item.id,
            status: item.status.toUpperCase(),
            description: item.verificationDetails, // Corrected from verificationResults
            imageUrl: item.imageUrl, // Assuming imageUrl is returned in verification response
          });
          setDisplaySpaceTypes((prev) =>
            prev.map((spaceType) =>
              spaceType.id === item.id
                ? {
                    ...spaceType,
                    imageUrl: item.imageUrl,
                    bedrockResponse: item.verificationDetails,
                    status: item.status,
                  }
                : spaceType,
            ),
          );
        } else if (item.type === 'gst') {
          processedResponse.gst_verification = {
            status: item.status.toUpperCase(),
            statusReason: item.verificationDetails, // Corrected from verificationResults
            imageUrl: item.imageUrl, // Assuming imageUrl is returned in verification response
          };
          setUploadedGstUrl(item.imageUrl); // Update GST URL with verified one
          setGstNumber(item.gstNumber); // Update GST Number with verified one
          setIsNewGstUploadPending(false); // Reset isNewGstUploadPending to false after successful verification
        }
      });

      setPendingAmenityUploads({}); // Clear pending amenity uploads
      setPendingSpaceTypeUploads({}); // Clear pending space type uploads
      setVerificationResponse(processedResponse);
      setGstAuditStatus(processedResponse.gst_verification?.status?.toLowerCase() || 'pending'); // Update gstAuditStatus
      toastService.success('Verification request submitted successfully!');
      refetch(); // Add this line to refetch entity details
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
      <div className="px-4 py-2">
        {/* Amenities */}
        <SectionHeader
          title="Amenities"
          isOpen={isAmenitiesOpen}
          onToggle={() => setIsAmenitiesOpen(!isAmenitiesOpen)}
          infoText="Upload valid images to get each of your selected amenities verified"
        />
        {isAmenitiesOpen && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
            {displayAmenities.length > 0 ? (
              displayAmenities.map((amenity) => {
                const rejectionReason =
                  amenity.status === 'Rejected' ? amenity.verificationResult : null;
                const approvalMessage =
                  amenity.status === 'Approved' ? 'Successfully approved' : null;
                const uploaded = pendingAmenityUploads[amenity.id]?.uploaded || !!amenity.imageUrl;
                const fileName = pendingAmenityUploads[amenity.id]?.fileName;
                const currentImageUrl =
                  amenity.status === 'Approved' && amenity.imageUrl
                    ? amenity.imageUrl
                    : pendingAmenityUploads[amenity.id]?.url || amenity.imageUrl;

                return (
                  <AmenityCard
                    key={amenity.id}
                    title={amenity.title}
                    uploaded={uploaded}
                    icon={amenity.icon}
                    imageUrl={currentImageUrl}
                    fileName={fileName}
                    rejectionReason={rejectionReason}
                    approvalMessage={approvalMessage}
                    onUpload={(e) => handleAmenitiesUpload(e, amenity.id)}
                    isUploading={isAmenityUploading[amenity.id]}
                    auditStatus={amenity.status}
                    bedrockResponse={amenity.verificationResult} // Pass bedrockResponse
                  />
                );
              })
            ) : (
              <p className="text-gray">No pending amenities to display.</p>
            )}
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
            {displaySpaceTypes.length > 0 ? (
              displaySpaceTypes.map((spaceType) => {
                const rejectionReason =
                  spaceType.status === 'Rejected' ? spaceType.verificationResult : null;
                const approvalMessage =
                  spaceType.status === 'Approved' ? 'Successfully approved' : null;
                const uploaded =
                  pendingSpaceTypeUploads[spaceType.id]?.uploaded || !!spaceType.imageUrl;
                const fileName = pendingSpaceTypeUploads[spaceType.id]?.fileName;
                const currentImageUrl =
                  spaceType.status === 'Approved' && spaceType.imageUrl
                    ? spaceType.imageUrl
                    : pendingSpaceTypeUploads[spaceType.id]?.url || spaceType.imageUrl;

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
                    imageUrl={currentImageUrl}
                    isUploading={isSpaceTypeUploading[spaceType.id]}
                    auditStatus={spaceType.status}
                    bedrockResponse={spaceType.verificationResult} // Pass bedrockResponse
                  />
                );
              })
            ) : (
              <p className="text-gray">No pending space types to display.</p>
            )}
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
            {isGstVerified && !isNewGstUploadPending ? (
              <div className="p-6 border-2 border-gray rounded-lg flex flex-col md:flex-row items-center justify-between">
                <div className="flex items-center gap-2">
                  <Icon name="Checkmark" className="text-success text-xl w-12 h-12" />
                  <span className="text-lg font-semibold text-success">GST Verified</span>
                </div>
                <a
                  href={fetchedResData.data.gst?.fileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-teal-primary hover:underline text-sm"
                >
                  View Certificate
                </a>
              </div>
            ) : (
              <GSTCard
                handleGstUpload={handleGSTUpload}
                gstUploaded={isNewGstUploadPending}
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
                auditStatus={gstAuditStatus} // Pass the determined audit status
                isVerified={isGstVerified} // Pass isGstVerified to GSTCard
              />
            )}
          </div>
        )}
        <div className="flex items-center justify-end mt-8 md:mt-0 md:justify-end mb-2 ">
          <Button
            className="bg-primary text-nowrap"
            onClick={handleSubmit}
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
