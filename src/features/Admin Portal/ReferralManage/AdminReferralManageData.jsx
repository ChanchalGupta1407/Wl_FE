import React, { useState } from "react";
import AdminPortalHeader from "../../../components/AdminPortalHeader";
import DataTable from "../../../components/DataTable";
import { adminReferralData } from "../../../../public/dummydata";
import { IconButton } from "@mui/material";
import { LuEye } from "react-icons/lu";
import { useNavigate } from "react-router-dom";

function AdminReferralManageData() {
  const [fromDate, setFromDate] = useState(null);
  const [toDate, setToDate] = useState(null);
  const [status, setStatus] = useState(null);
  const navigate = useNavigate();
  const [search, setSearchValue] = useState("");
  const [page, setPage] = useState(1);
  const itemsPerPage = 10;

  const paginatedData = adminReferralData.slice(
    (page - 1) * itemsPerPage,
    page * itemsPerPage
  );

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
        <IconButton
          onClick={(e) => {
            e.stopPropagation();
            navigate("/admin/referralManagementDetail");
          }}
        >
          <LuEye className="text-teal-600 hover:text-teal-800" />
        </IconButton>
      ),
    },
  ];

  const statusOptions = [
    { value: "active", label: "Active" },
    { value: "pending", label: "Pending" },
    { value: "reject", label: "Rejected" },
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
      <div className="lg:grid gap-6 px-2 py-4 md:p-6 h-full w-full ">
        <DataTable
          columns={columns}
          data={paginatedData}
          keyField="id"
          filters={filters}
          onApplyFilters={handleApply}
          page={page}
          itemsPerPage={itemsPerPage}
          totalCount={adminReferralData.length}
          onPageChange={(newPage) => setPage(newPage)}
        />
      </div>
    </div>
  );
}

export default AdminReferralManageData;
