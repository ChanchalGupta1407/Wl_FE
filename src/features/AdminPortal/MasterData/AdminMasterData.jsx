import { useState } from 'react';
import AmenityAndSpaceCard from '../../../components/AmenityAndSpaceCard';
import Modal from '../../../components/Modal';
import AdminPortalHeader from '../../../components/AdminPortalHeader';
import Loading from '../../../components/Loading';
import AddNewMasterData from './AddNewMasterData';
import {
  useGetMasterDataQuery,
  useCreateMasterDataMutation,
  useUpdateMasterDataMutation,
  useDeleteMasterDataMutation,
  useGetAllMasterDataQuery,
} from '@/store/services/adminApi';

export default function AdminMasterData() {
  const [isOpenModal, setIsOpenModal] = useState(false);
  const [modalType, setModalType] = useState(null);

  const { data: allMasterDataResponse, isLoading, refetch } = useGetAllMasterDataQuery();

  const allMasterData = allMasterDataResponse?.data?.masterData || [];

  const masterDataList = allMasterData.filter((item) => item.type === 'Amenity');
  const spaceDataList = allMasterData.filter((item) => item.type === 'SpaceType');
  const highlightDataList = allMasterData.filter((item) => item.type === 'Highlight');

  const [deleteMasterData] = useDeleteMasterDataMutation();

  const handleDeleteMasterData = async (id, type) => {
    if (window.confirm('Are you sure you want to delete this item?')) {
      try {
        await deleteMasterData(id).unwrap();
        refetch();
      } catch (error) {
        console.error('Error deleting master data:', error);
      }
    }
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
              {masterDataList &&
                masterDataList.map((amenity) => (
                  <AmenityAndSpaceCard
                    key={amenity._id}
                    id={amenity._id}
                    isAmenitiesOrSpace="amenities"
                    icon={amenity.icon}
                    title={amenity.value}
                    onDelete={handleDeleteMasterData}
                    type={'Amenity'}
                  />
                ))}
            </div>
            <div className="flex justify-center mx-10 md:justify-end">
              <button
                onClick={() => {
                  setModalType('amenityType');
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
              {spaceDataList &&
                spaceDataList.map((space) => (
                  <AmenityAndSpaceCard
                    key={space._id}
                    id={space._id}
                    isAmenitiesOrSpace="spaces"
                    icon={space.icon}
                    title={space.value}
                    onDelete={handleDeleteMasterData}
                    type={'SpaceType'}
                  />
                ))}
            </div>
            <div className="flex justify-center mx-10 md:justify-end">
              <button
                onClick={() => {
                  setModalType('spaceType');
                  setIsOpenModal(true);
                }}
                className="button w-24 h-10 font-bold mt-0.5 text-white bg-primary py-2 px-4 rounded-lg shadow-md transition-all duration-300 ease-in-out"
              >
                Add
              </button>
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
                    onDelete={handleDeleteMasterData}
                    type={'highlight'}
                  />
                ))}
            </div>
            <div className="flex justify-center mx-10 md:justify-end">
              <button
                onClick={() => {
                  setModalType('highlightType');
                  setIsOpenModal(true);
                }}
                className="button w-24 h-10 font-bold mt-0.5 text-white bg-primary py-2 px-4 rounded-lg shadow-md transition-all duration-300 ease-in-out"
              >
                Add
              </button>
            </div>
          </div>
        </div>
        {isOpenModal && (
          <Modal onClose={() => setIsOpenModal(false)}>
            <AddNewMasterData
              type={modalType}
              onClose={() => setIsOpenModal(false)}
              refetchAllMasterData={refetch}
            />
          </Modal>
        )}
      </div>
    </div>
  );
}
