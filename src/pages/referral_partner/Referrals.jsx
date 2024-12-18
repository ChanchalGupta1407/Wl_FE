import React, { useState } from "react";
import DataTable from "../../components/DataTable";
import { Visibility as VisibilityIcon } from "@mui/icons-material";
import { useNavigate } from "react-router-dom";
import ReferralDetails from "../../components/ReferralDetails";
import { useGetReferralTableDataQuery } from "../../services/ReferralPartner/Referral Table/apiReferralTable";
import ReferralHeader from "../../components/ref partner/ReferralHeader";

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
  const [fromDate, setFromDate] = useState(null);
  const [toDate, setToDate] = useState(null);
  const [status, setStatus] = useState(null);
  const [search, setSearchValue] = useState("");
  const { data: referralData } = useGetReferralTableDataQuery();
  const referralRestaurantData = referralData && referralData.data ? referralData.data : [];
  console.log(referralRestaurantData);
  const showButton = true;

  const columns = [
    { label: "Serial No", field: "serialNo" },
    { label: "Entity Name", field: "name" },
    { label: "Referred On", field: "referredOn",
      render: (value) => new Intl.DateTimeFormat("en-US", { day: "2-digit", month: "long", year: "numeric" }).format(new Date(value)),
     },
    {
      label: "Status",
      field: "audit_status",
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

  const statusOptions = [
    { value: "accepted", label: "Accepted" },
    { value: "pending", label: "Pending" },
    { value: "rejected", label: "Rejected" },
  ];
  const filters = [
    {
      type: "date",
      value: fromDate,
      onChange: setFromDate,
      placeholder: "From",
    },
    {
      type: "date",
      value: toDate,
      onChange: setToDate,
      placeholder: "To",
    },
    {
      type: "text",
      value: search,
      onChange: setSearchValue,
      placeholder: "Search Name",
    },
    {
      type: "select",
      value: status,
      onChange: setStatus,
      placeholder: "Filter By Status",
      options: statusOptions,
    },
  ];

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

  const actions = [
    {
      icon: <VisibilityIcon />,
      onClick: handleOpenSidebar,
    },
  ];
  const handleApply = () => {
    // Add logic to fetch or filter data based on applied filters.
  };

  return (
    <>
      <ReferralHeader title="My Referrals" onHandleClick={handleclick} showButton={showButton}/>
      <div className="grid px-6 py-0  w-full h-full gap-0">
        <DataTable
          columns={columns}
          data={referralRestaurantData}
          keyField="restaurant_id"
          actions={actions}
          filters={filters}
          onApplyFilters={handleApply}
        />
      </div>
      {isSidebarOpen && (
        <ReferralDetails
          restaurant={selectedRestaurant}
          onClose={handleCloseSidebar}
          onEdit={handleEdit}
        />
      )}
    </>
  );
};

export default Referrals;
