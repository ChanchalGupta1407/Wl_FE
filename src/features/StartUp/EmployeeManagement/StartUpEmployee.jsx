import { useState } from "react";
import StartUpHeader from "../../../components/StartUpHeader";
import { ChevronLeft, ChevronRight, Plus, UploadCloud } from "lucide-react";
import { RiCoinsLine } from "react-icons/ri";
import { useNavigate } from "react-router-dom";
const employeeData = [
  {
    name: "Aryan Sharma",
    id: "WKLS774455",
    email: "Aryan@gmail.com",
    phone: "9988774455",
    location: "Jaipur",
    balance: 1000,
    status: "Active",
  },
  {
    name: "Akshay Jain",
    id: "DE0774455",
    email: "Akshay@gmail.com",
    phone: "9988774455",
    location: "Jaipur",
    balance: 1000,
    status: "Active",
  },
  {
    name: "Aryan Sharma",
    id: "WKLS774455",
    email: "Aryan@gmail.com",
    phone: "9988774455",
    location: "Jaipur",
    balance: 5000,
    status: "Deactivate",
  },
  {
    name: "Aryan Sharma",
    id: "WKLS774455",
    email: "Aryan@gmail.com",
    phone: "9988774455",
    location: "Jaipur",
    balance: 1000,
    status: "Active",
  },
  {
    name: "Akshay Jain",
    id: "DE0774455",
    email: "Akshay@gmail.com",
    phone: "9988774455",
    location: "Jaipur",
    balance: 2000,
    status: "Deactivate",
  },
  {
    name: "Aryan Sharma",
    id: "WKLS774455",
    email: "Aryan@gmail.com",
    phone: "9988774455",
    location: "Jaipur",
    balance: 1000,
    status: "Active",
  },
  {
    name: "Akshay Jain",
    id: "DE0774455",
    email: "Akshay@gmail.com",
    phone: "9988774455",
    location: "Jaipur",
    balance: 500,
    status: "Active",
  },
  {
    name: "Akshay Jain",
    id: "DE0774455",
    email: "Akshay@gmail.com",
    phone: "9988774455",
    location: "Jaipur",
    balance: 1000,
    status: "Active",
  },
  {
    name: "Aryan Sharma",
    id: "WKLS774455",
    email: "Aryan@gmail.com",
    phone: "9988774455",
    location: "Jaipur",
    balance: 0,
    status: "Deactivate",
  },
];
const StartupEmployee = () => {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [showPopup, setShowPopup] = useState(false);
  const [page, setPage] = useState(1);
  const itemsPerPage = 5;
  const filteredData = employeeData.filter((employe) => {
    const matchesSearch =
      employe.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      employe.id.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus =
      !statusFilter ||
      employe.status.toLowerCase() === statusFilter.toLowerCase();
    return matchesSearch && matchesStatus;
  });
  const paginatedData = filteredData.slice(
    (page - 1) * itemsPerPage,
    page * itemsPerPage
  );
  return (
    <>
      <StartUpHeader title="Employee Management" />
      <div className="p-3 md:p-4 max-w-6xl mx-auto mt-0">
        <div className="py-2 px-3 border rounded-lg bg-white">
          <div className="mt-0 flex flex-col lg:flex-row gap-3 justify-between items-center">
            <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
              <div className="relative w-full md:w-80 lg:w-72 xl:w-96">
                <span className="absolute inset-y-0 right-3 flex items-center text-gray-400">
                  <svg
                    className="w-4 h-4"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M21 21l-4.35-4.35M10 18a8 8 0 1 1 0-16 8 8 0 0 1 0 16z"
                    />
                  </svg>
                </span>
                <input
                  type="text"
                  placeholder="Search by Name or ID"
                  className="text-sm border border-gray-300 rounded-lg pl-3 pr-3 py-2 w-full"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <div className="relative w-full md:w-64 xl:w-72">
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="appearance-none border border-gray-300 rounded-lg px-3 py-2 text-sm w-full pr-10"
                >
                  <option value="">Filter by Status</option>
                  <option value="Active">Active</option>
                  <option value="Deactivate">Deactivate</option>
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-2 flex items-center">
                  <svg
                    className="w-4 h-4 text-gray-500 transform -translate-x-2"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M19 9l-7 7-7-7"
                    />
                  </svg>
                </div>
              </div>
            </div>
            <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto justify-end">
              <button
                onClick={() => navigate("/startup/employee/Details")}
                className="text-sm lg:text-base bg-teal-600 hover:bg-teal-700 text-white lg:font-medium rounded-lg px-6 py-2 flex items-center gap-2 w-full sm:w-auto justify-center"
              >
                Add Employee
                <Plus size={22} />
              </button>
              <button className="text-sm lg:text-base border border-teal-600 hover:bg-gray-100 rounded px-6 py-2 text-teal-600 flex items-center gap-2 lg:font-medium w-full sm:w-auto justify-center">
                Upload
                <UploadCloud size={22} />
              </button>
            </div>
          </div>
        </div>
        <div className="mt-8 overflow-x-auto rounded-md border border-gray-300">
          <table className="min-w-full text-sm text-left">
            <thead className="bg-gray-100 text-nowrap">
              <tr>
                <th className="px-4 py-2">Employee Name</th>
                <th className="px-4 py-2">Employee Id</th>
                <th className="px-0 py-2  pr-4 lg:pr-8 text-center xl:pr-14">
                  Email
                </th>
                <th className="px-4 py-2">Mobile Number</th>
                <th className="px-4 py-2">Location</th>
                <th className="px-4 py-2 text-center">Credit Balance</th>
                <th className="px-4 py-2">Status</th>
              </tr>
            </thead>
            <tbody>
              {paginatedData.map((employe, index) => (
                <tr key={index} className="border-t hover:bg-gray-50">
                  <td className="px-4 py-3 whitespace-nowrap">
                    {employe.name}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">{employe.id}</td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    {employe.email}
                  </td>
                  <td className="px-0 py-3 text-center pr-0 lg:pr-2 xl:pr-10 whitespace-nowrap">
                    {employe.phone}
                  </td>
                  <td className="px-0 py-3 text-center lg:pr-2 xl:pr-6 whitespace-nowrap">
                    {employe.location}
                  </td>
                  <td className="px-0 py-3 text-teal-500 font-medium text-center lg:pr-1 xl:pr-2 flex items-center justify-center gap-1 whitespace-nowrap">
                    <RiCoinsLine size={16} className="text-teal-600" />
                    {employe.balance.toString().padStart(3, "0")}
                  </td>
                  <td className="px-4 py-3 pl-3">
                    <button
                      onClick={() => {
                        setSelectedEmployee(employe);
                        setShowPopup(true);
                      }}
                      className={`px-3 py-1 rounded-md text-xs font-medium whitespace-nowrap ${
                        employe.status === "Active"
                          ? "bg-green-100 text-green-700"
                          : "bg-red-100 text-red-700"
                      }`}
                    >
                      {employe.status}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {showPopup && (
          <div className="fixed inset-0 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg shadow-teal-600 shadow-sm p-5 md:p-8 lg:p-8 w-11/12 max-w-sm lg:max-w-md text-center">
              <h2 className="lg:text-lg font-medium mb-4">
                Are you sure want to Change your Mind?
              </h2>
              <div className="flex justify-center gap-4">
                <button
                  onClick={() => {
                    if (selectedEmployee) {
                      selectedEmployee.status =
                        selectedEmployee.status === "Active"
                          ? "Deactivate"
                          : "Active";
                    }
                    setShowPopup(false);
                  }}
                  className="px-6 py-1 text-red-600 rounded-md border border-gray-300"
                >
                  No
                </button>
                <button
                  onClick={() => setShowPopup(false)}
                  className="px-6 py-1 border border-gray-300 rounded-md bg-teal-600 text-white hover:bg-teal-700"
                >
                  Yes
                </button>
              </div>
            </div>
          </div>
        )}
        <div className="flex justify-center mt-4 gap-2">
          <button
            onClick={() => setPage((prev) => Math.max(prev - 1, 1))}
            className="border rounded w-8 h-8 flex items-center justify-center text-gray-600 hover:bg-gray-200"
          >
            <ChevronLeft size={16} />
          </button>
          {[1, 2].map((n, idx) => (
            <button
              key={idx}
              onClick={() => setPage(n)}
              className={`w-8 h-8 rounded text-sm ${
                page === n
                  ? "bg-teal-600 text-white"
                  : "border border-gray-300 text-gray-700 hover:bg-gray-200"
              }`}
            >
              {n}
            </button>
          ))}
          <button
            onClick={() =>
              setPage((prev) =>
                prev < Math.ceil(employeeData.length / itemsPerPage)
                  ? prev + 1
                  : prev
              )
            }
            className="border rounded w-8 h-8 flex items-center justify-center text-gray-600 hover:bg-gray-200"
          >
            <ChevronRight size={16} />
          </button>
        </div>
      </div>
    </>
  );
};
export default StartupEmployee;
