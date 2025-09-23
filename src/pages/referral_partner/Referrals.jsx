import React, { useState } from "react";
import { format } from 'date-fns';
import DataTable from "../../components/DataTable";
import { Visibility as VisibilityIcon } from "@mui/icons-material";
import { useNavigate } from "react-router-dom";
import ReferralDetails from "../../components/ReferralDetails";
import { useGetReferralTableDataQuery } from "../../services/ReferralPartner/Referral Table/apiReferralTable";
import ReferralHeader from "../../components/ref partner/ReferralHeader";

const Referrals = () => {
  const [selectedEntity, setSelectedEntity] = useState(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [page, setPage] = useState(1);
  const [itemsPerPage] = useState(10);
  const [filters, setFilters] = useState({
    fromDate: null,
    toDate: null,
    search: "",
    status: null,
  });
  const navigate = useNavigate();
  const { 
    data: referralData, 
    isLoading, 
    isError,
    refetch 
  } = useGetReferralTableDataQuery({
    page,
    limit: itemsPerPage,
    fromDate: filters.fromDate ? filters.fromDate.toISOString() : null,
    toDate: filters.toDate ? filters.toDate.toISOString() : null,
    search: filters.search,
    status: filters.status,
  });

  const columns = [
    { label: "Serial No", field: "serialNo" },
    { label: "Entity Name", field: "name" },
    {
      label: "Referred On",
      field: "referredOn",
      render: (value) => format(new Date(value), "dd MMMM yyyy"),
    },
    {
      label: "Status",
      field: "audit_status",
      render: (status) => (
        <span
          className={`font-bold ${
            status === "Approved"
              ? "text-green-600"
              : status === "Pending"
              ? "text-yellow-600"
              : "text-red-600"
          }`}
        >
          {status}
        </span>
      ),
    },
  ];
  const statusOptions = [
    { value: "Approved", label: "Approved" },
    { value: "Pending", label: "Pending" },
    { value: "Rejected", label: "Rejected" },
  ];

  const filterConfig = [
    {
      type: "date",
      value: filters.fromDate,
      onChange: (value) => setFilters({ ...filters, fromDate: value }),
      placeholder: "From",
    },
    {
      type: "date",
      value: filters.toDate,
      onChange: (value) => setFilters({ ...filters, toDate: value }),
      placeholder: "To",
    },
    {
      type: "text",
      value: filters.search,
      onChange: (e) => setFilters({ ...filters, search: typeof e === 'string' ? e : e.target.value }),
      placeholder: "Search by name",
    },
    {
      type: "select",
      value: filters.status,
      onChange: (value) => setFilters({ ...filters, status: value }),
      placeholder: "Filter By Status",
      options: statusOptions,
    },
  ];

  const handleOpenSidebar = (row) => {
    setSelectedEntity(row);
    setIsSidebarOpen(true);
  };

  const handleCloseSidebar = () => {
    setSelectedEntity(null);
    setIsSidebarOpen(false);
  };
  const handleEdit = (updatedEntity) => {
    setReferrals((prevReferrals) =>
      prevReferrals.map((entity) =>
        entity.id === updatedEntity.id ? updatedEntity : entity
      )
    );
  };

  const handlePageChange = (newPage) => {
    setPage(newPage);
  };

  const handleApplyFilters = () => {
    setPage(1); 
    refetch();
  };

  const handleAddEntity = () => {
    navigate("/referral_partner/addEntity");
  };

  const actions = [
    {
      icon: <VisibilityIcon />,
      onClick: handleOpenSidebar,
    },
  ];

  // Handle error state
  if (isError) {
    return <div>Error loading referral data. Please try again later.</div>;
  }

  return (
    <>
      <ReferralHeader
        title="My Referrals"
        onHandleClick={handleAddEntity}
        showButton={true}
      />
      <div className="p-2 md:p-6 w-full h-full space-y-6 overflow-x-auto text-nowrap">
      <DataTable
          columns={columns}
          data={referralData?.data || []}
          keyField="_id"
          actions={actions}
          filters={filterConfig}
          onApplyFilters={handleApplyFilters}
          page={page}
          itemsPerPage={itemsPerPage}
          totalCount={referralData?.totalDocuments || 0}
          onPageChange={handlePageChange}
        />
      </div>
      {isSidebarOpen && selectedEntity && (
        <ReferralDetails
          entity={selectedEntity}
          onClose={handleCloseSidebar}
          onEdit={handleEdit}
        />
      )}
    </>
  );
};

export default Referrals;