import React, { useState } from "react";
import DataTable from "../../../components/DataTable";
import { useNavigate } from "react-router-dom";
import { Visibility as VisibilityIcon } from "@mui/icons-material";
import { useEntityGetAuditsQuery } from "../../../services/AdminPortal/Audit/apiEntityAudit";
import AdminPortalHeader from "../../../components/AdminPortalHeader";
import Loading from "../../../components/Loading";
import { mockEntityAuditData } from "../../../../public/dummydata";

function EntityAudits() {
  const { data: entityData, isLoading } = useEntityGetAuditsQuery();
  const entityAuditData =
    entityData && entityData.data && entityData.data.length > 0
      ? entityData.data
      : mockEntityAuditData;

    

  const navigate = useNavigate();
  const [fromDate, setFromDate] = useState(null);
  const [toDate, setToDate] = useState(null);
  const [status, setStatus] = useState(null);
  const [search, setSearchValue] = useState("");
  const [page, setPage] = useState(1);
  const itemsPerPage = 10;

  const paginatedData = entityAuditData.slice(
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
      label: "Submission Date",
      field: "Submitted_at",
      render: (value) =>
        new Intl.DateTimeFormat("en-US", {
          day: "2-digit",
          month: "long",
          year: "numeric",
        }).format(new Date(value)),
    },
    {
    label: "AI Audit Report Status",  
    render: (value) => (
      <span
        className={`px-2 py-1 rounded-full text-sm font-semibold ${
          value === "Accepted"
            ? "bg-green-100 text-green-800"
            : value === "Rejected"
            ? "bg-red-100 text-red-800"
            : "bg-gray-100 text-gray-800"
        }`}
      >
        {value || "Pending"} 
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

  const actions = [
    {
      icon: <VisibilityIcon className="text-teal-600 hover:text-teal-800" />,
      // onClick: (row) => navigate(`/admin/entityAudits/${row.id}`),
      onClick: (row) => navigate(`/admin/AuditDetail`),
    },
  ];

  const handleApply = () => {
    // Add logic to fetch or filter data based on applied filters.
  };

  return (
    <div className="w-full h-full min-h-screen">
      <AdminPortalHeader title="Audit Management" />
      <div className="lg:grid gap-6 px-2 py-4 md:p-6  ">
        <DataTable
          columns={columns}
          data={paginatedData}
          keyField="id"
          actions={actions}
          filters={filters}
          onApplyFilters={handleApply}
          page={page}
          itemsPerPage={itemsPerPage}
          totalCount={entityAuditData.length}
          onPageChange={(newPage) => setPage(newPage)}
        />
      </div>
    </div>
  );
}

export default EntityAudits;
