import React, { useState } from "react";
import AdminPortalHeader from "../../../components/AdminPortalHeader";
import { useGetUserManagementQuery } from "../../../services/AdminPortal/UserManagement/apiUserManagement";
import DataTable from "../../../components/DataTable";
import Loading from "../../../components/Loading";
import { IconButton } from "@mui/material";
import { LuEye } from "react-icons/lu";
// import { useNavigate } from "react-router-dom";

function AdminUserManagement() {
  const [fromDate, setFromDate] = useState(null);
  const [toDate, setToDate] = useState(null);
  const [status, setStatus] = useState(null);
  const [search, setSearchValue] = useState("");
  // const navigate = useNavigate();
  const { data: userManagement, isLoading } = useGetUserManagementQuery();
  const userManagementData =
    userManagement && userManagement.data ? userManagement.data : [];
  const [page, setPage] = useState(1);
  const itemsPerPage = 10;

  const paginatedData = userManagementData.slice(
    (page - 1) * itemsPerPage,
    page * itemsPerPage
  );
  if (isLoading) return <Loading />;
  const columns = [
    {
      label: "Entity Name",
      field: "name",
      render: (value) => (
        <span className={`${value ? "text-gray-800" : "text-gray-500 italic"}`}>
          {value || "Not Provided"}
        </span>
      ),
    },
    {
      label: "Email",
      field: "email",
      render: (value) => (
        <span className={`${value ? "text-gray-800" : "text-gray-500 italic"}`}>
          {value || "Not Provided"}
        </span>
      ),
    },
    {
      label: "User Name",
      field: "owner_name",
    },
    {
      label: "Referred By",
      field: "owner_name", // change the field name once it will get from backend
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
          value === "entity_manager"
            ? "bg-orange-100 text-orange-600"
            : value === "referral_partner"
            ? "bg-green-100 text-green-600"
            : "bg-gray-100 text-gray-600";
        return (
          <span
            className={`px-0 py-1 rounded-full text-sm font-semibold ${badgeStyles}`}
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
      label: "Actions",
      field: "action",
      render: (value, row) => (
        <IconButton
          onClick={(e) => {
            e.stopPropagation();
            // navigate("");
          }}
        >
          <LuEye className="text-teal-600 hover:text-teal-800" />
        </IconButton>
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
    // Add logic to fetch or filter data based on applied filters.
  };

  return (
    <div className="w-full h-full min-h-screen">
      <AdminPortalHeader title="User Management" />
      <div className="lg:grid gap-6 px-2 py-4 md:p-6 h-full w-full ">
        <DataTable
          columns={columns}
          data={paginatedData}
          keyField="id"
          filters={filters}
          onApplyFilters={handleApply}
          page={page}
          itemsPerPage={itemsPerPage}
          totalCount={userManagementData.length}
          onPageChange={(newPage) => setPage(newPage)}
        />
      </div>
    </div>
  );
}

export default AdminUserManagement;
