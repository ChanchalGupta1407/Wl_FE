import React, { useState } from "react";
import DataTable from "../../components/DataTable";
import { Visibility as VisibilityIcon } from "@mui/icons-material";
import { useNavigate } from "react-router-dom";
import ReferralDetails from "../../components/ReferralDetails";
import { useGetReferralTableDataQuery } from "../../services/ReferralPartner/Referral Table/apiReferralTable";
import ReferralHeader from "../../components/ref partner/ReferralHeader";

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
