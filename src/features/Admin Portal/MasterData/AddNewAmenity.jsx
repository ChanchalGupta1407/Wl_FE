import { useRef, useState } from "react";
import { FaCloudUploadAlt } from "react-icons/fa";
import Select from "react-select";

export default function AddNewAmenity({ onClose }) {
  const fileInputRef = useRef(null);
  const [selectedFile, setSelectedFile] = useState(null);

  const handleBrowseFileClick = () => {
    fileInputRef.current.click();
  };

  const handleFileChange = (event) => {
    const file = event.target.files[0];
    if (file) {
      setSelectedFile(URL.createObjectURL(file));
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const formData = new FormData(event.target);

    
    if (fileInputRef.current.files[0]) {
      formData.append("filesToUpload", fileInputRef.current.files[0]);
    }

    const formValues = Object.fromEntries(formData.entries());
    console.log(formValues);
  };

  const statusOptions = [
    { value: "Pending", label: "Pending", color: "#FBBF24" },
    { value: "Accepted", label: "Accepted", color: "#22C55E" },
    { value: "Rejected", label: "Rejected", color: "#EF4444" },
  ];

  const customStyles = {
    option: (provided, state) => ({
      ...provided,
      color: state.data.color,
      backgroundColor: state.isFocused ? "#E5E7EB" : "#FFFFFF",
      padding: 10,
    }),
    control: (provided) => ({
      ...provided,
      backgroundColor: "#f1f2f5",
      border: "1px solid rgb(75 85 99)",
    }),
    singleValue: (provided, state) => ({
      ...provided,
      color: state.data.color,
    }),
  };

  return (
    <div>
      <form className="grid gap-6 text-lg p-4" onSubmit={handleSubmit}>
        <div className="flex flex-col">
          <label htmlFor="title" className="font-semibold">
            TITLE
          </label>
          <input
            id="title"
            type="text"
            name="title"
            placeholder="e.g. Parking Facility"
            className="border border-gray-600 px-4 py-2 focus:outline-none bg-gray-100 text-black focus:ring focus:ring-blue-300"
          />
        </div>

        <div className="flex flex-col">
          <label htmlFor="description" className="font-semibold">
            DESCRIPTION
          </label>
          <input
            id="description"
            type="text"
            name="description"
            placeholder="e.g. Parking facility will be provided"
            className="border border-gray-600 px-4 py-2 focus:outline-none bg-gray-100 text-black focus:ring focus:ring-blue-300"
          />
        </div>

        <div className="flex flex-col">
          <label htmlFor="status" className="font-semibold">
            STATUS
          </label>
          <Select
            id="status"
            name="status"
            options={statusOptions}
            styles={customStyles}
            placeholder="Choose Status"
          />
        </div>

        <div className="flex flex-col">
          <label htmlFor="filesToUpload" className="font-semibold">
            ADD IMAGE
          </label>
          <div className="border border-dashed border-gray-600 bg-gray-100 p-4 text-center relative">
            <input
              ref={fileInputRef}
              id="filesToUpload"
              type="file"
              accept="image/png, image/jpeg"
              name="filesToUpload"
              className="hidden"
              onChange={handleFileChange}
            />
            <div className="flex flex-col items-center justify-center">
              {!selectedFile ? (
                <>
                  <FaCloudUploadAlt className="text-gray-500 text-5xl mb-2" />
                  <p className="text-gray-500">Choose a file or drag & drop it here</p>
                  <p className="text-gray-400 text-sm">JPEG, PNG Formats up to 10 MB</p>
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

        <div className="flex justify-center gap-4 mt-4">
          <button
            type="button"
            // onClick={onClose}
            className="px-4 py-2 text-white bg-gray-500 rounded-md hover:bg-gray-600"
          >
            Reset
          </button>
          <button type="submit" className="px-6 py-2 button rounded-lg">
            Add
          </button>
        </div>
      </form>
    </div>
  );
}
