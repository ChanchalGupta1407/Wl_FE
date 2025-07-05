// import React, { useState } from "react";
// import DataTable from "../../components/DataTable";
// import { Visibility as VisibilityIcon } from "@mui/icons-material";
// import { useNavigate } from "react-router-dom";
// import ReferralDetails from "../../components/ReferralDetails";
// import { useGetReferralTableDataQuery } from "../../services/ReferralPartner/Referral Table/apiReferralTable";
// import ReferralHeader from "../../components/ref partner/ReferralHeader";
// import { mockReferralData } from "../../../public/dummydata";

// const Referrals = () => {
//   const [selectedEntity, setSelectedEntity] = useState(null);
//   const [isSidebarOpen, setIsSidebarOpen] = useState(false);
//   const [referrals, setReferrals] = useState([]);
//   const navigate = useNavigate();
//   const [fromDate, setFromDate] = useState(null);
//   const [toDate, setToDate] = useState(null);
//   const [status, setStatus] = useState(null);
//   const [search, setSearchValue] = useState("");
//   const { data: referralData } = useGetReferralTableDataQuery();
//   const referralEntityData =
//     referralData && referralData.data && referralData.data.length > 0
//       ? referralData.data
//       : mockReferralData;
//   const showButton = true;
//   const [page, setPage] = useState(1);
//   const itemsPerPage = 10;

//   const paginatedData = referralEntityData.slice(
//     (page - 1) * itemsPerPage,
//     page * itemsPerPage
//   );

//   const columns = [
//     { label: "Serial No", field: "serialNo" },
//     { label: "Entity Name", field: "name" },
//     {
//       label: "Referred On",
//       field: "referredOn",
//       render: (value) =>
//         new Intl.DateTimeFormat("en-US", {
//           day: "2-digit",
//           month: "long",
//           year: "numeric",
//         }).format(new Date(value)),
//     },
//     {
//       label: "Status",
//       field: "audit_status",
//       render: (status) => (
//         <span
//           className={`font-bold ${
//             status === "Accepted"
//               ? "text-green-600"
//               : status === "Pending"
//               ? "text-yellow-600"
//               : "text-red-600"
//           }`}
//         >
//           {status}
//         </span>
//       ),
//     },
//   ];

//   const statusOptions = [
//     { value: "accepted", label: "Accepted" },
//     { value: "pending", label: "Pending" },
//     { value: "rejected", label: "Rejected" },
//   ];
//   const filters = [
//     {
//       type: "date",
//       value: fromDate,
//       onChange: setFromDate,
//       placeholder: "From",
//     },
//     {
//       type: "date",
//       value: toDate,
//       onChange: setToDate,
//       placeholder: "To",
//     },
//     {
//       type: "text",
//       value: search,
//       onChange: setSearchValue,
//       placeholder: "Search Name",
//     },
//     {
//       type: "select",
//       value: status,
//       onChange: setStatus,
//       placeholder: "Filter By Status",
//       options: statusOptions,
//     },
//   ];

//   const handleOpenSidebar = (row) => {
//     setSelectedEntity(row);
//     setIsSidebarOpen(true);
//   };

//   const handleCloseSidebar = () => {
//     setSelectedEntity(null);
//     setIsSidebarOpen(false);
//   };

//   const handleEdit = (updatedEntity) => {
//     setReferrals((prevReferrals) =>
//       prevReferrals.map((entity) =>
//         entity.id === updatedEntity.id ? updatedEntity : entity
//       )
//     );
//   };

//   const handleclick = () => {
//     navigate("/referral_partner/addEntity");
//   };

//   const actions = [
//     {
//       icon: <VisibilityIcon />,
//       onClick: handleOpenSidebar,
//     },
//   ];
//   const handleApply = () => {
//     // Add logic to fetch or filter data based on applied filters.
//   };

//   return (
//     <>
//       <ReferralHeader
//         title="My Referrals"
//         onHandleClick={handleclick}
//         showButton={showButton}
//       />
//       <div className="grid p-6  w-full h-full gap-6">
//         <DataTable
//           columns={columns}
//           data={paginatedData}
//           keyField="entity_id"
//           actions={actions}
//           filters={filters}
//           onApplyFilters={handleApply}
//           page={page}
//           itemsPerPage={itemsPerPage}
//           totalCount={referralEntityData.length}
//           onPageChange={(newPage) => setPage(newPage)}
//         />
//       </div>
//       {isSidebarOpen && (
//         <ReferralDetails
//           entity={selectedEntity}
//           onClose={handleCloseSidebar}
//           onEdit={handleEdit}
//         />
//       )}
//     </>
//   );
// };

// export default Referrals;

import React, { useState } from "react";
import DataTable from "../../components/DataTable";
import { Visibility as VisibilityIcon } from "@mui/icons-material";
import { useNavigate } from "react-router-dom";
import ReferralDetails from "../../components/ReferralDetails";
import { useGetReferralTableDataQuery } from "../../services/ReferralPartner/Referral Table/apiReferralTable";
import ReferralHeader from "../../components/ref partner/ReferralHeader";
import { mockReferralData } from "../../../public/dummydata";

const Referrals = () => {
  const [selectedEntity, setSelectedEntity] = useState(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [referrals, setReferrals] = useState([]);
  const navigate = useNavigate();
  const [fromDate, setFromDate] = useState(null);
  const [toDate, setToDate] = useState(null);
  const [status, setStatus] = useState(null);
  const [search, setSearchValue] = useState("");
  const { data: referralData } = useGetReferralTableDataQuery();
  const referralEntityData =
    referralData && referralData.data && referralData.data.length > 0
      ? referralData.data
      : mockReferralData;
  const showButton = true;
  const [page, setPage] = useState(1);
  const itemsPerPage = 10;

  const paginatedData = referralEntityData.slice(
    (page - 1) * itemsPerPage,
    page * itemsPerPage
  );

  const columns = [
    { label: "Serial No", field: "serialNo" },
    { label: "Entity Name", field: "name" },
    {
      label: "Referred On",
      field: "referredOn",
      render: (value) =>
        new Intl.DateTimeFormat("en-US", {
          day: "2-digit",
          month: "long",
          year: "numeric",
        }).format(new Date(value)),
    },
    {
      label: "Status",
      field: "audit_status",
      render: (status) => (
        <span
          className={`font-bold ${
            status === "Accepted"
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
    { value: "accepted", label: "Accepted" },
    { value: "pending", label: "Pending" },
    { value: "rejected", label: "Rejected" },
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

  const handleclick = () => {
    navigate("/referral_partner/addEntity");
  };

  const actions = [
    {
      icon: <VisibilityIcon />,
      onClick: handleOpenSidebar,
    },
  ];
  const handleApply = () => {
    // Logic for filter application
  };

  return (
    <>
      <ReferralHeader
        title="My Referrals"
        onHandleClick={handleclick}
        showButton={showButton}
      />
      <div className="p-2 md:p-6 w-full h-full space-y-6 overflow-x-auto text-nowrap">
        <DataTable
          columns={columns}
          data={paginatedData}
          keyField="entity_id"
          actions={actions}
          filters={filters}
          onApplyFilters={handleApply}
          page={page}
          itemsPerPage={itemsPerPage}
          totalCount={referralEntityData.length}
          onPageChange={(newPage) => setPage(newPage)}
        />
      </div>
      {isSidebarOpen && (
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
