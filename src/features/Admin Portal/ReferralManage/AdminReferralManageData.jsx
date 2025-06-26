import React, { useState } from "react";
import AdminPortalHeader from "../../../components/AdminPortalHeader";
import DataTable from "../../../components/DataTable";

function AdminReferralManageData() {
  const [fromDate, setFromDate] = useState(null);
  const [toDate, setToDate] = useState(null);
  const [status, setStatus] = useState(null);
  const [search, setSearchValue] = useState("");

  // Dummy data for testing
  const userManagementData = [
    {
      id: 1,
      name: "John Doe",
      location: "Jaipur",
      emailname: "Amit@123gmail",
      referredbyname: "referral_partner",
      status: "active",
    },
    {
      id: 2,
      name: "Priya Mehta",
      location: "Pune",
      emailname: "Ravi@123gmail",
      referredbyname: "entity_manager",
      status: "reject",
    },
    {
      id: 3,
      name: "Rohan Kumar",
      location: "Delhi",
      emailname: "rohan@abc.com",
      referredbyname: "referral_partner",
      status: "pending",
    },
  ];

  // Table columns
  const columns = [
    {
      label: "Entity Name",
      field: "name",
      render: (value) => (
        <span className={value ? "text-gray-800" : "text-gray-500 italic"}>
          {value || "Not Provided"}
        </span>
      ),
    },
    {
      label: "Location",
      field: "location",
      render: (value) => (
        <span className={value ? "text-gray-800" : "text-gray-500 italic"}>
          {value || "Not Provided"}
        </span>
      ),
    },
    {
      label: "Email",
      field: "emailname",
    },
    {
      label: "Referred By",
      field: "referredbyname",
    },
    {
      label: "Status",
      field: "status",
      render: (value) => {
        const statusColor =
          value === "active"
            ? "text-[#047857]"
            : value === "pending"
            ? "text-[#FF6700]"
            : value === "reject"
            ? "text-[#FF0505]"
            : "text-gray-700";

        return (
          <span className={`rounded-full text-sm font-medium ${statusColor}`}>
            {value.charAt(0).toUpperCase() + value.slice(1)}
          </span>
        );
      },
    },
    {
      label: "Actions",
      field: "action",
      render: (value, row) => (
        <a
          href={`/admin/referralManagementDetail`}
          className="text-teal-600 hover:text-teal-800"
          onClick={(e) => e.stopPropagation()}
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={1.5}
            stroke="currentColor"
            className="w-5 h-5"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M2.25 12s3.75-6.75 9.75-6.75S21.75 12 21.75 12s-3.75 6.75-9.75 6.75S2.25 12 2.25 12z"
            />
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
            />
          </svg>
        </a>
      ),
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

  const handleApply = () => {
    console.log("Filters applied:", { fromDate, toDate, status, search });
  };

  return (
    <div className="w-full h-full min-h-screen">
      <AdminPortalHeader title="Referred Entity Partner" />
      <div className="grid gap-6 p-6 w-full h-full">
        <DataTable
          columns={columns}
          data={userManagementData}
          keyField="id"
          filters={filters}
          onApplyFilters={handleApply}
        />
      </div>
    </div>
  );
}

export default AdminReferralManageData;
