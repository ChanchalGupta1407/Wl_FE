import React, { useState } from "react";
import {
  getCurrentDate,
  getOneWeekAgoDate,
} from "../../../utils/helperFunctions";
import BasicDatePicker from "../../../components/DatePicker";
import Select from "react-select";
import {
  notifications,
  resevationsDropdownOptions,
} from "../../../../public/dummydata";
import ReservationCard from "./ReservationCard";
import { useFilterByDateForRestaurantQuery } from "../../../services/Restaurant Manager/Reservations/apiReservation";

const AllReservations = ({ handleSeeReservations }) => {
  const [fromDate, setFromDate] = useState(getOneWeekAgoDate());
  const [toDate, setToDate] = useState(getCurrentDate());
  const [status, setStatus] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const reservationsPerPage = 10;

  const {
    data: reservation_Data,
    error,
    isLoading,
  } = useFilterByDateForRestaurantQuery({ fromDate, toDate, status });

  const totalReservations =
    reservation_Data && reservation_Data.data
      ? reservation_Data.data.length
      : 0;
  const reservations =
    reservation_Data && reservation_Data.data ? reservation_Data.data : [];

  const totalPages = Math.ceil(totalReservations / reservationsPerPage);

  const handleFromDate = (date) => {
    setFromDate(date.toISOString());
  };

  const handleToDate = (date) => {
    setToDate(date.toISOString());
  };

  const handleStatusChange = (selectedOption) => {
    setStatus(selectedOption.value);
  };

  const customStyles = {
    control: (provided) => ({
      ...provided,
      height: "34px",
      minHeight: "34px",
      marginTop: "5px",
    }),
  };

  // Get current reservations for the page
  const indexOfLastReservation = currentPage * reservationsPerPage;
  const indexOfFirstReservation = indexOfLastReservation - reservationsPerPage;
  const currentReservations = reservations.slice(
    indexOfFirstReservation,
    indexOfLastReservation
  );

  // Pagination controls
  const handleNextPage = () => {
    if (currentPage < totalPages) {
      setCurrentPage((prev) => prev + 1);
    }
  };

  const handlePreviousPage = () => {
    if (currentPage > 1) {
      setCurrentPage((prev) => prev - 1);
    }
  };

  if (isLoading) {
    <h1>is loading</h1>;
  }

  if (error) {
    return <h1>Error fetching reservations</h1>;
  }

  return (
    <div className="flex justify-center mx-44 mt-10 mb-14 ">
      <div className="bg-white rounded-xl h-full w-[90%]">
        <div
          className="flex justify-start m-6 text-md font-[600] text hover:underline hover:cursor-pointer"
          onClick={handleSeeReservations}
        >
          &lt; Back
        </div>
        <div className="flex justify-start mx-10 mb-2">
          <div className="flex justify-evenly ">
            <div className="m-8 flex flex-col ">
              <div className="text font-bold">From</div>
              <div className="z-20 -mt-8">
                <BasicDatePicker date={fromDate} setDate={handleFromDate} />
              </div>
            </div>
            <div className="m-8 flex flex-col">
              <div className="text font-bold">To</div>
              <div className="z-20 -mt-8">
                <BasicDatePicker date={toDate} setDate={handleToDate} />
              </div>
            </div>
            <div className="m-8 flex flex-col">
              <div className="text font-bold">Status</div>
              <div className="w-40 z-20">
                <Select
                  options={resevationsDropdownOptions}
                  styles={customStyles}
                  onChange={handleStatusChange}
                />
              </div>
            </div>
          </div>
        </div>
        <div className="mx-10 flex flex-wrap justify-start my-7 -mt-2">
          {currentReservations.length > 0 ? (
            currentReservations.map((reservation, _id) => (
              <div key={_id} className="">
                <ReservationCard reservation={reservation} key={_id} />
              </div>
            ))
          ) : (
            <p>No reservations available.</p>
          )}
        </div>

        {/* Pagination Controls */}
        <div className="flex justify-between items-center mx-10 mb-6">
          <button
            className={`bg-gray-300 px-4 py-2 rounded ${
              currentPage === 1 ? "opacity-50 cursor-not-allowed" : ""
            }`}
            onClick={handlePreviousPage}
            disabled={currentPage === 1}
          >
            Previous
          </button>
          <span className="text-lg">
            Page {currentPage} of {totalPages}
          </span>
          <button
            className={`bg-gray-300 px-4 py-2 rounded ${
              currentPage === totalPages ? "opacity-50 cursor-not-allowed" : ""
            }`}
            onClick={handleNextPage}
            disabled={currentPage === totalPages}
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
};

export default AllReservations;
