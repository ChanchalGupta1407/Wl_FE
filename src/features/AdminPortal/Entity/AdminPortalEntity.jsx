import React, { useState } from "react";
import AdminPortalHeader from "../../../components/AdminPortalHeader";
import { useGetEntityQuery } from "../../../services/AdminPortal/Entity/apiAdminEntity";
import DataTable from "../../../components/DataTable";
import Loading from "../../../components/Loading";
import { IconButton } from "@mui/material";
import { LuEye } from "react-icons/lu";
import { useNavigate } from "react-router-dom";

function AdminPortalEntity() {
  const navigate = useNavigate();
  const [fromDate, setFromDate] = useState(null);
  const [toDate, setToDate] = useState(null);
  const [status, setStatus] = useState(null);
  const [search, setSearchValue] = useState("");
  const [page, setPage] = useState(1);

  const itemsPerPage = 10;

  const { data: entityData, isLoading } = useGetEntityQuery({
    page,
    limit: itemsPerPage,
    fromDate,
    toDate,
    entity_name: search,
    status,
  });

  const entityStatusData = entityData?.data || [];
  const totalCount = entityData?.pagination?.total || 0;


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
            status === "Open" ? "text-green-600" : "text-red-600"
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
            navigate("/admin/BookingsOverview");
          }}
        >
          <LuEye className="text-teal-600 hover:text-teal-800" />
        </IconButton>
      ),
    },
  ];

  const statusOptions = [
    { value: "Open", label: "Open" },
    { value: "Closed", label: "Closed" },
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
    setPage(1);
  };

  return (
    <div className="w-full h-full min-h-screen">
      <AdminPortalHeader title="Entity Management" />
      <div className="lg:grid gap-6 px-2 py-4 md:p-6">
        <DataTable
          columns={columns}
          data={entityStatusData}
          keyField="id"
          filters={filters}
          onApplyFilters={handleApply}
          page={page}
          itemsPerPage={itemsPerPage}
          totalCount={totalCount}
          onPageChange={(newPage) => setPage(newPage)}
        />
      </div>
    </div>
  );
}

export default AdminPortalEntity;
