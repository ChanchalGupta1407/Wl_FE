import React, { useState } from "react";
import DataTable from "../../../components/DataTable";
import { useNavigate } from "react-router-dom";
import { Visibility as VisibilityIcon } from "@mui/icons-material";
import { useEntityGetAuditsQuery } from "../../../services/AdminPortal/Audit/apiEntityAudit";
import AdminPortalHeader from "../../../components/AdminPortalHeader";
import Loading from "../../../components/Loading";

function EntityAudits() {
  const [page, setPage] = useState(1);
  const [itemsPerPage] = useState(10);
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [status, setStatus] = useState("");
  const [search, setSearchValue] = useState("");

  const { data: entityData, isLoading } = useEntityGetAuditsQuery({
    page,
    limit: itemsPerPage,
    fromDate,
    toDate,
    entity_name: search,
    audit_status: status,
  });

  const entityAuditData = entityData?.data || [];
  const totalCount = entityData?.pagination?.total || 0;

  const navigate = useNavigate();

  const columns = [
    { label: "Entity Name", key: "name" },
    { label: "Email", key: "email" },
    { label: "Contact NO.", key: "contact_no" },
    { label: "Location", key: "address" },
    {
      label: "Submission Date",
      key: "createdAt",
      render: (value) =>
        value
          ? new Intl.DateTimeFormat("en-US", {
              day: "2-digit",
              month: "long",
              year: "numeric",
            }).format(new Date(value))
          : "-",
    },
    {
      label: "AI Audit Report Status",
      key: "audit_status",
      render: (value) => {
        let classes = "bg-gray-100 text-gray-800";

        if (value === "Approved") {
          classes = "bg-green-100 text-green-800";
        } else if (value === "Rejected") {
          classes = "bg-red-100 text-red-800";
        } else if (value === "Pending") {
          classes = "bg-yellow-100 text-yellow-800";
        }

        return (
          <span
            className={`px-2 py-1 rounded-full text-sm font-semibold ${classes}`}
          >
            {value || "Pending"}
          </span>
        );
      },
    },
  ];

  const statusOptions = [
    { value: "Approved", label: "Approved" },
    { value: "Rejected", label: "Rejected" },
    { value: "Pending", label: "Pending" },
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
      // onClick: (row) => navigate(`/admin/AuditDetail/${row._id}`),
      onClick: (row) => navigate(`/admin/AuditDetail`),
    },
  ];

  return (
    <div className="w-full h-full min-h-screen">
      <AdminPortalHeader title="Audit Management" />

      {isLoading ? (
        <Loading />
      ) : (
        <div className="lg:grid gap-6 px-2 py-4 md:p-6">
          <DataTable
            columns={columns}
            data={entityAuditData}
            keyField="_id"
            actions={actions}
            filters={filters}
            page={page}
            itemsPerPage={itemsPerPage}
            totalCount={totalCount}
            onPageChange={setPage}
          />
        </div>
      )}
    </div>
  );
}

export default EntityAudits;
