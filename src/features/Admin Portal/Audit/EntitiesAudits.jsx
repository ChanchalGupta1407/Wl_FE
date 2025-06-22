import React, { useState } from "react";
import DataTable from "../../../components/DataTable";
import { useNavigate } from "react-router-dom";
import { Visibility as VisibilityIcon } from "@mui/icons-material";
import { useEntityGetAuditsQuery } from "../../../services/AdminPortal/Audit/apiEntityAudit";
import AdminPortalHeader from "../../../components/AdminPortalHeader";
import Loading from "../../../components/Loading";

function EntityAudits() {
  const { data: entityData, isLoading } = useEntityGetAuditsQuery();
  const entityAuditData = entityData && entityData.data ? entityData.data : [];
  const navigate = useNavigate();
  const [fromDate, setFromDate] = useState(null);
  const [toDate, setToDate] = useState(null);
  const [status, setStatus] = useState(null);
  const [search, setSearchValue] = useState("");
  if(isLoading) return <Loading/>

  const columns = [
    { label: "Name", field: "name" },
    { label: "Email", field: "email" },
    { label: "Contact NO.", field: "contact_no" },
    { label: "Location", field: "address" },
    {
      label: "Submission Date",
      field: "Submitted_at",
      render: (value) => new Intl.DateTimeFormat("en-US", { day: "2-digit", month: "long", year: "numeric" }).format(new Date(value)),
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
      icon: <VisibilityIcon />,
      // onClick: (row) => navigate(`/admin/entityAudits/${row.id}`),
      onclick: (row) => navigate(`/admin/AuditDetail`),
    },
  ];

  const handleApply = () => {
    // Add logic to fetch or filter data based on applied filters.
  };

  return (
    <div className="w-full h-full min-h-screen">
    <AdminPortalHeader title="Audit Management" />
    <div className="grid gap-6 p-6 ">
      <DataTable
        columns={columns}
        data={entityAuditData}
        keyField="id"
        actions={actions}
        filters={filters}
        onApplyFilters={handleApply}
      />
    </div>
    </div>
  );
}

export default EntityAudits;
