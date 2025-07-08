import { useState } from "react";
import AdminPortalHeader from "../../../components/AdminPortalHeader";
import FilterComponent from "../../../components/FilterComponent";
import TablePagination from "../../../components/Pagination";
import { IconButton } from "@mui/material";
import { LuEye } from "react-icons/lu";
import { Link } from "react-router-dom";
import { adminReservation } from "../../../../public/dummydata";

const AdminReservations = ({ filters, onApplyFilters }) => {
  const [page, setPage] = useState(1);
  const itemsPerPage = 10;

  // Columns definition
  const columns = [
    { label: "Username", field: "Username" },
    { label: "Booking Date", field: "BookingDate" },
    { label: "Booking Type", field: "BookingType" },
    { label: "Booking Period", field: "BookingPeriod" },
    { label: "Total Seats", field: "TotalSeats" },
    { label: "Booking Status", field: "BookingStatus" },
  ];

  // Actions definition
  const actions = [{ icon: <LuEye className="text-teal-600 hover:text-teal-800" /> }];

  const paginatedData = adminReservation.slice(
    (page - 1) * itemsPerPage,
    page * itemsPerPage
  );

  return (
    <>
      <AdminPortalHeader title="Admin Bookings " />
      <div className="w-full h-full px-2 py-4 md:p-6">
        <div className="justify-between items-center pb-3 w-full h-fit">
          {/* <FilterComponent filters={filters} onApply={onApplyFilters} /> */}
        </div>
        <div className="w-full overflow-auto rounded-lg border animate-fade-in">
          <table className="min-w-full text-left text-sm bg-[#f5f8fc]">
            <thead className="background text-[#047857] uppercase text-xs border-b text-nowrap text-center ">
              <tr>
                {columns.map((col, index) => (
                  <th key={index} className="py-3 pr-3 md:pr-0 lg:pr-4 xl:pl-6 ">
                    {col.label}
                  </th>
                ))}
                {actions && actions.length > 0 && (
                  <th className="py-3 xl:px-12">Actions</th>
                )}
              </tr>
            </thead>
            <tbody className="bg-white">
              {paginatedData.length === 0 ? (
                <tr>
                  <td colSpan={columns.length + 1} className="text-center py-4">
                    No reservations found.
                  </td>
                </tr>
              ) : (
                paginatedData.map((row, rowIndex) => (
                  <tr
                    key={row.id || rowIndex}
                    className={`hover:bg-gray-100 transition duration-300 ${
                      rowIndex % 2 === 0 ? "bg-gray-100" : "bg-white"
                    }`}
                    onClick={() => console.log("Row clicked", row.id)}
                  >
                    {columns.map((col, colIndex) => (
                      <td key={colIndex} className="px-8 xl:py-4 xl:pl-16 text-nowrap">
                        {row[col.field]}
                      </td>
                    ))}
                    {actions && (
                      <td className="py-4 md:px-2 xl:pl-16">
                        {actions.map((action, actionIndex) => (
                          <Link key={actionIndex} to="/admin/BookingsOverview">
                            <IconButton>{action.icon}</IconButton>
                          </Link>
                        ))}
                      </td>
                    )}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
      <div className="mt-4">
        <TablePagination
          page={page}
          itemsPerPage={itemsPerPage}
          totalCount={adminReservation.length}
          onChange={(newPage) => setPage(newPage)}
        />
      </div>
    </>
  );
};

export default AdminReservations;
