
// import { IconButton, Button, TextField } from "@mui/material";
// import { Visibility as VisibilityIcon } from "@mui/icons-material";
// import { Link, useNavigate } from "react-router-dom";
// import { useDispatch, useSelector } from "react-redux";
// import { approveRestaurant, rejectRestaurant } from "./RestaurantAdminSlice";
// import { useState } from "react";
// import BasicDatePicker from "../../../components/DatePicker";
// import Select from "react-select";
// import AdminPortalHeader from "../AdminPortalHeader";

// function RestaurantAudits() {
//   const [search, setSearchValue] = useState("");
//   const [fromDate, setFromDate] = useState(null);
//   const [toDate, setToDate] = useState(null);
//   const [status, setStatus] = useState("");

//   const handleFromDate = (date) => setFromDate(date);
//   const handleToDate = (date) => setToDate(date);

//   const dispatch = useDispatch();
//   const restaurants = useSelector((state) => state.restaurants.restaurants);

//   const filteredRestaurants = restaurants.filter((restaurant) =>
//     restaurant.name.toLowerCase().includes(search.toLowerCase())
//   );
//   const navigate = useNavigate();

//   const handleRowClick = (id) => {
//     navigate(`/admin/restaurantAudits/${id}`);
//   };

//   const handleApprove = (id) => {
//     dispatch(approveRestaurant(id));
//   };

//   const handleReject = (id) => {
//     dispatch(rejectRestaurant(id));
//   };

//   return (
//     <>
//       <AdminPortalHeader title="Audit Portal" />
//       <div className="p-6 bg-gray-50 flex justify-center items-center">
//         <div className="max-w-7xl mx-auto bg-white shadow-lg rounded-lg p-8 w-full md:w-3/4 lg:w-3/4 xl:w-3/4">
          
//           {/* Top Filters Section */}
//          <div className="flex flex-wrap justify-between items-end mb-6 space-y-4 lg:space-y-0">
//             <div className="flex flex-wrap space-x-4 lg:space-x-20 ">
//               <div className="flex flex-col">
//                 <BasicDatePicker
//                   date={fromDate}
//                   setDate={handleFromDate}
//                   placeholderText={"  From"}
//                 />
//               </div>
//               <div className="flex flex-col">
//                 <BasicDatePicker
//                   date={toDate}
//                   setDate={handleToDate}
//                   placeholderText={"  To"}
//                 />
//               </div>
//               <div className="flex flex-col justify-between">
//                 <div className="w-40 z-20 mt-2">
//                   <Select
//                     options={[]}
//                     styles={{
//                       control: (provided) => ({
//                         ...provided,
//                         width: 190,
//                         height: 1,
//                         marginTop: 25,
//                       }),
//                     }}
//                   />
//                 </div>
//               </div>
//             </div>
//             <TextField
//               label="Search by ID"
//               variant="outlined"
//               size="small"
//               value={search}
//               onChange={(e) => setSearchValue(e.target.value)}
//             />
//           </div> 
          

//           {/* Table Section */}
//           <div className="overflow-x-auto shadow-md sm:rounded-lg">
//             <table className="min-w-full text-left text-sm">
//               <thead className="bg-[#20B08E] text-white uppercase text-xs">
//                 <tr>
//                   <th className="py-3 px-6">Name</th>
//                   <th className="py-3 px-6">Location</th>
//                   <th className="py-3 px-6">Owner Name</th>
//                   <th className="py-3 px-6">Contact</th>
//                   <th className="py-3 px-6">Submission Date</th>
//                   <th className="py-3 px-6">View</th>
//                   <th className="py-3 px-6">Action</th>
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
//                     <td className="py-4 px-6">{restaurant.location}</td>
//                     <td className="py-4 px-6">{restaurant.owner}</td>
//                     <td className="py-4 px-6">{restaurant.contact}</td>
//                     <td className="py-4 px-6">{restaurant.submissionDate}</td>
//                     <td className="py-4 px-6">
//                       <IconButton onClick={() => handleRowClick(restaurant.id)}>
//                         <Link to={`/restaurantAudits/${restaurant.id}`}>
//                           <VisibilityIcon />
//                         </Link>
//                       </IconButton>
//                     </td>
//                     <td className="py-4 px-6 flex justify-around space-x-3 lg:space-x-3 mt-3">
//                       <Button
//                         variant="contained"
//                         color="success"
//                         size="small"
//                         onClick={() => handleApprove(restaurant.id)}
//                         sx={{
//                           width: "90px",
//                           height: "48px",
//                           padding: "10px 0px 0px 0px",
//                           gap: "10px",
//                           borderRadius: "12px",
//                           border: "solid",
//                           borderColor: "black",
//                           opacity: 1,
//                         }}
//                       >
//                         Approve
//                       </Button>
//                       <Button
//                         variant="contained"
//                         color="error"
//                         size="small"
//                         onClick={() => handleReject(restaurant.id)}
//                         sx={{
//                           width: "90px",
//                           height: "48px",
//                           padding: "10px 0px 0px 0px",
//                           gap: "10px",
//                           borderRadius: "12px",
//                           border: "solid",
//                           borderColor: "black",
//                           opacity: 1,
//                         }}
//                       >
//                         Reject
//                       </Button>
//                     </td>
//                   </tr>
//                 ))}
//               </tbody>
//             </table>
//           </div>

