import React, { useState } from "react";
import AdminPortalHeader from "../../../components/AdminPortalHeader";
import { useGetUserManagementQuery } from "../../../services/AdminPortal/UserManagement/apiUserManagement";
import DataTable from "../../../components/DataTable";

function AdminUserManagement() {
  const [fromDate, setFromDate] = useState(null);
  const [toDate, setToDate] = useState(null);
  const [status, setStatus] = useState(null);
  const [search, setSearchValue] = useState("");
  const {data: userManagement, isLoading } = useGetUserManagementQuery();
  const userManagementData = userManagement && userManagement.data ? userManagement.data : [];
  console.log(userManagementData);

  // const columns = [
  //   {label: "Name", field:"name"},
  //   {label: "Location", field:"location"},
  //   {label:"User Name", field:"owner_name"},
  //   {
  //     label: "Role",
  //     field: "role",
  //     render: (value) => {
  //       const formattedRole = value
  //         .replace(/_/g, " ")
  //         .toLowerCase()
  //         .replace(/(^\w|\s\w)/g, (m) => m.toUpperCase());

  //       const badgeStyles =
  //         value === "restaurant_manager"
  //           ? "bg-orange-100 text-orange-600"
  //           : value === "referral_partner"
  //           ? "bg-green-100 text-green-600"
  //           : "bg-gray-100 text-gray-600";
  //       return (
  //         <span
  //           className={`px-3 py-1 rounded-full text-sm font-semibold ${badgeStyles}`}
  //         >
  //           {formattedRole}
  //         </span>
  //       );
  //     },
  //   },    
  //   {label:"Contact", field:"contact_no"},
  //   {label:"Submission Date", field:"submission_date",
  //     render: (value) => new Intl.DateTimeFormat("en-US", { day: "2-digit", month: "long", year: "numeric" }).format(new Date(value)),
  //   },
  // ]
  const columns = [
    {
      label: "Name",
      field: "name",
      render: (value) => (
        <span
          className={`${
            value ? "text-gray-800" : "text-gray-500 italic"
          }`}
        >
          {value || "Not Provided"}
        </span>
      ),
    },
    {
      label: "Location",
      field: "location",
      render: (value) => (
        <span
          className={`${
            value ? "text-gray-800" : "text-gray-500 italic"
          }`}
        >
          {value || "Not Provided"}
        </span>
      ),
    },
    {
      label: "User Name",
      field: "owner_name",
    },
    {
      label: "Role",
      field: "role",
      render: (value) => {
        const formattedRole = value
          .replace(/_/g, " ")
          .toLowerCase()
          .replace(/(^\w|\s\w)/g, (m) => m.toUpperCase());
  
        const badgeStyles =
          value === "restaurant_manager"
            ? "bg-orange-100 text-orange-600"
            : value === "referral_partner"
            ? "bg-green-100 text-green-600"
            : "bg-gray-100 text-gray-600";
        return (
          <span
            className={`px-3 py-1 rounded-full text-sm font-semibold ${badgeStyles}`}
          >
            {formattedRole}
          </span>
        );
      },
    },
    {
      label: "Contact",
      field: "contact_no",
    },
    {
      label: "Submission Date",
      field: "submission_date",
      render: (value) =>
        new Intl.DateTimeFormat("en-US", {
          day: "2-digit",
          month: "long",
          year: "numeric",
        }).format(new Date(value)),
    },
  ];
  
  
  const statusOptions = [
    { value: "Blocked", label: "Blocked" },
    { value: "Unblock", label: "Unblock" },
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
    <>
    <AdminPortalHeader title="User Management" />
    <div className="flex justify-center">
      <DataTable
        columns={columns}
        data={userManagementData}
        keyField="id"
        filters={filters}
        onApplyFilters={handleApply}
      />
    </div>
    </>
  );
}

export default AdminUserManagement;
