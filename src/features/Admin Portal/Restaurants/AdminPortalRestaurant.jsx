import React, { useState } from "react";
import AdminPortalHeader from "../../../components/AdminPortalHeader";
import { useGetRestaurantQuery } from "../../../services/AdminPortal/Restaurant/apiAdminRestaurant";
import DataTable from "../../../components/DataTable";
import Loading from "../../../components/Loading";

function AdminPortalRestaurant() {
  const [fromDate, setFromDate] = useState(null);
  const [toDate, setToDate] = useState(null);
  const [status, setStatus] = useState(null);
  const [search, setSearchValue] = useState("");
  const { data: restaurantData, isLoading } = useGetRestaurantQuery();
  const restaurantStatusData = restaurantData && restaurantData.data ? restaurantData.data : [];
  if(isLoading) return <Loading/>
  const columns = [
    { label: "Name", field: "name" },
    { label: "Email", field: "email" },
    { label: "Contact NO.", field: "contact_no" },
    { label: "Location", field: "address" },
    { label: "Submitted At", field: "Submitted_at",
      render: (value) => new Intl.DateTimeFormat("en-US", { day: "2-digit", month: "long", year: "numeric" }).format(new Date(value)),
     },
    {
      label: "Status",
      field: "status",
      render: (status) => (
        <span className={`font-bold ${status === "Accepted" ?  "text-green-600" : "text-red-600"}`}>
          {status}
        </span>
      ),
    },
  ];
  const statusOptions = [
    { value: "Accepted", label: "Accepted" },
    { value: "Rejected", label: "Rejected" },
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
      type: "select",
      value: status,
      onChange: setStatus,
      placeholder: "Filter by Status",
      options: statusOptions,
    },
    {
      type: "text",
      value: search,
      onChange: setSearchValue,
      placeholder: "Search by Name",
    },
  ];

  const handleApply = () => {
    // Add logic to fetch or filter data based on applied filters.
  };

  return (
    <div className="w-full h-full min-h-screen">
    <AdminPortalHeader title="Restaurant Management" />
    <div className="grid gap-6 p-6 w-full h-full">
      <DataTable
        columns={columns}
        data={restaurantStatusData}
        keyField="id"
        filters={filters}
        onApplyFilters={handleApply}
      />
    </div>
    </div>
  );
}

export default AdminPortalRestaurant;
