import { useState } from "react";
import StartUpHeader from "../../../components/StartUpHeader";
import { FaUser } from "react-icons/fa";
import { CameraAltOutlined } from "@material-ui/icons";
import { BsPencil } from "react-icons/bs";
const StartUpProfile = () => {
  const [isEditMode, setIsEditMode] = useState(false);
  const [profileImage, setProfileImage] = useState(null);

  const handleImageUpload = (event) => {
    const file = event.target.files[0];
    if (file) {
      setProfileImage(URL.createObjectURL(file));
    }
  };

  return (
    <>
      <StartUpHeader title="Profile" />
      <div className="pb-8  min-h-screen">
        <div className=" p-3 md:p-6 rounded-md shadow-md max-w-6xl mx-auto">
          <h2 className="text-xl font-semibold mb-4 md:ml-2 text-center md:text-left">
            My Profile
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="flex flex-col items-center border rounded-md p-4 pt-16 md:h-[89%] bg-white">
              <div className="relative">
                <div className="w-20 h-20 md:w-24 md:h-24 xl:w-36 xl:h-36 rounded-full overflow-hidden bg-gray-200 flex items-center justify-center">
                  {profileImage ? (
                    <img
                      src={profileImage}
                      alt="Profile Preview"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <FaUser className="text-4xl md:text-5xl xl:text-7xl text-teal-600" />
                  )}
                </div>

                <label
                  htmlFor="profile-upload"
                  className="absolute -bottom-3 md:-bottom-4 -right-4 md:-right-2 bg-white p-2 rounded-full cursor-pointer border shadow-md"
                >
                  <CameraAltOutlined />
                </label>
                <input
                  id="profile-upload"
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                />
              </div>
              <div className="mt-4 text-center">
                <p className="font-semibold">Aryan Sharma</p>
                <p className="text-sm text-gray-500 ">WorkLeisure Pvt. Ltd.</p>
                <p className="text-sm text-gray-500">Workleisure@gmail.com</p>
              </div>
              {profileImage && (
                <button
                  onClick={() => setProfileImage(null)}
                  className="text-xs text-red-500 mt-2 hover:underline"
                >
                  Remove Profile Image
                </button>
              )}

              <button className="mt-20 text-teal-600 font-medium hover:underline">
                Change Password
              </button>
            </div>
            <div className="md:col-span-2 space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="md:text-lg font-medium">Personal Information</h3>
                <button
                  onClick={() => setIsEditMode(!isEditMode)}
                  className="text-base hover:underline text-teal-600 "
                >
                  <span className="flex items-center gap-1">
                    <BsPencil /> Edit
                  </span>
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm mb-1 block px-2">Name</label>
                  <input
                    type="text"
                    defaultValue="Aryan Sharma"
                    disabled={!isEditMode}
                    className="border text-sm border-gray-300 rounded-md px-3 py-2 w-full focus:ring-2 focus:ring-teal-500 "
                  />
                </div>
                <div>
                  <label className="text-sm  mb-1 block px-2">
                    Company Name
                  </label>
                  <input
                    type="text"
                    defaultValue="WorkLeisure Pvt. Ltd."
                    disabled={!isEditMode}
                    className="border text-sm border-gray-300 rounded-md px-3 py-2 w-full focus:ring-2 focus:ring-teal-500 "
                  />
                </div>
                <div>
                  <label className="text-sm  mb-1 block px-2">
                    Company Type
                  </label>
                  <select
                    disabled={!isEditMode}
                    defaultValue="Pvt. Ltd."
                    className="border text-sm border-gray-300 rounded-md px-3 py-2 w-full focus:ring-2 focus:ring-teal-500 bg-gray-100 "
                  >
                    <option>Pvt. Ltd.</option>
                    <option>LLP</option>
                    <option>OPC</option>
                  </select>
                </div>
                <div>
                  <label className="text-sm  mb-1 block px-2">
                    Company Email
                  </label>
                  <input
                    type="email"
                    defaultValue="Workleisure@gmail.com"
                    disabled={!isEditMode}
                    className="border text-sm border-gray-300 rounded-md px-3 py-2 w-full focus:ring-2 focus:ring-teal-500"
                  />
                </div>
                <div>
                  <label className="text-sm  mb-1 block px-2">
                    Mobile Number
                  </label>
                  <input
                    type="text"
                    defaultValue="9988774455"
                    disabled={!isEditMode}
                    className="border text-sm border-gray-300 rounded-md px-3 py-2 w-full focus:ring-2 focus:ring-teal-500 "
                  />
                </div>
                <div>
                  <label className="text-sm  mb-1 block px-2">
                    Company GST Number
                  </label>
                  <input
                    type="text"
                    defaultValue="GSTIN1122334455"
                    disabled={!isEditMode}
                    className="border text-sm border-gray-300 rounded-md px-3 py-2 w-full focus:ring-2 focus:ring-teal-500 "
                  />
                </div>
                <div>
                  <label className="text-sm  mb-1 block px-2">Website</label>
                  <input
                    type="text"
                    defaultValue="www.workleisure.com"
                    disabled={!isEditMode}
                    className="border text-sm border-gray-300 rounded-md px-3 py-2 w-full focus:ring-2 focus:ring-teal-500 "
                  />
                </div>
                <div>
                  <label className="text-sm  mb-1 block px-2">
                    LinkedIn Profile URL
                  </label>
                  <input
                    type="text"
                    defaultValue="http://workleisure/in"
                    disabled={!isEditMode}
                    className="border text-sm border-gray-300 rounded-md px-3 py-2 w-full focus:ring-2 focus:ring-teal-500 "
                  />
                </div>
                <div>
                  <label className="text-sm  mb-1 block px-2">
                    Instagram Profile URL
                  </label>
                  <input
                    type="text"
                    defaultValue="http://workleisure/in"
                    disabled={!isEditMode}
                    className="border text-sm md:pb-12 border-gray-300 rounded-md px-3 py-2 md:h-[73%] w-full focus:ring-2 focus:ring-teal-500 "
                  />
                </div>
                <div>
                  <label className="text-sm  mb-1 block px-2">
                    Postal Address
                  </label>
                  <textarea
                    rows={3}
                    defaultValue="Garden Theatre, Smriti Van, Jawahar Lal Nehru Marg, Jhalana Doongri, Jaipur, Rajasthan 302017"
                    disabled={!isEditMode}
                    className="text-sm border border-gray-300 rounded-md px-3 py-2 w-full focus:ring-2 focus:ring-teal-500 "
                  />
                </div>
              </div>
              <div className="flex justify-end">
                <button
                  className={`bg-teal-600 text-white px-6 py-2 rounded-md hover:bg-teal-700 ${
                    !isEditMode ? "opacity-50 cursor-not-allowed" : ""
                  }`}
                  disabled={!isEditMode}
                >
                  Save
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};
export default StartUpProfile;
