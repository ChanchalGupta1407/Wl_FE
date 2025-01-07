import 'react-toastify/dist/ReactToastify.css';

import React, {
  useEffect,
  useState,
} from 'react';

import {
  useDispatch,
  useSelector,
} from 'react-redux';
import { useNavigate } from 'react-router-dom';
import {
  toast,
  ToastContainer,
} from 'react-toastify';

import AmenityAndSpaceCard from '../../../components/AmenityAndSpaceCard';
import ConfirmationModal from '../../../components/ConfirmationModal';
import Header from '../../../components/Header';
import SaveAndNextButton from '../../../components/SaveAndNextButton';
import {
  useGetAmenityMasterDataQuery,
} from '../../../services/Restaurant Manager/amenity/apiAmenity';
import {
  useUpdateRestaurantDetailsMutation,
} from '../../../services/Restaurant Manager/Restaurants/apiRestaurant';
import {
  addAmenities,
  addAmenity,
  removeAmenity,
} from '../../../services/Restaurant Manager/Restaurants/restaurantSlice';

const AmenitiesManagement = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [confirmOpen, setConfirmOpen] = useState(false);

  const amenitiesInStore =
    useSelector((store) => store.restaurantData.user.amenities) || [];
  const restaurantDetails = useSelector((store) => store.restaurantData.user);
  const { data: masterData, error, isLoading } = useGetAmenityMasterDataQuery();
  const [selectedAmenities, setSelectedAmenities] = useState(amenitiesInStore);
  const [updateRestaurantDetails, { isSuccess, isError }] =
    useUpdateRestaurantDetailsMutation();

  useEffect(() => {
    if (!restaurantDetails || !window.localStorage.getItem("auth")) {
      navigate("/error"); // Redirect to home page if user is not signed in
    }
  }, [restaurantDetails, navigate]);

  useEffect(() => {
    const userDataInStore = JSON.parse(
      window.localStorage.getItem("User_Data")
    );
    userDataInStore && setSelectedAmenities(userDataInStore.amenities);
    userDataInStore && dispatch(addAmenities(userDataInStore.amenities));
  }, []);

  let selectedAmenitiesSet = [];
  if (selectedAmenities) {
    selectedAmenitiesSet = new Set(
      selectedAmenities.map((amenity) => amenity._id)
    );
  }

  const handleClickAmenity = (amenity) => {
    if (amenity.selected) {
      const filteredAmenity = selectedAmenities.filter(
        (item) => item._id != amenity._id
      );
      setSelectedAmenities(filteredAmenity);
      dispatch(removeAmenity(amenity));
    } else {
      // add new amenity
      setSelectedAmenities([...selectedAmenities, amenity]);
      dispatch(addAmenity(amenity));
    }
  };

  const handleNextClick = () => {
    const amenities = [];
    selectedAmenities.forEach((item) => {
      amenities.push({amenity_id : item._id});
    });

    const body = {
      amenities: amenities,
    };


    const localStorageData = JSON.parse(
      window.localStorage.getItem("User_Data")
    );

    const restaurantID = localStorageData.restaurant_id;
    console.log("restaurantID", restaurantID);

    console.log("body before api call", JSON.stringify(body));


    // update in mongo
    updateRestaurantDetails({ restaurantID, body });

    // update localstorage
    localStorageData.amenities = selectedAmenities;
    window.localStorage.setItem("User_Data", JSON.stringify(localStorageData));

    if (isSuccess) {
      toast.success("Your changes have been updated!", {
        position: "top-right",
        autoClose: 5000,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true,
        style: {
          whiteSpace: "nowrap",
          overflow: "hidden",
          textOverflow: "ellipsis",
          width: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "0 5px",
        },
      });
      if (restaurantDetails?.owner?.isNewUser) {
        navigate("/restaurant_manager/space");
      }
    }

    if (isError) {
      toast.error("Failed to update changes. Please try again later.", {
        position: "top-right",
        autoClose: 5000,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true,
      });
    }
  };

  const naigateToPrevious = () => {
    navigate("/restaurant_manager/profile");
  };

  const closeConfirmWindow = () => {
    setConfirmOpen(false);
  };

  const handleBackClick = () => {
    setConfirmOpen(true);
  };

  const amenities = masterData?.data;
  const updatedAmenities = [];

  // update selection flag in all amentities list
  amenities &&
    amenities.forEach((amenity) => {
      if (selectedAmenitiesSet.has(amenity._id)) {
        updatedAmenities.push({ ...amenity, selected: true });
      } else {
        updatedAmenities.push({ ...amenity, selected: false });
      }
    });

  if (isLoading || !restaurantDetails) {
    const loading = (
      <div className="h-screen w-full flex justify-center items-center">
        <div>
          <img src="https://res.cloudinary.com/dpifecav9/image/upload/v1730179401/loading_eiuxlx.gif" />
        </div>
      </div>
    );

    return loading;
  }

  return (
    <div className="w-full h-full min-h-screen bg-gray-100">
      <div>
        <Header
          title="Amenity Management"
          zIndex={40}
          className="shadow-xl border-b-1s border-t-2 border-r-2"
        />
      </div>
      <div className="my-4 mx-6">
        {restaurantDetails?.owner?.isNewUser && (
          <div>
            <button
              className="text-lg text hover:underline font-semibold"
              onClick={handleBackClick}
            >
              {"< "} Back
            </button>
          </div>
        )}
        <div className="flex justify-center flex-wrap md:flex md:flex-wrap md:justify-start">
          {updatedAmenities &&
            updatedAmenities.map((amenity) => (
              <AmenityAndSpaceCard
                key={amenity.title}
                isAmenitiesOrSpace="amenities"
                img={amenity.logo}
                title={amenity.title}
                handleClickAmenityOrSpace={() => handleClickAmenity(amenity)}
                selected={amenity.selected || false}
              />
            ))}
        </div>

        {restaurantDetails?.owner?.isNewUser && (
          <SaveAndNextButton
            label="Save and Next"
            navigationHandler={handleNextClick}
            type={""}
          />
        )}
        {!restaurantDetails?.owner?.isNewUser && (
          <SaveAndNextButton
            label="Save"
            navigationHandler={handleNextClick}
            type={""}
          />
        )}
      </div>
      <ToastContainer />
      <ConfirmationModal
        text={"Your changes might disappear. Do you still want to go back?"}
        isOpen={confirmOpen}
        onClose={closeConfirmWindow}
        onConfirm={naigateToPrevious}
      />
    </div>
  );
};

export default AmenitiesManagement;
