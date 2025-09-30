import { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import {
  useGetAmenityMasterDataQuery,
  useGetEntityDetailsQuery,
  useGetSpaceMasterDataQuery,
} from '@services/entityManagerApi';

const useAuditData = () => {
  const [uploadedAmenities, setUploadedAmenities] = useState({});
  const [uploadedSpaceTypes, setUploadedSpaceTypes] = useState({});
  const [uploadedGST, setUploadedGST] = useState(false);
  const [gstFileName, setGstFileName] = useState('');
  const [uploadedGstUrl, setUploadedGstUrl] = useState('');

  const [displayAmenities, setDisplayAmenities] = useState([]);
  const [displaySpaceTypes, setDisplaySpaceTypes] = useState([]);
  const [gstNumber, setGstNumber] = useState('');

  const { entity_id } = useSelector((store) => store.auth.user);

  const { data: masterDataAmenities } = useGetAmenityMasterDataQuery();
  const { data: masterDataSpace } = useGetSpaceMasterDataQuery();
  const { data: { data: fetchedResData } = { data: {} }, refetch } = useGetEntityDetailsQuery(
    entity_id,
  );

  const selectedAmenities = fetchedResData?.data?.amenities || [];
  const selectedSpaceTypes = fetchedResData?.data?.spacetypes || [];

  // Load existing GST data on component mount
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

  // Process amenities data
  useEffect(() => {
    if (selectedAmenities?.length > 0 && masterDataAmenities?.data) {
      const displayData = selectedAmenities
        .filter((amenity) => amenity.status !== 'Approved' || !amenity.isVerified)
        .map((selectedAmenity) => {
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

  // Process space types data
  useEffect(() => {
    if (selectedSpaceTypes?.length > 0 && masterDataSpace?.data) {
      const displayData = selectedSpaceTypes
        .filter((spaceType) => spaceType.status !== 'Approved' || !spaceType.isVerified)
        .map((selectedSpaceType) => {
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

  return {
    entity_id,
    refetch,
    displayAmenities,
    setDisplayAmenities,
    displaySpaceTypes,
    setDisplaySpaceTypes,
    uploadedAmenities,
    setUploadedAmenities,
    uploadedSpaceTypes,
    setUploadedSpaceTypes,
    uploadedGST,
    setUploadedGST,
    gstFileName,
    setGstFileName,
    uploadedGstUrl,
    setUploadedGstUrl,
    gstNumber,
    setGstNumber,
  };
};

export default useAuditData;
