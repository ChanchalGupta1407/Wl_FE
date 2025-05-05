import React, { useState } from "react";
import AdminPortalHeader from "../../../components/AdminPortalHeader";
import { useGetEntityQuery } from "../../../services/AdminPortal/Entity/apiAdminEntity";
import DataTable from "../../../components/DataTable";
import Loading from "../../../components/Loading";

function AdminPortalEntity() {
  const [fromDate, setFromDate] = useState(null);
  const [toDate, setToDate] = useState(null);
  const [status, setStatus] = useState(null);
  const [search, setSearchValue] = useState("");
  const { data: entityData, isLoading } = useGetEntityQuery();
  const entityStatusData = entityData && entityData.data ? entityData.data : [];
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
    <AdminPortalHeader title="Entity Management" />
    <div className="grid gap-6 pt-6 w-full h-full">
      <DataTable
        columns={columns}
        data={entityStatusData}
        keyField="id"
        filters={filters}
        onApplyFilters={handleApply}
      />
    </div>
    </div>
  );
}

export default AdminPortalEntity;