//           {/* Pagination */}
//           <div className="flex justify-between items-center mt-6">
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

// export default RestaurantAudits;



import { IconButton, Button, TextField, grid2Classes } from "@mui/material";
import { Visibility as VisibilityIcon } from "@mui/icons-material";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { useState } from "react";
import BasicDatePicker from "../../../components/DatePicker";
import Select from "react-select";
import AdminPortalHeader from "../AdminPortalHeader";

function RestaurantAudits() {
  const [search, setSearchValue] = useState("");
  const [fromDate, setFromDate] = useState(null);
  const [toDate, setToDate] = useState(null);
  const [status, setStatus] = useState("");

  const handleFromDate = (date) => setFromDate(date);
  const handleToDate = (date) => setToDate(date);

  const dispatch = useDispatch();
  const restaurants = useSelector((state) => state.restaurants.restaurants);

  const filteredRestaurants = restaurants.filter((restaurant) =>
    restaurant.name.toLowerCase().includes(search.toLowerCase())
  );
  const navigate = useNavigate();

  const handleRowClick = (id) => {
    navigate(`/admin/restaurantAudits/${id}`);
  };

  // const handleApprove = (id) => {
  //   dispatch(approveRestaurant(id));
  // };

  // const handleReject = (id) => {
  //   dispatch(rejectRestaurant(id));
  // };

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
            <div>
              <Select
                options={[]}
                // styles={{
                //   control: (provided) => ({
                //     ...provided,
                //     width: "70%",
                //     marginTop: "1rem",
                //   }),
                // }}
                className="w-3/4"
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
                  <th className="py-3 px-6">Submission Date</th>
                  <th className="py-3 px-6">View</th>
                </tr>
              </thead>
              <tbody className="bg-white">
                {filteredRestaurants.map((restaurant, id) => (
                  <tr
                    key={id}
                    className={`hover:bg-gray-100 transition duration-300 ${
                      id % 2 === 0 ? "bg-gray-100" : "bg-white"
                    }`}
                  >
                    <td className="py-4 px-6">{restaurant.name}</td>
                    <td className="py-4 px-6">{restaurant.contact}</td>
                    <td className="py-4 px-6">{restaurant.phone}</td>
                    <td className="py-4 px-6">{restaurant.contact}</td>
                    <td className="py-4 px-6">{restaurant.submissionDate}</td>
                    <td className="py-4 px-6">
                      <IconButton onClick={() => handleRowClick(restaurant.id)}>
                        <Link to={`/restaurantAudits/${restaurant.id}`}>
                          <VisibilityIcon />
                        </Link>
                      </IconButton>
                    </td>
                    {/* <td className="py-4 px-6 flex justify-around space-x-3 lg:space-x-3 mt-3">
                      <Button
                        variant="contained"
                        color="success"
                        size="small"
                        onClick={() => handleApprove(restaurant.id)}
                        sx={{
                          width: "90px",
                          height: "48px",
                          padding: "10px 0px 0px 0px",
                          gap: "10px",
                          borderRadius: "12px",
                          border: "solid",
                          borderColor: "black",
                          opacity: 1,
                        }}
                      >
                        Approve
                      </Button>
                      <Button
                        variant="contained"
                        color="error"
                        size="small"
                        onClick={() => handleReject(restaurant.id)}
                        sx={{
                          width: "90px",
                          height: "48px",
                          padding: "10px 0px 0px 0px",
                          gap: "10px",
                          borderRadius: "12px",
                          border: "solid",
                          borderColor: "black",
                          opacity: 1,
                        }}
                      >
                        Reject
                      </Button>
                    </td> */}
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
