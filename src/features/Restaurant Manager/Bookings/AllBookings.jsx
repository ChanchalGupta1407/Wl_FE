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
import BookingCard from "./BookingCard";
import { useFilterByDateForEntityQuery } from "../../../services/Entity Manager/Bookings/apiBooking";
import { ArrowLeft } from "@material-ui/icons";

const AllBookings = ({ handleSeeBookings }) => {
  const [fromDate, setFromDate] = useState(getOneWeekAgoDate());
  const [toDate, setToDate] = useState(getCurrentDate());
  const [status, setStatus] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const bookingsPerPage = 10;

  const {
    data: booking_Data,
    error,
    isLoading,
  } = useFilterByDateForEntityQuery({ fromDate, toDate, status });

  const totalBookings =
    booking_Data && booking_Data.data ? booking_Data.data.length : 0;
  const bookings = booking_Data && booking_Data.data ? booking_Data.data : [];

  const totalPages = Math.ceil(totalBookings / bookingsPerPage);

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

  // Get current bookings for the page
  const indexOfLastBooking = currentPage * bookingsPerPage;
  const indexOfFirstBooking = indexOfLastBooking - bookingsPerPage;
  const currentBookings = bookings.slice(
    indexOfFirstBooking,
    indexOfLastBooking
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
    return <h1>Loading...</h1>;
  }

  // if (error) {
  //   return <h1>Error fetching bookings</h1>;
  // }

  return (
    <div className="min-h-screen pb-12">
      <div className="bg-white p-6 rounded shadow-lg w-full animate-fade-in">
        {/* <div
          className="flex justify-start m-6 text-md font-semibold hover:underline cursor-pointer text-color"
          onClick={handleSeeBookings}
        >
          &lt; Back
        </div> */}
        {/* <button
          onClick={handleSeeBookings}
          className="flex items-center text-restaurant-blue hover:text-restaurant-green transition-colors"
        >
          <ArrowLeft className="h-4 w-4 mr-1" />
          <span>Back</span>
        </button> */}

        {/* Filter Controls */}
        <div className="flex justify-between items-center mb-8 gap-4 md:flex-row flex-col">
          <div className="flex flex-col w-full">
            <span className="font-bold text-color">From</span>
            <div className="">
              <BasicDatePicker date={fromDate} setDate={handleFromDate} />
            </div>
          </div>
          <div className="flex flex-col w-full">
            <span className="font-bold text-color">To</span>
            <div className="">
              <BasicDatePicker date={toDate} setDate={handleToDate} />
            </div>
          </div>
          <div className="flex flex-col w-full">
            <span className="font-bold text-color">Status</span>
            <div>
              <Select
                options={resevationsDropdownOptions}
                styles={customStyles}
                onChange={handleStatusChange}
              />
            </div>
          </div>
        </div>

        {/* Bookings List */}
        <div className="bg-white rounded-lg border border-gray-100 shadow-md p-6 transition-all duration-300 hover:shadow-lg">
          {currentBookings.length > 0 ? (
            currentBookings.map((booking, _id) => (
              <div key={_id} className="w-full md:w-1/2 lg:w-1/3">
                <BookingCard booking={booking} />
              </div>
            ))
          ) : (
            <div className="flex justify-center items-center h-32 text-gray-500">
              <div className="text-center">
                <p>No bookings available.</p>
                <p className="text-sm mt-1">
                  Try adjusting your search criteria.
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Pagination Controls */}
        <div className="flex justify-between items-center md:flex-row flex-col gap-2  my-6">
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

export default AllBookings;
