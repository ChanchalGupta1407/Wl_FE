// import { IconButton, Button, TextField } from "@mui/material";
// import { Visibility as VisibilityIcon } from "@mui/icons-material";
// import { Link, useNavigate } from "react-router-dom";
// import { useDispatch, useSelector } from "react-redux";
// import { useState } from "react";
// import BasicDatePicker from "../../../components/DatePicker";
// import Select from "react-select";
// import AdminPortalHeader from "../AdminPortalHeader";

// function AdminPortalRestaurant() {
//   const [search, setSearchValue] = useState("");
//   const [fromDate, setFromDate] = useState(null);
//   const [toDate, setToDate] = useState(null);
//   const [status, setStatus] = useState("");

//   const handleFromDate = (date) => setFromDate(date);
//   const handleToDate = (date) => setToDate(date);

//   const dispatch = useDispatch();
//   const restaurants = useSelector((state) => state.restaurants.restaurants);

//   // Filter restaurants based on search and status
//   const filteredRestaurants = restaurants.filter((restaurant) =>
//     restaurant.name.toLowerCase().includes(search.toLowerCase()) &&
//     (restaurant.status === 'Accepted' || restaurant.status === 'Rejected') // Only show accepted/rejected
//   );
  
//   const navigate = useNavigate();

//   const handleRowClick = (id) => {
//     navigate(`/admin/AdminPortalRestaurant/${id}`);
//   };

//   return (
//     <>
//       <AdminPortalHeader title="Accepted/Rejected Restaurants" />
//       <div className=" flex justify-center">
//         <div className="bg-slate-50 rounded-lg shadow-lg grid grid-cols-1  p-4  mt-10 ml-20 w-full md:w-3/4 lg:w-3/4 xl:w-3/4 sm:w-9/12">
          
//           {/* Top Filters Section */}
//           <div className="grid grid-cols-1 md:grid-cols-2 md:gap-4 lg:grid-cols-4 gap-12 lg:gap-0 mb-2">
//             <div>
//               <BasicDatePicker
//                 date={fromDate}
//                 setDate={handleFromDate}
//                 placeholderText="From"
//               />
//             </div>
//             <div>
//               <BasicDatePicker
//                 date={toDate}
//                 setDate={handleToDate}
//                 placeholderText="To"
//               />
//             </div>
//             <div>
//               <Select
//                 options={[]}
//                 className="w-3/4"
//               />
//             </div>
//             <div>
//               <TextField
//                 label="Search by Name"
//                 variant="outlined"
//                 size="small"
//                 value={search}
//                 onChange={(e) => setSearchValue(e.target.value)}
//                 className="w-3/4"
//               />
//             </div>
  
//           </div>

//           {/* Table Section */}
//           <div className="overflow-x-auto shadow-md sm:rounded-lg">
//             <table className="min-w-full text-left text-sm">
//               <thead className="bg-[#20B08E] text-white uppercase text-xs">
//                 <tr>
//                   <th className="py-3 px-6">Name</th>
//                   <th className="py-3 px-6">Email</th>
//                   <th className="py-3 px-6">Contact NO.</th>
//                   <th className="py-3 px-6">Location</th>
//                   <th className="py-3 px-6">Modified Date</th>
//                   <th className="py-3 px-6">Status</th>
//                   <th className="py-3 px-6">View</th>
//                 </tr>
//               </thead>
//               <tbody className="bg-white">
//                 {filteredRestaurants.map((restaurant, id) => (
//                   <tr
//                     key={id}
//                     className={`hover:bg-gray-100 transition duration-300 ${
//                       id % 2 === 0 ? "bg-gray-100" : "bg-white"
//                     }`}
//                   >
//                     <td className="py-4 px-6">{restaurant.name}</td>
//                     <td className="py-4 px-6">{restaurant.email}</td>
//                     <td className="py-4 px-6">{restaurant.phone}</td>
//                     <td className="py-4 px-6">{restaurant.location}</td>
//                     <td className="py-4 px-6">{restaurant.submissionDate}</td>
//                     <td className="py-4 px-6">
//                       {restaurant.status} {/* Status column */}
//                     </td>
//                     <td className="py-4 px-6">
//                       <IconButton onClick={() => handleRowClick(restaurant.id)}>
//                         <Link to={`/restaurantAudits/${restaurant.id}`}>
//                           <VisibilityIcon />
//                         </Link>
//                       </IconButton>
//                     </td>
//                   </tr>
//                 ))}
//               </tbody>
//             </table>
//           </div>

