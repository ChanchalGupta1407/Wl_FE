import React, { useState } from "react";
import AdminPortalHeader from "../../../components/AdminPortalHeader";
import { useGetEntityQuery } from "../../../services/AdminPortal/Entity/apiAdminEntity";
import DataTable from "../../../components/DataTable";
import Loading from "../../../components/Loading";
import { mockEntityStatusData } from "../../../../public/dummydata";
import { IconButton } from "@mui/material";
import { LuEye } from "react-icons/lu";
import { useNavigate } from "react-router-dom";

function AdminPortalEntity() {
  const navigate = useNavigate();
  const [fromDate, setFromDate] = useState(null);
  const [toDate, setToDate] = useState(null);
  const [status, setStatus] = useState(null);
  const [search, setSearchValue] = useState("");
  const { data: entityData, isLoading } = useGetEntityQuery();
  const entityStatusData =
    entityData && entityData.data && entityData.data.length > 0
      ? entityData.data
      : mockEntityStatusData;

  const [page, setPage] = useState(1);
  const itemsPerPage = 10;

  const paginatedData = entityStatusData.slice(
    (page - 1) * itemsPerPage,
    page * itemsPerPage
  );

  if (isLoading) return <Loading />;
  const columns = [
    { label: "Entity Name", field: "name" },
    { label: "Email", field: "email" },
    { label: "Contact NO.", field: "contact_no" },
    { label: "Location", field: "address" },

    {
      label: "Status",
      field: "status",
      render: (status) => (
        <span
          className={`font-bold ${
            status === "Accepted" ? "text-green-600" : "text-red-600"
          }`}
        >
          {status}
        </span>
      ),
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
          a
        >
          <LuEye className="text-teal-600 hover:text-teal-800" />
        </IconButton>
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
      <AdminPortalHeader title="Entity Management" />
      <div className="lg:grid gap-6 px-2 py-4 md:p-6  ">
        <DataTable
          columns={columns}
          data={paginatedData}
          keyField="id"
          filters={filters}
          onApplyFilters={handleApply}
          page={page}
          itemsPerPage={itemsPerPage}
          totalCount={entityStatusData.length}
          onPageChange={(newPage) => setPage(newPage)}
        />
      </div>
    </div>
  );
}

export default AdminPortalEntity;
