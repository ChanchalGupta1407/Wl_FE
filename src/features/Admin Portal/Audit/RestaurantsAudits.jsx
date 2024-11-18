import { IconButton, Button, TextField, grid2Classes } from "@mui/material";
import { Visibility as VisibilityIcon } from "@mui/icons-material";
import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import BasicDatePicker from "../../../components/DatePicker";
import AdminPortalHeader from "../../../components/AdminPortalHeader";
import { useRestaurantGetAuditsQuery } from "../../../services/AdminPortal/Audit/apiRestaurantAudit";

const mockAudit = [
  {
    id: 123456789,
    name: "Cafe Aroma",
    location: "Mumbai, Andheri",
    owner: "John Doe",
    contact: "john@example.com",
    phone: "1234567890",
    submissionDate: "2024-09-20",
    status: "Pending",
    active: true,
  },
  {
    id: 123456788,
    name: "Bistro Delight",
    location: "Pune, Shivaji Nagar",
    owner: "Jane Smith",
    contact: "jane@example.com",
    phone: "9876543210",
    submissionDate: "2024-09-19",
    status: "Pending",
    active: true,
  },
];

function RestaurantAudits() {
  const { data: restaurantData } = useRestaurantGetAuditsQuery();
  const restaurantAuditData = restaurantData && restaurantData.data ? restaurantData.data : [];
  const [search, setSearchValue] = useState("");
  const [fromDate, setFromDate] = useState(null);
  const [toDate, setToDate] = useState(null);
  const [status, setStatus] = useState("");
  const handleFromDate = (date) => setFromDate(date);
  const handleToDate = (date) => setToDate(date);

  const navigate = useNavigate();

  const handleRowClick = (id) => {
    navigate(`/admin/restaurantAudits/${id}`);
  };

  return (
    <>
      <AdminPortalHeader title="Audit Portal" />
      <div className=" flex justify-center">
        <div className="bg-slate-50 rounded-lg shadow-lg grid grid-cols-1  p-4  mt-10 ml-20 w-full md:w-3/4 lg:w-3/4 xl:w-3/4 sm:w-9/12">
          {/* Top Filters Section */}
          <div className="grid grid-cols-1 md:grid-cols-2 md:gap-4 lg:grid-cols-4 gap-12 lg:gap-0 mb-2">
            <div>
              <BasicDatePicker
                date={fromDate}
                setDate={handleFromDate}
                placeholderText="From"
              />
            </div>
            <div>
              <BasicDatePicker
                date={toDate}
                setDate={handleToDate}
                placeholderText="To"
              />
            </div>
              <button className="button w-24 h-10  text-white font-bold mt-0.5 ml-3 py-2 px-4 rounded shadow-md transition-all duration-300 ease-in-out">Apply</button>
            <div>
              <TextField
                label="Search by Name"
                variant="outlined"
                size="small"
                value={search}
                onChange={(e) => setSearchValue(e.target.value)}
                className="w-3/4"
              />
            </div>
          </div>

          {/* Table Section */}
          <div className="overflow-x-auto shadow-md sm:rounded-lg">
            <table className="min-w-full text-left text-sm">
              <thead className="background text-white uppercase text-xs">
                <tr>
                  <th className="py-3 px-6">Name</th>
                  <th className="py-3 px-6">Email</th>
                  <th className="py-3 px-6">Contact NO.</th>
                  <th className="py-3 px-6">Location</th>
                  <th className="py-3 px-6">Submission Date</th>
                  <th className="py-3 px-6">View</th>
                </tr>
              </thead>
              <tbody className="bg-white">
                {restaurantAuditData.map((restaurant, id) => (
                  <tr
                    key={id}
                    className={`hover:bg-gray-100 transition duration-300 ${
                      id % 2 === 0 ? "bg-gray-100" : "bg-white"
                    }`}
                  >
                    <td className="py-4 px-6">{restaurant.name}</td>
                    <td className="py-4 px-6">{restaurant.email}</td>
                    <td className="py-4 px-6">{restaurant.contact_no}</td>
                    <td className="py-4 px-6">{restaurant.address}</td>
                    <td className="py-4 px-6">{restaurant.createdAt}</td>
                    <td className="py-4 px-6">
                      <IconButton onClick={() => handleRowClick(restaurant.id)}>
                        <Link to={`/restaurantAudits/${restaurant.id}`}>
                          <VisibilityIcon />
                        </Link>
                      </IconButton>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="flex justify-between items-center mt-4">
            <Button variant="outlined">Prev</Button>
            <div className="space-x-2">
              <Button variant="text">1</Button>
              <Button variant="text">2</Button>
              <Button variant="text">3</Button>
            </div>
            <Button variant="outlined">Next</Button>
          </div>
        </div>
      </div>
    </>
  );
}

export default RestaurantAudits;
