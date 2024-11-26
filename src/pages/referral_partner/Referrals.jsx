import React, { useState } from "react";
import DataTable from "../../components/DataTable";
import { Visibility as VisibilityIcon } from "@mui/icons-material";
import { useNavigate } from "react-router-dom";
import ReferralDetails from "../../components/ReferralDetails";
import { useGetReferralTableDataQuery } from "../../services/ReferralPartner/Referral Table/apiReferralTable";

const referraldata = [
  {
    id: 1,
    serialNo: "1",
    restaurantName: "The Gourmet Bistro",
    referredOn: "2024-11-01",
    status: "Pending",
    amenities: "Bar",
    spaceManagement: "Yes",
    contactNumber: "1234567890",
    email: "info@gourmetbistro.com",
  },
  {
    id: 2,
    serialNo: "2",
    restaurantName: "Urban Eatery",
    referredOn: "2024-11-10",
    status: "Accepted",
    amenities: "Rooftop",
    spaceManagement: "No",
    contactNumber: "9876543210",
    email: "contact@urbaneatery.com",
  },
  {
    id: 3,
    serialNo: "3",
    restaurantName: "Cafe Delight",
    referredOn: "2024-11-15",
    status: "Rejected",
    amenities: "Rooftop",
    spaceManagement: "Yes",
    contactNumber: "5556781234",
    email: "hello@cafedelight.com",
  },
  {
    id: 4,
    serialNo: "4",
    restaurantName: "Dine Divine",
    referredOn: "2024-11-18",
    status: "Pending",
    amenities: "Rooftop",
    spaceManagement: "Yes",
    contactNumber: "4442226789",
    email: "support@dinedivine.com",
  },
  {
    id: 5,
    serialNo: "5",
    restaurantName: "Urban Eatery",
    referredOn: "2024-11-10",
    status: "Accepted",
    amenities: "Dining",
    spaceManagement: "No",
    contactNumber: "9876543210",
    email: "contact@urbaneatery.com",
  },
];

const Referrals = () => {
  const [selectedRestaurant, setSelectedRestaurant] = useState(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [referrals, setReferrals] = useState(referraldata);
  const navigate = useNavigate();
//   const [fromDate, setFromDate] = useState(null);
//   const [toDate, setToDate] = useState(null);
//   const [search, setSearchValue] = useState("");
const{data}=useGetReferralTableDataQuery();
console.log(data);
console.log("testing");
  const handleOpenSidebar = (row) => {
    setSelectedRestaurant(row);
    setIsSidebarOpen(true);
  };

  const handleCloseSidebar = () => {
    setSelectedRestaurant(null);
    setIsSidebarOpen(false);
  };

  const handleEdit = (updatedRestaurant) => {
    setReferrals((prevReferrals) =>
      prevReferrals.map((restaurant) =>
        restaurant.id === updatedRestaurant.id ? updatedRestaurant : restaurant
      )
    );
  };
  
  const handleclick = () => {
    navigate("/referral_partner/addEntity");
  };


  const columns = [
    { label: "Serial No.", field: "serialNo" },
    { label: "Restaurant Name", field: "restaurantName" },
    { label: "Referred On", field: "referredOn" },
    {
      label: "Status",
      field: "status",
      render: (status) => (
        <span
          className={`font-bold ${
            status === "Accepted"
              ? "text-green-600"
              : status === "Pending"
              ? "text-yellow-600"
              : "text-red-600"
          }`}
        >
          {status}
        </span>
      ),
    },
  ];


  const actions = [
    {
      icon: <VisibilityIcon />,
      onClick: handleOpenSidebar,
    },
  ];

  return (
    <div>
    <div className="flex justify-center min-h-screen bg-gradient-to-r from-gray-100 to-gray-200 h-full">
      <div className="bg-white shadow-lg rounded-lg overflow-hidden w-full h-full transform transition-transform duration-300 overflow-y-auto px-2">
        <div className="p-2">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl md:text-3xl lg:text-4xl font-extrabold text-gray-800 mx-auto">
              My Referrals
            </h2>
          </div>
          <div className="relative top-14 mr-4 md:mr-8 lg:mr-16 xl:mr-28 flex justify-center md:justify-end">
              <button
                onClick={handleclick}
                className="background text-white p-2 mb-5 rounded-lg text-sm md:text-base lg:text-lg shadow transition-transform transform hover:scale-105"
              >
                + Add Entity
              </button>
            </div>
          </div>
        </div>
        <div className="flex justify-center">
          <DataTable
            columns={columns}
            data={referrals}
            keyField="id"
            actions={actions}
            filters={[]}
          />
        </div>
        {isSidebarOpen && (
          <ReferralDetails
            restaurant={selectedRestaurant}
            onClose={handleCloseSidebar}
            onEdit={handleEdit}
          />
        )}
      </div>
    </div>
  );
};

export default Referrals;
