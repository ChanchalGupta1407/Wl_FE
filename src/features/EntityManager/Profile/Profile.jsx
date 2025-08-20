import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import ProfileImageSlider from "./ProfileImageSlider";
import EditImagesOverlay from "./EditImagesOverlay";
import ProfileImageBg from "./ProfileImageBg";
import { useDispatch, useSelector } from "react-redux";
import {
  addAmenities,
  addUserData,
  addUserImages,
} from "../../../services/EntityManager/Entity/entitySlice";
import {
  useGetEntityDetailsQuery,
  useUpdateEntityDetailsMutation,
} from "../../../services/EntityManager/Entity/apiEntity";
import { useUploadFileMutation } from "../../../services/EntityManager/Upload/apiUpload"; 
import SaveAndNextButton from "../../../components/SaveAndNextButton";
import Header from "../../../components/Header";
import DashboardHeader from "../../../components/DashboardHeader";

const Profile = () => {
  const entityStoreData = useSelector((store) => store.entityData.user);
  const [entityData, setEntityData] = useState(entityStoreData);
  const [errorVibrate, setErrorVibrate] = useState(false);
  const [updateEntityDetails, { isSuccess, isError }] =
    useUpdateEntityDetailsMutation();
  const [uploadFile, { isLoading: isUploading }] = useUploadFileMutation(); 
  const [noImages, setNoImages] = useState(true);
  const [isPopupVisible, setIsPopupVisible] = useState(false);
  const [fileName, setFileName] = useState("");
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const authStr = window?.localStorage?.auth;
  const authObj = JSON.parse(authStr);
  const resId = authObj.user.entity_id;

  const {
    data: fetchedResData,
    isLoading,
    refetch,
  } = useGetEntityDetailsQuery(resId);

  useEffect(() => {
    if (!entityStoreData || !window.localStorage.getItem("auth")) {
      navigate("/error");
    }
  }, [entityStoreData, navigate]);

  useEffect(() => {
    if (fetchedResData) {
      dispatch(addUserData(fetchedResData?.data));
      setEntityData(fetchedResData?.data);
      dispatch(addAmenities(fetchedResData?.data?.amenities));
      setNoImages(fetchedResData?.data?.images?.length > 0 ? false : true);
    }
  }, [fetchedResData]);

  useEffect(() => {
    if (entityStoreData) {
      window.localStorage.setItem("User_Data", JSON.stringify(entityStoreData));
    }
  }, [entityStoreData]);

  const handleNoImages = (areNoImages) => {
    setNoImages(areNoImages);
  };

  useEffect(() => {
    dispatch(addUserData(entityData));
  }, [entityData]);

  // Updated handleFileUpload function using RTK Query
  const handleFileUpload = async (event) => {
    try {
      const file = event.target.files[0];
      if (!file) return;

      setFileName(file.name);

      // Show loading toast
      toast.info("Uploading image...", {
        position: "top-right",
        autoClose: false,
        closeOnClick: false,
        pauseOnHover: false,
        draggable: false,
      });

      // Use RTK Query mutation for file upload
      const result = await uploadFile(file).unwrap();
      
      // Add the uploaded image URL to Redux store
      dispatch(addUserImages(result.url));
      
      // Clear filename and show success message
      setFileName("");
      toast.dismiss(); // Dismiss loading toast
      toast.success("Image uploaded successfully!", {
        position: "top-right",
        autoClose: 3000,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true,
      });

    } catch (error) {
      console.error("Upload error:", error);
      setFileName("");
      toast.dismiss(); // Dismiss loading toast
      toast.error("Failed to upload image. Please try again.", {
        position: "top-right",
        autoClose: 5000,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true,
      });
    }
  };

  const togglePopup = () => {
    setIsPopupVisible(!isPopupVisible);
  };

  const handleNameChange = (e) => {
    setEntityData({
      ...entityData,
      name: e.target.value,
    });
  };
  
  const handleAddressChange = (e) => {
    setEntityData({
      ...entityData,
      address: e.target.value,
    });
  };

  const handleContactChange = (e) => {
    setEntityData({
      ...entityData,
      contact_no: e.target.value,
      contactError: "",
    });
  };

  const validatePhoneNumber = () => {
    setErrorVibrate(false);
    const contactPattern = /^\d{10}$/;
    if (!contactPattern.test(entityData.contact_no)) {
      setEntityData((prevData) => ({
        ...prevData,
        contactError: "Please enter a valid mobile number",
      }));
    }
  };

  const handleEmailChange = (e) => {
    setEntityData({
      ...entityData,
      email: e.target.value,
      emailError: "",
    });
  };

  const validateEmail = () => {
    setErrorVibrate(false);
    const emailRegex = /\S+@\S+\.\S+/;
    if (!emailRegex.test(entityData.email)) {
      setEntityData((prevData) => ({
        ...prevData,
        emailError: "Please enter a valid email address",
      }));
    }
  };

  const handleDateChange = (e) => {
    setEntityData({
      ...entityData,
      date: e.target.value,
    });
  };
  
  const handleOpenTimeChange = (e) => {
    setEntityData({
      ...entityData,
      opening_time: e.target.value,
    });
  };
  
  const handleCloseTimeChange = (e) => {
    setEntityData({
      ...entityData,
      closing_time: e.target.value,
    });
  };
  
  const handleStatusChange = (e) => {
    setEntityData({
      ...entityData,
      status: e.target.value,
    });
  };

  const handleNextClick = async (e) => {
    e.preventDefault();
    if (!entityData.emailError && !entityData.contactError) {
      setErrorVibrate(false);

      const body = {
        name: entityStoreData.name,
        email: entityStoreData.email,
        address: entityStoreData.address,
        opening_time: entityStoreData.opening_time,
        closing_time: entityStoreData.closing_time,
        status: entityStoreData.status,
        date: entityStoreData.date,
        images: entityStoreData.images,
        contact_no: entityStoreData.contact_no,
      };

      try {
        const localStorageData = JSON.parse(
          window.localStorage.getItem("User_Data")
        );

        const entityID = localStorageData.entity_id;
        await updateEntityDetails({ entityID, body });
        
        if (isSuccess) {
          refetch();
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

          if (entityStoreData?.owner?.isNewUser) {
            navigate("/entity_manager/amenity");
          }
        } else if (isError) {
          toast.error("Failed to update changes. Please try again later.", {
            position: "top-right",
            autoClose: 5000,
            closeOnClick: true,
            pauseOnHover: true,
            draggable: true,
          });
        }
      } catch (error) {
        toast.error("An unexpected error occurred. Please try again.", {
          position: "top-right",
          autoClose: 5000,
          closeOnClick: true,
          pauseOnHover: true,
          draggable: true,
        });
      }
    } else {
      setErrorVibrate(true);
    }
  };

  const dateFormatter = (dateString) => {
    const formattedDate = dateString.split("T")[0];
    return formattedDate;
  };

  const currentDate = () => {
    let timestamp = Date.now();
    let date = new Date(timestamp);
    let isoString = date.toISOString();
    let formattedDate = isoString.split("T")[0];
    return formattedDate;
  };

  let images = entityStoreData.images;

  if (isLoading || !entityData) {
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
    <>
      <DashboardHeader title="Profile" />

      <div className="flex items-center justify-center min-h-screen bg-gradient-to-r  from-gray-100 to-gray-200 xl:p-6 px-2 py-2">
        <div className="bg-white shadow-lg rounded-lg overflow-hidden w-full transform transition-transform duration-300">
          {/* <Header
          title="Your Profile"
          className="shadow-xl border-b-1s border-t-2 border-r-2"
        /> */}
          <div className="p-2 xl:p-4 ">
            {noImages && <ProfileImageBg togglePopup={togglePopup} />}
            {!noImages && (
              <div className="h-[306px]">
                <ProfileImageSlider images={images} togglePopup={togglePopup} />
              </div>
            )}
            <form onSubmit={handleNextClick}>
              <div className="grid md:grid-cols-2 grid-cols-1 gap-8 my-10">
                <div className="space-y-5">
                  <div>
                    <label className="text-sm font-medium text-gray-600">
                      Entity Name
                    </label>
                    <input
                      type="text"
                      name="entity_name"
                      value={entityData.name}
                      onChange={handleNameChange}
                      required
                      className="mt-1 block w-full p-3 border rounded-md shadow-md focus:outline-none focus:ring-2 focus:ring-[#20B08E] transition-transform duration-300"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-600">
                      Email
                    </label>
                    <input
                      type="text"
                      name="email"
                      disabled
                      value={entityData.email}
                      onChange={handleEmailChange}
                      onBlur={validateEmail}
                      onFocus={() => {
                        "email";
                      }}
                      required
                      className="mt-1 block w-full p-3 border rounded-md shadow-md focus:outline-none focus:ring-2 focus:ring-[#20B08E] transition-transform duration-300"
                    />
                    {entityData.emailError && (
                      <p
                        className={`text-red-500 text-sm font-semibold mt-1 ${
                          errorVibrate ? "animate-vibrate" : ""
                        }`}
                      >
                        {entityData.emailError}
                      </p>
                    )}
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-600">
                      Date
                    </label>
                    <input
                      type="date"
                      name="date"
                      value={
                        entityData?.date
                          ? dateFormatter(entityData?.date)
                          : currentDate()
                      }
                      onChange={handleDateChange}
                      required
                      className="mt-1 block w-full p-3 border rounded-md shadow-md focus:outline-none focus:ring-2 focus:ring-[#20B08E] transition-transform duration-300"
                    />
                  </div>
                </div>
                <div className="space-y-5">
                  <div>
                    <label className="text-sm font-medium text-gray-600">
                      Address
                    </label>
                    <input
                      type="text"
                      name="address"
                      value={entityData.address}
                      onChange={handleAddressChange}
                      required
                      className="mt-1 block w-full p-3 border rounded-md shadow-md focus:outline-none focus:ring-2 focus:ring-[#20B08E] transition-transform duration-300"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-600">
                      Contact No.
                    </label>
                    <input
                      type="number"
                      name="contact"
                      value={entityData.contact_no}
                      onChange={handleContactChange}
                      onBlur={validatePhoneNumber}
                      required
                      className="mt-1 block w-full p-3 border rounded-md shadow-md focus:outline-none focus:ring-2 focus:ring-[#20B08E] transition-transform duration-300"
                    />
                    {entityData.contactError && (
                      <p
                        className={`text-red-500 text-sm font-semibold mt-1 ${
                          errorVibrate ? "animate-vibrate" : ""
                        }`}
                      >
                        {entityData.contactError}
                      </p>
                    )}
                  </div>
                  <div className="md:flex md:space-x-4 space-y-5 md:space-y-0">
                    <div>
                      <label className="text-sm font-medium text-gray-600">
                        Opening Time
                      </label>
                      <input
                        type="time"
                        name="opening_time"
                        value={
                          entityData?.opening_time
                            ? entityData?.opening_time
                            : "00:00"
                        }
                        onChange={handleOpenTimeChange}
                        required
                        className="mt-1 block w-full p-3 border rounded-md shadow-md focus:outline-none focus:ring-2 focus:ring-[#20B08E] transition-transform duration-300"
                      />
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-600">
                        Closing Time
                      </label>
                      <input
                        type="time"
                        name="closing_time"
                        value={
                          entityData?.closing_time
                            ? entityData?.closing_time
                            : "00:00"
                        }
                        onChange={handleCloseTimeChange}
                        required
                        className="mt-1 block w-full p-3 border rounded-md shadow-md focus:outline-none focus:ring-2 focus:ring-[#20B08E] transition-transform duration-300"
                      />
                    </div>
                  </div>
                </div>
                <div className="md:col-span-full">
                  <label className="text-sm font-medium text-gray-600">
                    Status
                  </label>
                  <select
                    name="status"
                    value={entityData.status}
                    onChange={handleStatusChange}
                    required
                    className="mt-1 block w-full p-3 border rounded-md shadow-md focus:outline-none focus:ring-2 focus:ring-[#20B08E] transition-transform duration-300"
                  >
                    <option value="Open">Open</option>
                    <option value="Closed">Closed</option>
                  </select>
                </div>
              </div>

              {entityStoreData?.owner?.isNewUser && (
                <SaveAndNextButton
                  label="Save and Next"
                  type="submit"
                  disabled={isUploading}
                />
              )}
              {!entityStoreData?.owner?.isNewUser && (
                <SaveAndNextButton
                  label="Save"
                  type="submit"
                  disabled={isUploading}
                />
              )}
            </form>
          </div>
        </div>
        <EditImagesOverlay
          isOpen={isPopupVisible}
          images={images}
          togglePopup={togglePopup}
          handleFileUpload={handleFileUpload}
          fileName={fileName}
          handleNoImages={handleNoImages}
        />

        <ToastContainer />
      </div>
    </>
  );
};

export default Profile;