//           {/* Pagination */}
//           <div className="flex justify-between items-center mt-4">
//             <Button variant="outlined">Prev</Button>
//             <div className="space-x-2">
//               <Button variant="text">1</Button>
//               <Button variant="text">2</Button>
//               <Button variant="text">3</Button>
//             </div>
//             <Button variant="outlined">Next</Button>
//           </div>
//         </div>
//       </div>
//     </>
//   );
// }

// export default AdminPortalRestaurant;


import { Button, TextField } from "@mui/material";
import { useState } from "react";
import Select from "react-select";
import BasicDatePicker from "../../../components/DatePicker";
import AdminPortalHeader from "../AdminPortalHeader";

function AdminPortalRestaurant() {
  const [search, setSearchValue] = useState("");
  const [fromDate, setFromDate] = useState(null);
  const [toDate, setToDate] = useState(null);
  const [status, setStatus] = useState("");

  const handleFromDate = (date) => setFromDate(date);
  const handleToDate = (date) => setToDate(date);

  // Dummy data for restaurants
  const restaurants = [
    { id: 1, name: "Restaurant A", email: "a@example.com", phone: "123456789", location: "Location A", submissionDate: "2023-10-01", status: "Accepted" },
    { id: 2, name: "Restaurant B", email: "b@example.com", phone: "987654321", location: "Location B", submissionDate: "2023-10-03", status: "Rejected" },
    { id: 3, name: "Restaurant C", email: "c@example.com", phone: "123123123", location: "Location C", submissionDate: "2023-10-05", status: "Accepted" },
    { id: 4, name: "Restaurant D", email: "d@example.com", phone: "321321321", location: "Location D", submissionDate: "2023-10-10", status: "Rejected" }
  ];

  const statusOptions = [
    { value: "Accepted", label: "Accepted" },
    { value: "Rejected", label: "Rejected" }
  ];

  return (
    <>
      <AdminPortalHeader title=" Restaurants" />
      <div className="flex justify-center">
        <div className="bg-slate-50 rounded-lg shadow-lg grid grid-cols-1 p-4 mt-10 ml-20 w-full md:w-3/4 lg:w-3/4 xl:w-3/4 sm:w-9/12">
          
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
            <div>
              <Select
                options={statusOptions}
                className="w-3/4"
                placeholder="Filter by Status"
                onChange={(selectedOption) => setStatus(selectedOption?.value)}
              />
            </div>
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
              <thead className="bg-[#20B08E] text-white uppercase text-xs">
                <tr>
                  <th className="py-3 px-6">Name</th>
                  <th className="py-3 px-6">Email</th>
                  <th className="py-3 px-6">Contact NO.</th>
                  <th className="py-3 px-6">Location</th>
                  <th className="py-3 px-6">Modified Date</th>
                  <th className="py-3 px-6">Status</th>
                </tr>
              </thead>
              <tbody className="bg-white">
                {restaurants.map((restaurant, id) => (
                  <tr
                    key={id}
                    className={`hover:bg-gray-100 transition duration-300 ${
                      id % 2 === 0 ? "bg-gray-100" : "bg-white"
                    }`}
                  >
                    <td className="py-4 px-6">{restaurant.name}</td>
                    <td className="py-4 px-6">{restaurant.email}</td>
                    <td className="py-4 px-6">{restaurant.phone}</td>
                    <td className="py-4 px-6">{restaurant.location}</td>
                    <td className="py-4 px-6">{restaurant.submissionDate}</td>
                    <td className={`py-4 px-6 font-bold ${restaurant.status === 'Accepted' ? 'text-green-600' : 'text-red-600'}`}>
                      {restaurant.status}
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

export default AdminPortalRestaurant;
