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
import Header from '../../../components/Header';
import SaveAndNextButton from '../../../components/SaveAndNextButton';
import {
  useUpdateRestaurantDetailsMutation,
} from '../../../services/Restaurant Manager/Restaurants/apiRestaurant';
import {
  addAllSpaces,
  addSpace,
  removeSpace,
} from '../../../services/Restaurant Manager/Restaurants/restaurantSlice';
import {
  useGetSpaceMasterDataQuery,
} from '../../../services/Restaurant Manager/spaceTypes/apiSpaceTypes';

const SpacesManagement = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const spacesInStore =
    useSelector((store) => store.restaurantData.user.spacetypes) || [];
  const restaurantDetails = useSelector((store) => store.restaurantData.user);

  const { data: masterData, error, isLoading } = useGetSpaceMasterDataQuery();
  const [selectedSpaces, setSelectedSpaces] = useState(spacesInStore);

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
    userDataInStore && setSelectedSpaces(userDataInStore.spacetypes);
    userDataInStore && dispatch(addAllSpaces(userDataInStore.spacetypes));
  }, []);

  let selectedSpacesSet = [];
  if (selectedSpaces) {
    selectedSpacesSet = new Set(selectedSpaces.map((space) => space._id));
  }

  const handleClickSpace = (space) => {
    if (space.selected) {
      const filteredSpaces = selectedSpaces.filter(
        (item) => item._id != space._id
      );
      setSelectedSpaces(filteredSpaces);
      dispatch(removeSpace(space));
    } else {
      // add new space
      setSelectedSpaces([...selectedSpaces, space]);
      dispatch(addSpace(space));
    }
  };

  const handleFinishClick = () => {
    const spaceTypes = [];
    selectedSpaces.forEach((item) => {
      spaceTypes.push({space_id: item._id});
    });
    const body = {
      spacetypes: spaceTypes,
      isNewUser: false,
    };
    const localStorageData = JSON.parse(
      window.localStorage.getItem("User_Data")
    );

    const restaurantID = localStorageData.restaurant_id;
    console.log("restaurantID", restaurantID);
    console.log("body before api call", body);


    // update in mongo
    updateRestaurantDetails({ restaurantID, body });

    // update localstorage
    localStorageData.spacetypes = selectedSpaces;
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
        setTimeout(() => {
          navigate("/restaurant_manager/tableManagement");
        }, 4000);
      }
    }

    if (isError) {
      toast.error("Failed to update spaces. Please try again later.", {
        position: "top-right",
        autoClose: 5000,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true,
      });
    }
  };

  const handleBackClick = () => {
    navigate("/restaurant_manager/amenity");
  };

  const spaces = masterData?.data;
  const updatedSpaces = [];
  // update selection flag in all spaces list
  spaces &&
    spaces.forEach((space) => {
      if (selectedSpacesSet.has(space._id)) {
        updatedSpaces.push({ ...space, selected: true });
      } else {
        updatedSpaces.push({ ...space, selected: false });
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
    <div className="w-full min-h-screen">
      <div>
        <Header
          title="Space Management"
          zIndex={20}
          className="shadow-xl border-b-1s border-t-2 border-r-2"
        />
      </div>
      <div className="my-4 mx-6">
        {restaurantDetails?.owner?.isNewUser && (
          <div>
            <button
              className="text-lg text-color hover:underline font-semibold"
              onClick={handleBackClick}
            >
              {" "}
              {"< "} Back
            </button>
          </div>
        )}
        <div className="flex justify-center flex-wrap md:flex md:flex-wrap md:justify-start">
          {updatedSpaces &&
            updatedSpaces.map((space) => (
              <AmenityAndSpaceCard
                key={space.title}
                isAmenitiesOrSpace="spaces"
                img={space.logo}
                title={space.title}
                handleClickAmenityOrSpace={() => handleClickSpace(space)}
                selected={space.selected || false}
              />
            ))}
        </div>
        {restaurantDetails?.owner?.isNewUser && (
          <SaveAndNextButton
            label="Save and Next"
            navigationHandler={handleFinishClick}
            type={""}
          />
        )}
        {!restaurantDetails?.owner?.isNewUser && (
          <SaveAndNextButton
            label="Save"
            navigationHandler={handleFinishClick}
            type={""}
          />
        )}
      </div>
      <ToastContainer />
    </div>
  );
};

export default SpacesManagement;
