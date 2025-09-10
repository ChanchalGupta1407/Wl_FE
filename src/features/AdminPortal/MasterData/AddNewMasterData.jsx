import { useRef, useState } from "react";
import { FaCloudUploadAlt } from "react-icons/fa";
import Select from "react-select";
import {
  useAddAmenityDataMutation,
  useAddSpaceDataMutation,
  useAddAdminHighlightMutation,
} from "../../../services/AdminPortal/MasterData/apiMasterData";

// Icon options for key highlights
const iconOptions = [
  { value: "Wifi", label: "WiFi" },
  { value: "Car", label: "Parking" },
  { value: "Coffee", label: "Coffee" },
  { value: "Utensils", label: "Food" },
  { value: "Users", label: "Family" },
  { value: "Music", label: "Music" },
  { value: "Camera", label: "Photography" },
  { value: "Shield", label: "Security" },
  { value: "Heart", label: "Service" },
  { value: "Clock", label: "Time" },
  { value: "Award", label: "Award" },
  { value: "Star", label: "Premium" },
];

export default function AddNewMasterData({ 
  type, 
  onClose, 
  refetchAmenity, 
  refetchSpaceType, 
  refetchHighlights 
}) {
  const [adminId, setAdminId] = useState(null)
  const fileInputRef = useRef(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [status, setStatus] = useState(null);
  const [selectedIcon, setSelectedIcon] = useState(null);
  const [uploadedImageUrl, setUploadedImageUrl] = useState(null);
  const [addSpaceData] = useAddSpaceDataMutation();
  const [addAmenity] = useAddAmenityDataMutation();
  const [addAdminHighlight] = useAddAdminHighlightMutation();

  const handleBrowseFileClick = () => {
    fileInputRef.current.click();
  };

  const handleFileChange = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    setSelectedFile(URL.createObjectURL(file));

    const data = new FormData();
    data.append("file", file);
    data.append("upload_preset", "entity-images");
    data.append("cloud_name", "drwwaz5g9");

    try {
      const response = await fetch(
        "https://api.cloudinary.com/v1_1/drwwaz5g9/image/upload",
        {
          method: "POST",
          body: data,
        }
      );
      const result = await response.json();

      if (response.ok) {
        setUploadedImageUrl(result.secure_url);
      } else {
        console.error("Cloudinary upload failed", result);
      }
    } catch (error) {
      console.error("Error uploading image to Cloudinary:", error);
    }
  };

  useEffect(() => {
  try {
    const authStr = window?.localStorage?.auth;
    if (authStr) {
      const authObj = JSON.parse(authStr);
      setAdminId(authObj.user._id);
    }
  } catch (error) {
    console.error('Error getting admin ID:', error);
  }
}, []);

  const handleSubmit = async (event) => {
    event.preventDefault();
    
   if (type === "highlightType" && !adminId) {
      console.error('Admin ID is required for highlights');
      return;
    }
  const formData = new FormData(event.target);

  let adminId;
  try {
      if (type === "highlightType") {
        const highlightData = {
          name: formValues.title, 
          icon: selectedIcon?.value || "Star", 
          createdBy: adminId, 
        };
        await addAdminHighlight(highlightData).unwrap(); 
        refetchHighlights();
      }
  } catch (error) {
    console.error('Error parsing auth data:', error);
    return;
  }

  if (!adminId) {
    console.error('Admin ID not found');
    return;
  }

    const formValues = Object.fromEntries(formData.entries());

    try {
      if (type === "amenityType") {
        if (uploadedImageUrl) {
          formData.append("logo", uploadedImageUrl);
        } else {
          console.error("Image not uploaded. Please try again.");
          return;
        }
        await addAmenity(formValues);
        refetchAmenity();
        
      } else if (type === "spaceType") {
        if (uploadedImageUrl) {
          formData.append("logo", uploadedImageUrl);
        } else {
          console.error("Image not uploaded. Please try again.");
          return;
        }
        await addSpaceData(formValues);
        refetchSpaceType();
        
      } else if (type === "highlightType") {
        const highlightData = {
          name: formValues.title, 
          icon: selectedIcon?.value || "Star", 
          createdBy: adminId,
        };
        await addAdminHighlight(highlightData);
        refetchHighlights();
      }
      
      console.log(`${type} added successfully!`);
    } catch (error) {
      console.error(`Error adding ${type}:`, error);
    }
    onClose();
  };

  const statusOptions = [
    { value: "PENDING", label: "PENDING", color: "#FBBF24" },
    { value: "ACCEPTED", label: "ACCEPTED", color: "#22C55E" },
    { value: "REJECTED", label: "REJECTED", color: "#EF4444" },
  ];

  const customStyles = {
    option: (provided, state) => ({
      ...provided,
      color: state.data.color || "#374151",
      backgroundColor: state.isFocused ? "#E5E7EB" : "#FFFFFF",
    }),
    control: (provided) => ({
      ...provided,
      backgroundColor: "#f1f2f5",
      border: "1px solid rgb(75 85 99)",
    }),
    singleValue: (provided, state) => ({
      ...provided,
      color: state.data.color || "#374151",
    }),
  };

  const isHighlightType = type === "highlightType";

  return (
    <div className="lg:grid gap-6 px-2 py-4 md:py-2 md:px-6 h-full w-full">
      <form className="" onSubmit={handleSubmit}>
        <h2 className="text-lg lg:text-xl text-center font-bold">
          Add New {type === "highlightType" ? "Key Highlight" : type}
        </h2>

        <div className="flex flex-col">
          <label htmlFor="title" className="md:font-semibold">
            {isHighlightType ? "HIGHLIGHT NAME" : "TITLE"}
          </label>
          <input
            id="title"
            type="text"
            name="title"
            placeholder={`e.g. ${isHighlightType ? "Free WiFi" : `${type} Title`}`}
            className="border border-gray-600 px-4 py-2 focus:outline-none bg-gray-100"
            required
          />
        </div>

        {!isHighlightType && (
          <div className="flex flex-col">
            <label htmlFor="description" className="md:font-semibold">
              DESCRIPTION
            </label>
            <input
              id="description"
              type="text"
              name="description"
              placeholder={`e.g. ${type} Description`}
              className="border border-gray-600 px-4 py-2 focus:outline-none bg-gray-100"
            />
          </div>
        )}

        {!isHighlightType && (
          <div className="flex flex-col">
            <label htmlFor="status" className="md:font-semibold">
              STATUS
            </label>
            <Select
              id="status"
              name="status"
              options={statusOptions}
              styles={customStyles}
              placeholder="Choose Status"
              onChange={(selectedOption) => setStatus(selectedOption?.value)}
            />
          </div>
        )}

        {isHighlightType ? (
          <div className="flex flex-col">
            <label htmlFor="icon" className="md:font-semibold">
              SELECT ICON
            </label>
            <Select
              id="icon"
              name="icon"
              options={iconOptions}
              styles={customStyles}
              placeholder="Choose Icon"
              value={selectedIcon}
              onChange={setSelectedIcon}
              required
            />
          </div>
        ) : (
        <div className="flex flex-col">
          <label htmlFor="logo" className="md:font-semibold">
            ADD IMAGE
          </label>
          <div className="border border-dashed border-gray-600 bg-gray-100 p-4 text-center relative">
            <input
              ref={fileInputRef}
              id="logo"
              type="file"
              accept="image/png, image/jpeg, image/jpg"
              name="logo"
              className="hidden"
              onChange={handleFileChange}
            />
            <div className="flex flex-col items-center justify-center">
              {!selectedFile ? (
                <>
                  <FaCloudUploadAlt className="text-gray-500 text-5xl mb-2" />
                  <p className="text-gray-500">
                    Choose a file or drag & drop it
                  </p>
                </>
              ) : (
                <img
                  src={selectedFile}
                  alt="Preview"
                  className="w-full h-32 object-cover border border-gray-300 rounded-md"
                />
              )}
            </div>
            <button
              type="button"
              onClick={handleBrowseFileClick}
              className="mt-4 px-4 py-2 button rounded-md"
            >
              Browse File
            </button>
          </div>
        </div>
        )}

        <div className="flex justify-center gap-4 mt-4">
          <button
            type="button"
            className="px-4 py-2 bg-gray-500 text-white rounded-md"
            onClick={onClose}
          >
            Cancel
          </button>
          <button type="submit" className="px-6 py-2 button rounded-lg">
            Add
          </button>
        </div>
      </form>
    </div>
  );
}