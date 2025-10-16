import { useState } from 'react';
import AmenityAndSpaceCard from '../../../components/AmenityAndSpaceCard';
import Modal from '../../../components/Modal';
import Loading from '../../../components/Loading';
import AddNewMasterData from './AddNewMasterData';
import DeleteConfirmationModal from '../../../components/common/DeleteConfirmationModal';
import {
  // useGetMasterDataQuery,
  // useCreateMasterDataMutation,
  // useUpdateMasterDataMutation,
  useDeleteMasterDataMutation,
  useGetAllMasterDataQuery,
  useUpdateMasterDataMutation, // Import useUpdateMasterDataMutation
} from '@/store/services/adminApi';
import AdminPortalHeader from '../../../components/AdminPortalHeader';

export default function AdminMasterData() {
  const [isOpenModal, setIsOpenModal] = useState(false);
  const [modalType, setModalType] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [itemToDeleteId, setItemToDeleteId] = useState(null);
  const [itemToDeleteType, setItemToDeleteType] = useState(null);
  const [itemToDeleteName, setItemToDeleteName] = useState(null);
  // const [isEditModalOpen, setIsEditModalOpen] = useState(false); // New state for edit modal
  const [editingMasterData, setEditingMasterData] = useState(null); // New state for editing data

  const { data: allMasterDataResponse, isLoading, refetch } = useGetAllMasterDataQuery();

  const allMasterData = allMasterDataResponse?.masterData || [];

  const masterDataList = allMasterData.filter((item) => item.type === 'Amenity');
  const spaceDataList = allMasterData.filter((item) => item.type === 'SpaceType');
  const highlightDataList = allMasterData.filter((item) => item.type === 'Highlight');

  const [deleteMasterData] = useDeleteMasterDataMutation();
  const [updateMasterData] = useUpdateMasterDataMutation(); // Initialize update mutation

  const handleToggleActive = async (id, currentStatus) => {
    try {
      await updateMasterData({ id, isActive: !currentStatus }).unwrap();
      refetch(); // Refetch data to update the UI
    } catch (error) {
      console.error('Error toggling master data status:', error);
      // Optionally, show an error toast
    }
  };

  const handleDeleteMasterData = (id, type, name) => {
    setItemToDeleteId(id);
    setItemToDeleteType(type);
    setItemToDeleteName(name);
    setShowDeleteModal(true);
  };

  const confirmDeleteHandler = async () => {
    try {
      await deleteMasterData(itemToDeleteId).unwrap();
      refetch();
      setShowDeleteModal(false);
      setItemToDeleteId(null);
      setItemToDeleteType(null);
      setItemToDeleteName(null);
    } catch (error) {
      console.error('Error deleting master data:', error);
    }
  };

  const handleEditMasterData = (id, type, title, icon, description) => {
    setEditingMasterData({ _id: id, type, value: title, icon, description });
    setModalType(type);
    setIsOpenModal(true);
  };

  if (isLoading) return <Loading />;
  return (
    <div className="w-full h-full min-h-screen">
      <AdminPortalHeader title="Master Data Management" />
      <div className="grid gap-6 px-1 py-4 md:p-6 w-full h-full bg-gray-100">
        <div className="flex rounded-lg">
          <div className="bg-white w-full p-6 rounded-lg shadow-lg">
            <h2 className="md:text-lg xl:text-2xl text-center md:text-left text-black font-bold mb-4">
              AMENITY
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
              {masterDataList.map((amenity) => (
                <AmenityAndSpaceCard
                  key={amenity._id}
                  id={amenity._id}
                  isAmenitiesOrSpace="amenities"
                  icon={amenity.icon}
                  title={amenity.value}
                  description={amenity.description}
                  onDelete={() => handleDeleteMasterData(amenity._id, 'Amenity', amenity.value)}
                  onEdit={handleEditMasterData} // Pass handleEditMasterData
                  type={'Amenity'}
                  isActive={amenity.isActive} // Pass isActive prop
                  onToggleActive={() => handleToggleActive(amenity._id, amenity.isActive)} // Pass toggle handler
                />
              ))}
            </div>
            <div className="flex justify-center mx-10 md:justify-end">
              <button
                onClick={() => {
                  setModalType('Amenity');
                  setEditingMasterData(null); // Clear editing data when adding new
                  setIsOpenModal(true);
                }}
                className="button w-24 h-10 font-bold text-white bg-primary mt-0.5 py-2 px-4 rounded-lg shadow-md transition-all duration-300 ease-in-out"
              >
                Add
              </button>
            </div>
          </div>
        </div>
        <div className="flex rounded-lg p-4">
          <div className="bg-white w-full p-6 rounded-lg shadow-lg">
            <h2 className="md:text-lg xl:text-2xl text-center md:text-left text-black font-bold mb-4">
              Space Type
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
              {' '}
              {spaceDataList &&
                spaceDataList.map((space) => (
                  <AmenityAndSpaceCard
                    key={space._id}
                    id={space._id}
                    isAmenitiesOrSpace="spaces"
                    icon={space.icon}
                    title={space.value}
                    description={space.description}
                    onDelete={() => handleDeleteMasterData(space._id, 'Space Type', space.value)}
                    onEdit={handleEditMasterData} // Pass handleEditMasterData
                    type={'SpaceType'}
                    isActive={space.isActive} // Pass isActive prop
                    onToggleActive={() => handleToggleActive(space._id, space.isActive)} // Pass toggle handler
                  />
                ))}
            </div>
            <div className="flex justify-center mx-10 md:justify-end">
              <button
                onClick={() => {
                  setModalType('SpaceType');
                  setEditingMasterData(null); // Clear editing data when adding new
                  setIsOpenModal(true);
                }}
                className="button w-24 h-10 font-bold mt-0.5 text-white bg-primary py-2 px-4 rounded-lg shadow-md transition-all duration-300 ease-in-out"
              >
                Add
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="flex rounded-lg p-4">
        <div className="bg-white w-full p-6 rounded-lg shadow-lg">
          <h2 className="md:text-lg xl:text-2xl text-center md:text-left text-black font-bold mb-4">
            Key Highlights
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
            {highlightDataList &&
              highlightDataList.map((highlight) => (
                                  <AmenityAndSpaceCard
                                    key={highlight._id}
                                    id={highlight._id}
                                    isAmenitiesOrSpace="highlights"
                                    icon={highlight.icon}
                                    title={highlight.value}
                                    description={highlight.description}
                                    onDelete={() =>
                                      handleDeleteMasterData(highlight._id, 'Highlight', highlight.value)
                                    }
                                    onEdit={handleEditMasterData} // Pass handleEditMasterData
                                    type={'highlight'}
                                    isActive={highlight.isActive} // Pass isActive prop
                                    onToggleActive={() => handleToggleActive(highlight._id, highlight.isActive)} // Pass toggle handler
                                  />              ))}
          </div>
          <div className="flex justify-center mx-10 md:justify-end">
            <button
              onClick={() => {
                setModalType('Highlight');
                setEditingMasterData(null); // Clear editing data when adding new
                setIsOpenModal(true);
              }}
              className="button w-24 h-10 font-bold mt-0.5 text-white bg-primary py-2 px-4 rounded-lg shadow-md transition-all duration-300 ease-in-out"
            >
              Add
            </button>{' '}
          </div>
        </div>
      </div>
      {isOpenModal && (
        <Modal onClose={() => setIsOpenModal(false)}>
          <AddNewMasterData
            type={modalType}
            onClose={() => setIsOpenModal(false)}
            refetchAllMasterData={refetch}
            editingMasterData={editingMasterData} // Pass editingMasterData to AddNewMasterData
          />
        </Modal>
      )}

      <DeleteConfirmationModal
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        onConfirm={confirmDeleteHandler}
        itemType={itemToDeleteType}
        itemName={itemToDeleteName}
      />
    </div>
  );
}
