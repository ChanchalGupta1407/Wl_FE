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
import DashboardHeader from "../../../components/DashboardHeader";
import KeyHighlights from "../../EntityManager/Profile/KeyHighlight";

// Default Weekly Availability
const defaultWeeklyAvailability = {
  Monday: { open: "09:00", close: "18:00", status: "Open" },
  Tuesday: { open: "09:00", close: "18:00", status: "Open" },
  Wednesday: { open: "09:00", close: "18:00", status: "Open" },
  Thursday: { open: "09:00", close: "18:00", status: "Open" },
  Friday: { open: "09:00", close: "18:00", status: "Open" },
  Saturday: { open: "09:00", close: "18:00", status: "Closed" },
  Sunday: { open: "09:00", close: "18:00", status: "Closed" },
};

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
  const [isAvailabilityModalOpen, setIsAvailabilityModalOpen] = useState(false);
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

  const [weeklyAvailability, setWeeklyAvailability] = useState(
    defaultWeeklyAvailability
  );

  useEffect(() => {
    if (!entityStoreData || !window.localStorage.getItem("auth")) {
      navigate("/error");
    }
  }, [entityStoreData, navigate]);

  useEffect(() => {
    if (fetchedResData) {
      const data = fetchedResData.data;
      dispatch(addUserData(data));
      dispatch(addAmenities(data.amenities));

      const savedAvailability = fetchedResData.data.weeklyAvailability || {};
      const mergedAvailability = {
        ...defaultWeeklyAvailability,
        ...savedAvailability,
      };
      setWeeklyAvailability(mergedAvailability);
      // Process highlights with consistent structure
      const unifiedHighlights = (data.keyHighlights || []).map((highlight) => ({
        _id: highlight._id,
        id: highlight._id,
        name: highlight.name || highlight.label,
        label: highlight.label || highlight.name,
        icon: highlight.icon,
        color: highlight.color,
        isCustom: highlight.isCustom || false,
      }));

      setEntityData({
        ...data,
        keyHighlights: unifiedHighlights,
      });

      setNoImages(data?.images?.length > 0 ? false : true);

      if (data.weeklyAvailability) {
        setWeeklyAvailability(data.weeklyAvailability);
      }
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

  const handleFileUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    setFileName(file.name);

    const toastId = toast.info("Uploading image...", {
      position: "top-right",
      autoClose: false,
      closeOnClick: false,
      pauseOnHover: true,
      draggable: false,
    });

    try {
      const result = await uploadFile(file).unwrap();
      if (result && result.url) {
        // Update both Redux state and backend immediately
        const updatedImages = [...(entityData.images || []), result.url];

        dispatch(addUserImages(result.url));
        setEntityData((prev) => ({
          ...prev,
          images: updatedImages,
        }));
        await updateEntityDetails({
          entityID: resId,
          body: { images: updatedImages },
        }).unwrap();

        setFileName("");
        toast.dismiss(toastId);

        toast.success("Image uploaded successfully!", {
          position: "top-right",
          autoClose: 3000,
        });
        refetch();
      } else {
        throw new Error("No URL returned from upload API");
      }
    } catch (error) {
      console.error("Upload error:", error);
      setFileName("");
      toast.dismiss(toastId);
      toast.error("File size exceeds 2MB limit. Please select a smaller file", {
        position: "top-right",
        autoClose: 5000,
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

  // Weekly Availability Handler
  const handleAvailabilityChange = (day, field, value) => {
    setWeeklyAvailability((prev) => ({
      ...prev,
      [day]: { ...prev[day], [field]: value },
    }));
  };

  const handleUpdateKeyHighlights = async (
    newHighlights,
    immediateSync = false
  ) => {
    // Update local state
    setEntityData((prev) => ({
      ...prev,
      keyHighlights: newHighlights,
    }));

    // If immediateSync is true, save to backend immediately
    if (immediateSync) {
      try {
        // Prepare highlights in backend-expected format
        const keyHighlights = newHighlights.map((h) => ({
          // For admin highlights
          ...(h.isCustom
            ? {}
            : {
                id: h.id,
                label: h.label,
                color: h.color,
              }),
          // For custom highlights
          ...(h.isCustom
            ? {
                _id: h._id,
                name: h.name,
              }
            : {}),
          // Common fields
          icon: h.icon,
          isCustom: h.isCustom,
        }));

        const body = {
          keyHighlights: keyHighlights,
        };

        await updateEntityDetails({ entityID: resId, body }).unwrap();

        // Refetch to ensure UI is in sync with backend
        await refetch();

        toast.success("Highlights saved successfully");
      } catch (error) {
        toast.error("Error saving highlights");
        console.error("Error saving highlights:", error);
        throw error; // Re-throw to handle in KeyHighlights component
      }
    }
  };

  const handleNextClick = async (e) => {
    if (e) e.preventDefault();

    if (!entityData) {
      toast.error("Entity data not available");
      return;
    }

    const contactPattern = /^\d{10}$/;
    if (!contactPattern.test(entityData.contact_no)) {
      setEntityData((prevData) => ({
        ...prevData,
        contactError: "Please enter a valid mobile number",
      }));
      toast.error("Invalid contact number. Please enter 10 digits.");
      return;
    }

    try {
      // Prepare highlights in consistent format
      const keyHighlights = entityData.keyHighlights.map((h) => ({
        _id: h._id,
        name: h.name,
        label: h.label,
        icon: h.icon,
        color: h.color,
        isCustom: h.isCustom,
      }));

      const body = {
        name: entityData.name,
        description: entityData.description,
        address: entityData.address,
        contact_no: entityData.contact_no,
        images: entityData.images,
        weeklyAvailability,
        keyHighlights: keyHighlights,
      };

      await updateEntityDetails({ entityID: resId, body }).unwrap();
      toast.success("Profile updated successfully");
      refetch();
    } catch (error) {
      toast.error("Error updating profile");
      console.error("Error updating profile:", error);
    }
  };
  // Handle saving availability changes
  const handleSaveAvailability = () => {
    setIsAvailabilityModalOpen(false);
    toast.success("Availability settings saved successfully");
  };

  let images = entityStoreData.images || [];

  if (isLoading || !entityData) {
    return (
      <div className="h-screen w-full flex justify-center items-center">
        <div>
          <img
            src="https://res.cloudinary.com/dpifecav9/image/upload/v1730179401/loading_eiuxlx.gif"
            alt="Loading"
          />
        </div>
      </div>
    );
  }

  return (
    <>
      <DashboardHeader title="Profile" />

      <div className="flex items-center justify-center min-h-screen bg-gradient-to-r from-gray-100 to-gray-200 xl:p-6 px-2 py-2">
        <div className="bg-white shadow-lg rounded-lg overflow-hidden w-full transform transition-transform duration-300">
          <div className="p-2 xl:p-4">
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
                      value={entityData.name || ""}
                      onChange={handleNameChange}
                      required
                      className="mt-1 block w-full p-3 border rounded-md shadow-md focus:outline-none focus:ring-2 focus:ring-[#20B08E]"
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
                      value={entityData.email || ""}
                      onChange={handleEmailChange}
                      onBlur={validateEmail}
                      required
                      className="mt-1 block w-full p-3 border rounded-md shadow-md focus:outline-none focus:ring-2 focus:ring-[#20B08E]"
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
                </div>
                <div className="space-y-5">
                  <div>
                    <label className="text-sm font-medium text-gray-600">
                      Address
                    </label>
                    <input
                      type="text"
                      name="address"
                      value={entityData.address || ""}
                      onChange={handleAddressChange}
                      required
                      className="mt-1 block w-full p-3 border rounded-md shadow-md focus:outline-none focus:ring-2 focus:ring-[#20B08E]"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-600">
                      Contact No.
                    </label>
                    <input
                      type="number"
                      name="contact"
                      value={entityData.contact_no || ""}
                      onChange={handleContactChange}
                      onBlur={validatePhoneNumber}
                      required
                      className="mt-1 block w-full p-3 border rounded-md shadow-md focus:outline-none focus:ring-2 focus:ring-[#20B08E]"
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
                </div>
              </div>

              {/* Key Highlights Section */}
              <div className="mb-10">
                <KeyHighlights
                  keyHighlights={entityData.keyHighlights || []}
                  onUpdate={handleUpdateKeyHighlights}
                  entityId={resId}
                />
              </div>

              {/* Weekly Availability */}
              <div className="md:col-span-full mb-10">
                <label className="text-sm font-medium text-gray-600">
                  Weekly Availability
                </label>

                <div className="mt-3">
                  <button
                    type="button"
                    onClick={() => setIsAvailabilityModalOpen(true)}
                    className="bg-green-600 text-white px-5 py-2 rounded-lg shadow hover:bg-green-700 transition"
                  >
                    Set Weekly Availability
                  </button>
                </div>

                <div className="mt-4 bg-gray-50 p-4 rounded-lg shadow-inner">
                  {Object.keys(weeklyAvailability).map((day) => (
                    <div key={day} className="flex items-center space-x-3 mb-2">
                      <span className="font-medium w-28">{day}:</span>
                      {weeklyAvailability[day].status === "Closed" ? (
                        <span className="bg-red-100 text-red-700 px-3 py-1 rounded-full text-sm">
                          Closed
                        </span>
                      ) : (
                        <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-sm">
                          {weeklyAvailability[day].open} -{" "}
                          {weeklyAvailability[day].close}
                        </span>
                      )}
                    </div>
                  ))}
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

        {/* Availability Modal */}
        {isAvailabilityModalOpen && (
          <div className="fixed inset-0 bg-black/30 backdrop-blur-sm flex justify-center items-center z-50">
            <div className="bg-white w-full max-w-4xl rounded-2xl shadow-xl p-6 relative max-h-[90vh] overflow-y-auto border-t-4 border-green-600">
              <button
                onClick={() => setIsAvailabilityModalOpen(false)}
                className="absolute top-4 right-4 text-gray-500 hover:text-red-500 text-2xl"
              >
                ✕
              </button>

              <h2 className="text-2xl font-bold mb-6 text-green-700 text-center">
                Set Weekly Availability
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {Object.keys(weeklyAvailability).map((day) => (
                  <div
                    key={day}
                    className="bg-gray-50 border border-gray-200 p-5 rounded-lg shadow-sm hover:shadow-md transition"
                  >
                    <h3 className="font-semibold mb-3 text-green-700">{day}</h3>
                    <div className="flex space-x-4 mb-3">
                      <div>
                        <label className="text-sm text-gray-600">Opening</label>
                        <input
                          type="time"
                          value={weeklyAvailability[day].open}
                          onChange={(e) =>
                            handleAvailabilityChange(
                              day,
                              "open",
                              e.target.value
                            )
                          }
                          className="mt-1 block w-full p-2 border rounded-md shadow focus:outline-none focus:ring-2 focus:ring-green-500"
                        />
                      </div>
                      <div>
                        <label className="text-sm text-gray-600">Closing</label>
                        <input
                          type="time"
                          value={weeklyAvailability[day].close}
                          onChange={(e) =>
                            handleAvailabilityChange(
                              day,
                              "close",
                              e.target.value
                            )
                          }
                          className="mt-1 block w-full p-2 border rounded-md shadow focus:outline-none focus:ring-2 focus:ring-green-500"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="text-sm text-gray-600">Status</label>
                      <select
                        value={weeklyAvailability[day].status}
                        onChange={(e) =>
                          handleAvailabilityChange(
                            day,
                            "status",
                            e.target.value
                          )
                        }
                        className="mt-1 block w-full p-2 border rounded-md shadow focus:outline-none focus:ring-2 focus:ring-green-500"
                      >
                        <option value="Open">Open</option>
                        <option value="Closed">Closed</option>
                      </select>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex justify-end mt-8 space-x-4">
                <button
                  onClick={() => setIsAvailabilityModalOpen(false)}
                  className="px-5 py-2 rounded-lg bg-gray-100 text-gray-700 hover:bg-gray-200 transition"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSaveAvailability}
                  className="px-6 py-2 rounded-lg bg-gradient-to-r from-green-500 to-green-600 text-white font-semibold shadow-md hover:shadow-lg transition"
                >
                  Save Changes
                </button>
              </div>
            </div>
          </div>
        )}

        <EditImagesOverlay
          isOpen={isPopupVisible}
          images={images}
          togglePopup={togglePopup}
          handleFileUpload={handleFileUpload}
          fileName={fileName}
          handleNoImages={handleNoImages}
          entityId={resId}
          entityData={entityData}
          setEntityData={setEntityData}
        />

        <ToastContainer />
      </div>
    </>
  );
};

export default Profile;
