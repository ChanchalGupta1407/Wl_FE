import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';

import AmenityAndSpaceCard from '../../../components/AmenityAndSpaceCard';
import ConfirmationModal from '../../../components/ConfirmationModal';
import DashboardHeader from '../../../components/DashboardHeader';
import SaveAndNextButton from '../../../components/SaveAndNextButton';
import {
  useGetAmenityMasterDataQuery,
  useGetEntityDetailsQuery,
  useUpdateEntityDetailsMutation,
  useUploadDocumentMutation,
} from '@services/entityManagerApi';
import { addAmenity, removeAmenity } from '@/store/slices/entityDataSlice';
import toastService from '../../../utils/toastService';

const AmenitiesManagement = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [updatedAmenities, setUpdatedAmenities] = useState([]);
  const [confirmationModal, setConfirmationModal] = useState({
    isOpen: false,
    amenity: null,
  });

  const entityDetails = useSelector((store) => store.entityData.user);
  const { entity_id } = useSelector((store) => store.auth.user);

  const { data: masterData, isLoading: masterLoading } = useGetAmenityMasterDataQuery();
  const { data: fetchedResData, refetch } = useGetEntityDetailsQuery(entity_id);
  const [updateEntityDetails] = useUpdateEntityDetailsMutation();
  const [uploadFile, { isLoading: isUploading }] = useUploadDocumentMutation();

  useEffect(() => {
    if (!entityDetails || !entity_id) {
      navigate('/error');
    }
  }, [entityDetails, entity_id, navigate]);

  useEffect(() => {
    if (!masterData?.data || !fetchedResData?.data) return;

    const requiredAmenitiesData = fetchedResData.data.amenities || [];

    const statusMap = new Map(
      requiredAmenitiesData.map((item) => {
        const amenityId =
          (typeof item === 'string' && item) || item?.amenity || item?._id || item?.amenity?._id;

        const status = item?.status ?? 'Pending';
        const imageUrl = item?.imageUrl ?? '';
        return [String(amenityId), { status, imageUrl }];
      }),
    );
    const ensureArray = (data) => {
      if (Array.isArray(data)) return data;
      if (data && typeof data === 'object' && !Array.isArray(data)) {
        return Object.values(data);
      }
      return [];
    };
    const computed = ensureArray(masterData?.data).map((amenity) => ({
      ...amenity,
      selected: statusMap.has(String(amenity._id)),
      status: statusMap.get(String(amenity._id))?.status ?? 'New',
      imageUrl: statusMap.get(String(amenity._id))?.imageUrl ?? '',
    }));

    setUpdatedAmenities((prev) => {
      if (!prev || prev.length === 0) return computed;

      return computed.map((item) => {
        const prevItem = prev.find((p) => String(p._id) === String(item._id));
        return prevItem ? { ...item, selected: !!prevItem.selected } : item;
      });
    });
  }, [masterData, fetchedResData]);

  const toggleAmenitySelection = (amenity) => {
    const updatedData = updatedAmenities.map((item) =>
      item._id === amenity._id
        ? {
            ...item,
            selected: !item.selected,
            status: item.selected ? 'New' : item.status,
          }
        : item,
    );
    setUpdatedAmenities(updatedData);

    if (amenity.selected) {
      dispatch(removeAmenity({ amenity: amenity._id }));
    } else {
      dispatch(addAmenity({ amenity: amenity._id }));
    }
  };

  const handleClickAmenity = (amenity) => {
    if (amenity.status === 'Approved' || amenity.status === 'Pending') {
      setConfirmationModal({
        isOpen: true,
        amenity,
      });
      return;
    }
    toggleAmenitySelection(amenity);
  };

  const handleConfirmRemove = () => {
    if (confirmationModal.amenity) {
      toggleAmenitySelection(confirmationModal.amenity);
    }
    setConfirmationModal({ isOpen: false, amenity: null });
  };

  const handleCloseModal = () => {
    setConfirmationModal({ isOpen: false, amenity: null });
  };
  const handleNextClick = async () => {
    const amenitiesToSave = updatedAmenities
      .filter((amenity) => amenity.selected)
      .map((amenity) => ({ amenity: amenity._id, imageUrl: amenity.imageUrl }));

    const body = { amenities: amenitiesToSave };

    try {
      const response = await updateEntityDetails({
        entityID: entity_id,
        body,
      }).unwrap();

      if (response?.data) {
        dispatch({
          type: 'entityData/setEntityDetails',
          payload: response.data,
        });

        navigate('/entity_manager/Audit', { state: { fromSave: true } });
      }
    } catch (error) {
      toastService.error('Failed to save amenities. Please try again later.');
    }
  };

  const handleFileUpload = async (file, amenity) => {
    try {
      const fileUrl = await uploadFile({
        file,
        amenityId: amenity._id,
      }).unwrap();
      toastService.success('File uploaded successfully!');

      const updatedData = updatedAmenities.map((item) =>
        item._id === amenity._id ? { ...item, imageUrl: fileUrl.url } : item,
      );
      setUpdatedAmenities(updatedData);
    } catch (error) {
      console.error('Upload failed:', error);
      toastService.error('Image upload failed. Please try again.');
    }
  };

  if (masterLoading || !entityDetails) {
    return (
      <div className="h-screen w-full flex justify-center items-center">
        <img
          src="https://workleisure-restaurant-fe.s3.ap-south-1.amazonaws.com/loading_eiuxlx.gif"
          alt="loading"
        />
      </div>
    );
  }

  return (
    <>
      <DashboardHeader title="Amenities" />
      <div className="w-full h-full min-h-screen bg-gray-100 p-3 lg:p-6">
        {entityDetails?.owner?.isNewUser && (
          <button
            className="text-lg text hover:underline font-semibold mb-4"
            onClick={() => navigate(-1)}
          >
            {'< '} Back
          </button>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          {updatedAmenities.map((amenity, index) => {
            const uniqueKey = `${amenity._id || 'new'}-${index}`;
            return (
              <AmenityAndSpaceCard
                key={uniqueKey}
                isAmenitiesOrSpace="amenities"
                imageUrl={amenity.imageUrl}
                icon={amenity.icon}
                title={amenity.value}
                handleClickAmenityOrSpace={() => handleClickAmenity(amenity)}
                selected={amenity.selected}
                status={amenity.status}
                id={amenity._id}
              >
                <input
                  type="file"
                  accept="image/*"
                  disabled={isUploading}
                  onChange={(e) => {
                    if (e.target.files[0]) {
                      handleFileUpload(e.target.files[0], amenity);
                    }
                  }}
                />
                {isUploading && <p className="text-sm text-gray-500">Uploading...</p>}
              </AmenityAndSpaceCard>
            );
          })}
        </div>

        <ConfirmationModal
          isOpen={confirmationModal.isOpen}
          onClose={handleCloseModal}
          onConfirm={handleConfirmRemove}
          text={`Are you sure you want to remove this Amenity Type (${confirmationModal.amenity?.title})?`}
        />

        <SaveAndNextButton label="Save" navigationHandler={handleNextClick} />
      </div>
    </>
  );
};

export default AmenitiesManagement;
