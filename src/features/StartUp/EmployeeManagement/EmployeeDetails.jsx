import StartUpHeader from "../../../components/StartUpHeader";
import { FaUser } from "react-icons/fa";
import { CameraAltOutlined } from "@material-ui/icons";
import { useNavigate } from "react-router-dom";
const EmployeeDetails = () => {
  const navigate = useNavigate();
  const handleclick = () => {
    navigate("/startup/employee");
  };
  return (
    <>
      <StartUpHeader title="Employee Details" />
      <div className="pb-8 min-h-screen">
        <button
          onClick={handleclick}
          className="mt-4 pl-6 text-base font-medium  hover:underline text-teal-600"
        >
          ← Back
        </button>
        <div className="p-3 md:p-6 border border-gray-300 rounded-lg max-w-5xl mx-auto mt-6 bg-white">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="flex flex-col items-center border rounded-md p-4 pt-16 md:h-[89%] bg-white">
              <div className="relative">
                <div className="w-20 h-20 md:w-24 md:h-24 xl:w-36 xl:h-36 rounded-full bg-gray-200 flex items-center justify-center text-3xl text-teal-600">
                  <FaUser className="text-4xl md:text-5xl xl:text-7xl" />
                </div>
                <div className="absolute -bottom-3 md:-bottom-4 -right-4 md:-right-2 bg-white p-2 rounded-full cursor-pointer border shadow-md">
                  <CameraAltOutlined />
                </div>
              </div>
              <div className="mt-4 text-center">
                <p className="font-semibold">Aryan Sharma</p>
                <p className="text-sm text-gray-500">WorkLeisure Pvt. Ltd.</p>
                <p className="text-sm text-gray-500">Workleisure@gmail.com</p>
              </div>
            </div>
            <div className="md:col-span-2 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm mb-1 block px-2">Name</label>
                  <input
                    type="text"
                    defaultValue="Aryan Sharma"
                    className="border text-sm border-gray-300 rounded-md px-3 py-2 w-full focus:ring-2 focus:ring-teal-500"
                  />
                </div>
                <div>
                  <label className="text-sm mb-1 block px-2">Designation</label>
                  <input
                    type="text"
                    defaultValue="Designer"
                    className="border text-sm border-gray-300 rounded-md px-3 py-2 w-full focus:ring-2 focus:ring-teal-500"
                  />
                </div>
                <div>
                  <label className="text-sm mb-1 block px-2">Employee ID</label>
                  <input
                    type="text"
                    defaultValue="WKLS774455"
                    className="border text-sm border-gray-300 rounded-md px-3 py-2 w-full focus:ring-2 focus:ring-teal-500"
                  />
                </div>
                <div>
                  <label className="text-sm mb-1 block px-2">DOB</label>
                  <input
                    type="date"
                    defaultValue="1996-06-08"
                    className="border text-sm border-gray-300 rounded-md px-3 py-2 w-full focus:ring-2 focus:ring-teal-500"
                  />
                </div>
                <div>
                  <label className="text-sm mb-1 block px-2">Email</label>
                  <input
                    type="email"
                    defaultValue="Workleisure@gmail.com"
                    className="border text-sm border-gray-300 rounded-md px-3 py-2 w-full focus:ring-2 focus:ring-teal-500"
                  />
                </div>
                <div>
                  <label className="text-sm mb-1 block px-2">
                    Mobile Number
                  </label>
                  <input
                    type="text"
                    defaultValue="9988774455"
                    className="border text-sm border-gray-300 rounded-md px-3 py-2 w-full focus:ring-2 focus:ring-teal-500"
                  />
                </div>
                <div>
                  <label className="text-sm mb-1 block px-2">Address</label>
                  <input
                    type="text"
                    defaultValue="Jaipur"
                    className="border text-sm border-gray-300 rounded-md px-3 py-2 w-full focus:ring-2 focus:ring-teal-500"
                  />
                </div>
                <div>
                  <label className="text-sm mb-1 block px-2">
                    Work Location
                  </label>
                  <input
                    type="text"
                    defaultValue="Jaipur"
                    className="border text-sm border-gray-300 rounded-md px-3 py-2 w-full focus:ring-2 focus:ring-teal-500"
                  />
                </div>
                <div>
                  <label className="text-sm mb-1 block px-2">
                    Monthly Credit Points
                  </label>
                  <input
                    type="text"
                    defaultValue=""
                    className="border text-sm border-gray-300 rounded-md px-3 py-2 w-full focus:ring-2 focus:ring-teal-500"
                  />
                </div>
                <div>
                  <label className="text-sm mb-1 block px-2">Status</label>
                  <select
                    defaultValue="active"
                    className="border text-sm border-gray-300 rounded-md px-3 py-2 w-full bg-white focus:ring-2 focus:ring-teal-500"
                  >
                    <option value="active">Active</option>
                    <option value="deactive">Deactive</option>
                  </select>
                </div>
              </div>
              <div className="flex justify-center gap-4">
                <button className="text-red-600 font-medium border border-gray-300 px-6 py-1.5 rounded-md">
                  Cancel
                </button>
                <button className="bg-teal-600 font-medium text-white px-6 py-1.5 rounded-md hover:bg-teal-700">
                  Submit
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};
export default EmployeeDetails;
