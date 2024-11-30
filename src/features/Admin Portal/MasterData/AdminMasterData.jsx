import AmenityAndSpaceCard from "../../../components/AmenityAndSpaceCard";
import { useGetAmenityMasterDataQuery } from "../../../services/Restaurant Manager/amenity/apiAmenity";
import { useGetSpaceMasterDataQuery } from "../../../services/Restaurant Manager/spaceTypes/apiSpaceTypes";

export default function AdminMasterData() {
  const {
    data: masterData,
    error: amenityError,
    isLoading: isAmenityLoading,
  } = useGetAmenityMasterDataQuery();
  const {
    data: spaceData,
    error: spaceError,
    isLoading: isSpaceLoading,
  } = useGetSpaceMasterDataQuery();
  const masterDataList = masterData && masterData.data ? masterData.data : [];
  const spaceDataList = spaceData && spaceData.data ? spaceData.data : [];
  const handleClickAmenity = () => {};
  return (
    <div className="w-full h-full min-h-screen bg-slate-400">
      <div className="sticky top-0 z-40 bg-white shadow-md border-b pb-4">
        <h2 className="text-3xl text-black text-center font-bold pt-3 mb-4">
          Master Data Management
        </h2>
      </div>

      <div className="grid  gap-6 p-6 w-full h-full bg-gray-100">
        <div className="flex rounded-lg p-4">
          <div className="bg-white w-full p-6 rounded-lg shadow-lg">
            <h2 className="text-2xl text-black font-bold mb-4">AMENITY</h2>
            <div className="flex justify-center flex-wrap md:flex md:flex-wrap md:justify-start">
              {masterDataList &&
                masterDataList.map((amenity) => (
                  <AmenityAndSpaceCard
                    key={amenity.title}
                    isAmenitiesOrSpace="amenities"
                    img={amenity.logo}
                    title={amenity.title}
                    handleClickAmenityOrSpace={() =>
                      handleClickAmenity(amenity)
                    }
                    selected={amenity.selected || false}
                  />
                ))}
            </div>
            <div className="flex justify-center mx-10 md:justify-end">
              <button className="px-6 py-1 mt-4 button text-white font-semibold rounded shadow-2xl shadow-zinc-300">
                Add
              </button>
            </div>
          </div>
        </div>

        <div className="flex  rounded-lg p-4">
          <div className="bg-white w-full p-6 rounded-lg shadow-lg">
            <h2 className="text-2xl text-black font-bold mb-4">Space Type</h2>
            <div className="flex justify-center flex-wrap md:flex md:flex-wrap md:justify-start">
              {spaceDataList &&
                spaceDataList.map((amenity) => (
                  <AmenityAndSpaceCard
                    key={amenity.title}
                    isAmenitiesOrSpace="amenities"
                    img={amenity.logo}
                    title={amenity.title}
                    handleClickAmenityOrSpace={() =>
                      handleClickAmenity(amenity)
                    }
                    selected={amenity.selected || false}
                  />
                ))}
            </div>
            <div className="flex justify-center mx-10 md:justify-end">
              <button className="px-6 py-1 mt-4 button text-white font-semibold rounded shadow-2xl shadow-zinc-300">
                Add
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
