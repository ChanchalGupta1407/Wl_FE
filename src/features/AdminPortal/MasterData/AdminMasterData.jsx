import { useState } from "react";
import AmenityAndSpaceCard from "../../../components/AmenityAndSpaceCard";
import Modal from "../../../components/Modal";
import AdminPortalHeader from "../../../components/AdminPortalHeader";
import Loading from "../../../components/Loading";
import AddNewMasterData from "./AddNewMasterData";
import {
  useGetAdminAmenityMasterDataQuery,
  useGetAdminSpaceMasterDataQuery,
} from "../../../services/AdminPortal/MasterData/apiMasterData";

export default function AdminMasterData() {
  const [isOpenModal, setIsOpenModal] = useState(false);
  const [modalType, setModalType] = useState(null);
  const [selectedAmenities, setSelectedAmenities] = useState([]);
  const [selectedSpaces, setSelectedSpaces] = useState([]);

  const {
    data: masterData,
    error: amenityError,
    isLoading: isAmenityLoading,
    refetch: refetchAmenity,
  } = useGetAdminAmenityMasterDataQuery();
  const {
    data: spaceData,
    error: spaceError,
    isLoading: isSpaceLoading,
    refetch: refetchSpaceType,
  } = useGetAdminSpaceMasterDataQuery();
  if (isAmenityLoading || isSpaceLoading) return <Loading />;
  const masterDataList = masterData && masterData.data ? masterData.data : [];
  const spaceDataList = spaceData && spaceData.data ? spaceData.data : [];

  const handleClickAmenity = (amenity) => {
    const isSelected = selectedAmenities.includes(amenity._id);
    const updated = isSelected
      ? selectedAmenities.filter((item) => item !== amenity._id)
      : [...selectedAmenities, amenity._id];
    setSelectedAmenities(updated);
  };

  const handleClickSpace = (space) => {
    const isSelected = selectedSpaces.includes(space._id);
    const updated = isSelected
      ? selectedSpaces.filter((item) => item !== space._id)
      : [...selectedSpaces, space._id];
    setSelectedSpaces(updated);
  };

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
                    isAmenitiesOrSpace="amenities"
                    img={amenity.logo}
                    title={amenity.title}
                    handleClickAmenityOrSpace={() =>
                      handleClickAmenity(amenity)
                    }
                    selected={selectedAmenities.includes(amenity._id)}
                  />
                ))}
            </div>
            <div className="flex justify-center mx-10 md:justify-end">
              <button
                onClick={() => {
                  setModalType("amenityType");
                  setIsOpenModal(true);
                }}
                className="button w-24 h-10 font-bold text-white bg-primary mt-0.5 py-2 px-4 rounded-lg shadow-md transition-all duration-300 ease-in-out"
              >
                Add
              </button>
              {isOpenModal && (
                <Modal onClose={() => setIsOpenModal(false)}>
                  <AddNewMasterData
                    type={modalType}
                    onClose={() => setIsOpenModal(false)}
                    refetchAmenity={
                      modalType === "amenityType" ? refetchAmenity : undefined
                    }
                  />
                </Modal>
              )}
            </div>
          </div>
        </div>

        <div className="flex  rounded-lg p-4">
          <div className="bg-white w-full p-6 rounded-lg shadow-lg">
            <h2 className="md:text-lg xl:text-2xl text-center md:text-left text-black font-bold mb-4">
              Space Type
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
              {spaceDataList &&
                spaceDataList.map((space) => (
                  <AmenityAndSpaceCard
                    key={space._id}
                    isAmenitiesOrSpace="spaces"
                    img={space.logo}
                    title={space.title}
                    handleClickAmenityOrSpace={() => handleClickSpace(space)}
                    selected={selectedSpaces.includes(space._id)}
                  />
                ))}
            </div>
            <div className="flex justify-center mx-10 md:justify-end">
              <button
                onClick={() => {
                  setModalType("spaceType");
                  setIsOpenModal(true);
                }}
                className="button w-24 h-10 font-bold mt-0.5 text-white bg-primary  py-2 px-4 rounded-lg shadow-md transition-all duration-300 ease-in-out"
              >
                Add
              </button>
              {isOpenModal && (
                <Modal onClose={() => setIsOpenModal(false)}>
                  <AddNewMasterData
                    type={modalType}
                    onClose={() => setIsOpenModal(false)}
                  />
                </Modal>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
