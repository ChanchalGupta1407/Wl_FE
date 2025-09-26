import React, { useState, useEffect } from 'react';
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
} from '@services/entityManagerApi';
import { useGetVerifiedMutation } from '@services/adminApi';
import toastService from '../utils/toastService';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { fas, faQuestionCircle } from '@fortawesome/free-solid-svg-icons';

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
  const authStr = window?.localStorage?.auth;
  const authObj = JSON.parse(authStr);
  const resId = authObj.user.entity_id;

  // API Hooks
  const { data: masterDataAmenities } = useGetAmenityMasterDataQuery();
  const { data: masterDataSpace } = useGetSpaceMasterDataQuery();
  const { data: fetchedResData, refetch } = useGetEntityDetailsQuery(resId);
  const [getVerified] = useGetVerifiedMutation();
  const [uploadDocument, { isLoading: isUploading }] = useUploadDocumentMutation();

  // Data from entity
  const selectedAmenities = fetchedResData?.data?.amenities || [];
  const selectedSpaceTypes = fetchedResData?.data?.spacetypes || [];

  // Load existing GST data on component mount

  const navigate = useNavigate();

  useEffect(() => {
    if (location.state?.fromSave) {
      refetch();
      toastService.info(
        'Please provide the supporting document for audit process for your amenities and space types.',
      );

      setTimeout(() => {
        navigate(location.pathname, { replace: true });
      }, 100);
    }
  }, [location, refetch, navigate]);

  useEffect(() => {
    if (fetchedResData?.data?.gst_number) {
      setGstNumber(fetchedResData.data.gst_number);
    }
    if (fetchedResData?.data?.gst_certificate_url) {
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
  }, [fetchedResData]);

  useEffect(() => {
    if (selectedAmenities?.length > 0 && masterDataAmenities?.data) {
      const displayData = selectedAmenities.map((selectedAmenity) => {
        if (selectedAmenity.title && selectedAmenity.description) {
          return {
            id: selectedAmenity._id,
            title: selectedAmenity.title,
            icon: selectedAmenity.icon || null,
            status: selectedAmenity.status,
            imageUrl: selectedAmenity.imageUrl || null,
          };
        } else {
          const lookupId = selectedAmenity.amenity || selectedAmenity._id;

          const masterData = masterDataAmenities.data.find((master) => master._id === lookupId);

          if (masterData) {
            return {
              id: lookupId,
              title: masterData.value,
              icon: masterData.icon,
              status: selectedAmenity.status,
              imageUrl: selectedAmenity.imageUrl || null,
            };
          } else {
            return {
              id: lookupId,
              title: 'Unknown Amenity',
              icon: null,
              status: selectedAmenity.status,
              imageUrl: selectedAmenity.imageUrl || null,
            };
          }
        }
      });

      setDisplayAmenities(displayData);
      const existingUploads = {};
      selectedAmenities.forEach((selectedAmenity) => {
        const amenityId = selectedAmenity.amenity || selectedAmenity._id;

        if (selectedAmenity.imageUrl) {
          existingUploads[amenityId] = {
            url: selectedAmenity.imageUrl,
            uploaded: true,
            fileName: `amenity_${amenityId}.jpg`,
          };
        } else {
          const masterAmenity = masterDataAmenities?.data?.find(
            (master) => master._id === amenityId,
          );
          if (masterAmenity?.imageUrl) {
            existingUploads[amenityId] = {
              url: masterAmenity.imageUrl,
              uploaded: true,
              fileName: `amenity_${amenityId}.jpg`,
            };
          }
        }
      });
      setUploadedAmenities(existingUploads);
    }
  }, [selectedAmenities, masterDataAmenities]);

  useEffect(() => {
    if (selectedSpaceTypes?.length > 0 && masterDataSpace?.data) {
      const displayData = selectedSpaceTypes.map((selectedSpaceType) => {
        if (selectedSpaceType.title && selectedSpaceType.description) {
          return {
            id: selectedSpaceType._id,
            title: selectedSpaceType.title,
            icon: selectedSpaceType.icon || null,
            status: selectedSpaceType.status,
            imageUrl: selectedSpaceType.imageUrl || null,
          };
        } else {
          const lookupId = selectedSpaceType.spacetype || selectedSpaceType._id;

          const masterData = masterDataSpace.data.find((master) => master._id === lookupId);

          if (masterData) {
            return {
              id: lookupId,
              title: masterData.value,
              icon: masterData.icon,
              status: selectedSpaceType.status,
              imageUrl: selectedSpaceType.imageUrl || null,
            };
          } else {
            return {
              id: lookupId,
              title: 'Unknown Space Type',
              icon: null,
              status: selectedSpaceType.status,
              imageUrl: selectedSpaceType.imageUrl || null,
            };
          }
        }
      });
      setDisplaySpaceTypes(displayData);

      const existingUploads = {};
      selectedSpaceTypes.forEach((selectedSpaceType) => {
        const spaceTypeId = selectedSpaceType.spacetype || selectedSpaceType._id;

        if (selectedSpaceType.imageUrl) {
          existingUploads[spaceTypeId] = {
            url: selectedSpaceType.imageUrl,
            uploaded: true,
            fileName: `spacetype_${spaceTypeId}.jpg`,
          };
        } else {
          const masterSpaceType = masterDataSpace?.data?.find(
            (master) => master._id === spaceTypeId,
          );
          if (masterSpaceType?.imageUrl) {
            existingUploads[spaceTypeId] = {
              url: masterSpaceType.imageUrl,
              uploaded: true,
              fileName: `spacetype_${spaceTypeId}.jpg`,
            };
          }
        }
      });
      setUploadedSpaceTypes(existingUploads);
    }
  }, [selectedSpaceTypes, masterDataSpace]);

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
    const toastId = toastService.loading('Uploading amenity image...');

    try {
      const response = await handleDocumentUpload(file, amenityId, 'amenity');

      setUploadedAmenities((prev) => ({
        ...prev,
        [amenityId]: {
          url: response.imageUrl || response.fileUrl,
          uploaded: true,
          fileName: file.name,
        },
      }));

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
    const toastId = toastService.loading('Uploading space type image...');

    try {
      const response = await handleDocumentUpload(file, spaceTypeId, 'spaceType');

      setUploadedSpaceTypes((prev) => ({
        ...prev,
        [spaceTypeId]: {
          url: response.imageUrl || response.fileUrl,
          uploaded: true,
          fileName: file.name,
        },
      }));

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
    const toastId = toastService.loading('Uploading GST certificate...');

    try {
      const response = await handleDocumentUpload(file, resId, 'gst', 'gst_certificate');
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
    }
  };

  // Create request body for audit verification
  const createRequestBody = () => {
    const requestBody = {
      restaurant_id: resId,
      amenity_details: displayAmenities.map((amenity) => ({
        name: amenity.title,
        id: amenity.id,
        image_url: uploadedAmenities[amenity.id]?.url || amenity.imageUrl || '',
      })),
      space_details: displaySpaceTypes.map((spaceType) => ({
        name: spaceType.title,
        id: spaceType.id,
        image_url: uploadedSpaceTypes[spaceType.id]?.url || spaceType.imageUrl || '',
      })),
      gst_details: {
        gst_number: gstNumber || '',
        gst_certificate: uploadedGstUrl || '',
      },
    };
    return requestBody;
  };

  // Submit for verification
  const handleSubmit = async () => {
    const requestBody = createRequestBody();

    if (!requestBody.gst_details.gst_number.trim()) {
      toastService.error('Please enter GST number.');
      return;
    }

    const gstRegex = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;
    if (!gstRegex.test(requestBody.gst_details.gst_number)) {
      toastService.error('Invalid GST number format.');
      return;
    }

    if (!requestBody.gst_details.gst_certificate) {
      toastService.error('Please upload GST certificate.');
      return;
    }

    const missingAmenity = requestBody.amenity_details.find((a) => !a.image_url);
    if (missingAmenity) {
      toastService.error(`Please upload an image for amenity: ${missingAmenity.name}`);
      return;
    }

    const missingSpaceType = requestBody.space_details.find((s) => !s.image_url);
    if (missingSpaceType) {
      toastService.error(`Please upload an image for space type: ${missingSpaceType.name}`);
      return;
    }

    try {
      const response = await getVerified(requestBody).unwrap();
      setVerificationResponse(response);
      toastService.success('Verification request submitted successfully!');
    } catch (error) {
      console.error('Verification error:', error);
      toastService.error('Failed to submit verification request. Please try again.');
    }
  };

  // List of all FontAwesome icon names
  const allFontAwesomeIcons = Object.keys(fas)
    .filter((key) => key !== 'prefix' && key !== 'iconName' && key !== 'icon')
    .map((key) => fas[key].iconName);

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
                  icon={
                    (() => {
                      let  DynamicIcon = null;
                      if (amenity.icon && allFontAwesomeIcons.includes(amenity.icon)) {
                        const iconKey = Object.keys(fas).find(
                          (key) =>
                            fas[key] &&
                            typeof fas[key] === 'object' &&
                            fas[key].iconName === amenity.icon
                        );
                        if (iconKey) {
                           DynamicIcon = fas[iconKey];
                        }
                      }
                      return  DynamicIcon;
                    })()
                  }
                  imageUrl={amenity.imageUrl}
                  fileName={fileName}
                  rejectionReason={rejectionReason}
                  approvalMessage={approvalMessage}
                  onUpload={(e) => handleAmenitiesUpload(e, amenity.id)}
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
                  icon={
                    (() => {
                      let  DynamicIcon = null;
                      if (spaceType.icon && allFontAwesomeIcons.includes(spaceType.icon)) {
                        const iconKey = Object.keys(fas).find(
                          (key) =>
                            fas[key] &&
                            typeof fas[key] === 'object' &&
                            fas[key].iconName === spaceType.icon
                        );
                        if (iconKey) {
                           DynamicIcon = fas[iconKey];
                        }
                      }
                      return  DynamicIcon;
                    })()
                  }
                  imageUrl={spaceType.imageUrl}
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
            disabled={isUploading}
          >
            {isUploading ? 'Uploading...' : 'Submit for Verification'}
          </Button>
        </div>
      </div>
    </>
  );
};
export default Audit;
