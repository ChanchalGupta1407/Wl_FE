
import React, { useState } from 'react';
import { IconButton, Button, TextField, Switch } from "@mui/material";
import { Visibility as VisibilityIcon } from "@mui/icons-material";
import BasicDatePicker from "../../../components/DatePicker";
import Select from "react-select";
import AdminPortalHeader from '../AdminPortalHeader';

const mockRestaurants = [
  {
    id: 1,
    name: "Tasty Bites",
    location: "New York",
    owner: "John Doe",
    contact: "123-456-7890",
    submissionDate: "2024-09-20",
    blocked: false,  
  },
  {
    id: 2,
    name: "Urban Eatery",
    location: "Chicago",
    owner: "Jane Smith",
    contact: "987-654-3210",
    submissionDate: "2024-09-21",
    blocked: true,   
  },
];




import { styled } from "@mui/material/styles";

// Customizing the switch for inner color change
const BlockSwitch = styled(Switch)(({ theme }) => ({
  "& .MuiSwitch-switchBase": {
    "&.Mui-checked": {
      color: "green", 
      "& + .MuiSwitch-track": {
        backgroundColor: "green",
      },
    },
    "&.Mui-disabled": {
      color: theme.palette.grey[400], 
    },
  },
  "& .MuiSwitch-track": {
    backgroundColor: "#ff0707", 
  },
}));


function AdminUserManagement() {
  const [restaurants, setRestaurants] = useState(mockRestaurants);
  const [search, setSearchValue] = useState("");
  const [fromDate, setFromDate] = useState(null);
  const [toDate, setToDate] = useState(null);

  const handleBlockToggle = (id) => {
    setRestaurants((prevRestaurants) =>
      prevRestaurants.map((restaurant) =>
        restaurant.id === id
          ? { ...restaurant, blocked: !restaurant.blocked }
          : restaurant
      )
    );
  };

  const filteredRestaurants = restaurants.filter((restaurant) =>
    restaurant.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <>
      <AdminPortalHeader title="User Management" />
      <div className="flex justify-center">
        <div className="bg-slate-50 rounded-lg shadow-lg grid grid-cols-1  p-4  mt-10 ml-20 w-full md:w-3/4 lg:w-3/4 xl:w-3/4 sm:w-9/12">
        {/* <div className="max-w-7xl mx-auto bg-white shadow-lg rounded-lg p-8 w-full ml-8"> */}
          {/* Top Filters Section */}
           <div className="grid grid-cols-1 mb-4  md:grid-cols-4 md:gap-4 lg:grid-cols-4 lg:gap-8 ">
            
              <div>
                <BasicDatePicker
                  date={fromDate}
                  setDate={setFromDate}
                  placeholderText={"  From"}
                />
              </div>
              <div >
                <BasicDatePicker
                  date={toDate}
                  setDate={setToDate}
                  placeholderText={"  To"}
                />
              
            </div>
            
              <div>
                <Select
                  options={[]}
                  styles={{
                    control: (provided) => ({
                      ...provided,
                      width: "90%",
                    }),
                  }}
                />
              </div>
              <div>
            <TextField
              label="Search by Name"
              variant="outlined"
              size="small"
              style={{
                width:"90%"
              }}
              value={search}
              onChange={(e) => setSearchValue(e.target.value)}
            />
            </div>
          </div> 

          

          {/* Table Section */}
          <div className="overflow-x-auto shadow-md sm:rounded-lg">
            <table className="min-w-full text-left text-sm">
              <thead className="bg-[#20B08E] text-white uppercase text-xs">
                <tr>
                  <th className="py-3 px-6">Name</th>
                  <th className="py-3 px-6">Location</th>
                  <th className="py-3 px-6">Owner Name</th>
                  <th className="py-3 px-6">Contact</th>
                  <th className="py-3 px-6">Submission Date</th>
                  <th className="py-3 px-6">View</th>
                  <th className="py-3 px-6">Block/Unblock</th>
                </tr>
              </thead>
              <tbody className="bg-white">
                {filteredRestaurants.map((restaurant) => (
                  <tr
                    key={restaurant.id}
                    className="hover:bg-gray-100 transition duration-300"
                  >
                    <td className="py-4 px-6">{restaurant.name}</td>
                    <td className="py-4 px-6">{restaurant.location}</td>
                    <td className="py-4 px-6">{restaurant.owner}</td>
                    <td className="py-4 px-6">{restaurant.contact}</td>
                    <td className="py-4 px-6">{restaurant.submissionDate}</td>
                    <td className="py-4 px-6">
                      <IconButton>
                        <VisibilityIcon />
                      </IconButton>
                    </td>
                    <td className="py-4 px-6">
                      <BlockSwitch
                        checked={!restaurant.blocked}
                        onChange={() => handleBlockToggle(restaurant.id)}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="flex justify-between items-center mt-6">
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
      {/* </div> */}
    </>
  );
}

export default AdminUserManagement;