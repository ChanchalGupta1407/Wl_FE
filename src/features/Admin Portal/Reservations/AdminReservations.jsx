import { useState } from "react";
import AdminPortalHeader from "../../../components/AdminPortalHeader";

import FilterComponent from "../../../components/FilterComponent";
import TablePagination from "../../../components/Pagination";
import { IconButton } from "@mui/material";
import { MdDelete, MdModeEditOutline } from "react-icons/md";
import { LuEye } from "react-icons/lu";
import { Link } from "react-router-dom";

const AdminReservations = ({ filters, onApplyFilters }) => {
  // Dummy data
  const data = [
    {
      id: 1,
      Username: "Alice",
      BookingDate: "2023-10-01",
      BookingType: "Lunch",
      BookingPeriod: "12:00 - 13:00",
      TotalSeats: 4,
      BookingStatus: "Confirmed",
    },
    {
      id: 2,
      Username: "Bob",
      BookingDate: "2023-10-02",
      BookingType: "Dinner",
      BookingPeriod: "19:00 - 20:30",
      TotalSeats: 2,
      BookingStatus: "Pending",
    },
    {
      id: 3,
      Username: "Charlie",
      BookingDate: "2023-10-03",
      BookingType: "Lunch",
      BookingPeriod: "12:30 - 13:30",
      TotalSeats: 6,
      BookingStatus: "Confirmed",
    },
    {
      id: 4,
      Username: "David",
      BookingDate: "2023-10-04",
      BookingType: "Dinner",
      BookingPeriod: "18:00 - 19:00",
      TotalSeats: 3,
      BookingStatus: "Cancelled",
    },
  ];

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
  const actions = [
    { icon: <MdModeEditOutline /> },
    { icon: <MdDelete /> },
    { icon: <LuEye /> },
  ];

  return (
    <>
      <AdminPortalHeader title="Admin Bookings " />
      <div className="w-full h-full p-6">
        <div className="justify-between items-center pb-3 w-full h-fit">
          {/* <FilterComponent filters={filters} onApply={onApplyFilters} /> */}
        </div>
        <div className="w-full overflow-auto rounded-lg border animate-fade-in">
          <table className="min-w-full text-left text-sm bg-[#f5f8fc]">
            <thead className="background text-[#047857] uppercase text-xs border-b">
              <tr>
                {columns.map((col, index) => (
                  <th key={index} className="py-3 px-6">
                    {col.label}
                  </th>
                ))}
                {actions && actions.length > 0 && (
                  <th className="py-3 px-6">Actions</th>
                )}
              </tr>
            </thead>
            <tbody className="bg-white">
              {data.map((row, rowIndex) => (
                <tr
                  key={row.id || rowIndex}
                  className={`hover:bg-gray-100 transition duration-300 ${
                    rowIndex % 2 === 0 ? "bg-gray-100" : "bg-white"
                  }`}
                  onClick={() => console.log("Row clicked", row.id)}
                >
                  {columns.map((col, colIndex) => (
                    <td key={colIndex} className="py-4 px-6">
                      {row[col.field]}
                    </td>
                  ))}
                  {actions && (
                    <td className="py-4 px-6">
                      {actions.map((action, actionIndex) => (
                        <Link to="/admin/BookingsOverview">
                          {" "}
                          <IconButton key={actionIndex}>
                            {action.icon}
                          </IconButton>
                        </Link>
                      ))}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <div className="mt-4">
        <TablePagination />
      </div>
    </>
  );
};

export default AdminReservations;
