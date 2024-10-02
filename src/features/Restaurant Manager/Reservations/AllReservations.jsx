import React, { useState } from "react";
import { getCurrentDate } from "../../../utils/helperFunctions";
import BasicDatePicker from "../../../components/DatePicker";
import Select from 'react-select'
import { notifications, resevationsDropdownOptions } from "../../../../public/dummydata";
import ReservationCard from "./ReservationCard";
import { useGetReservationsQuery } from "../../../services/Reservations/apiReservation";

const AllReservations = ({ handleSeeReservations }) => {

  const { data: reservationData, error, isLoading } = useGetReservationsQuery();
  console.log(reservationData)
  
  const [fromDate, setFromDate] = useState(getCurrentDate());
  const [toDate, setToDate] = useState(getCurrentDate());
  const [currentPage, setCurrentPage] = useState(1); // State to track the current page
  const reservationsPerPage = 9; // Number of reservations to show per page

  const totalReservations = notifications.length; // Example total number of reservations
  const totalPages = Math.ceil(totalReservations / reservationsPerPage); // Total number of pages

  // Dummy array to simulate reservations
  const reservations = notifications;

  const handleFromDate = (date) => {
    setFromDate(date);
  };

  const handleToDate = (date) => {
    setToDate(date);
  };

  const customStyles = {
    control: (provided) => ({
      ...provided,
      height: '34px',
      minHeight: '34px',
      marginTop: '5px',
    }),
  };

  // Get current reservations for the page
  const indexOfLastReservation = currentPage * reservationsPerPage;
  const indexOfFirstReservation = indexOfLastReservation - reservationsPerPage;
  const currentReservations = reservations.slice(indexOfFirstReservation, indexOfLastReservation);

  // Pagination controls
  const handleNextPage = () => {
    if (currentPage < totalPages) {
      setCurrentPage(prev => prev + 1);
    }
  };

  const handlePreviousPage = () => {
    if (currentPage > 1) {
      setCurrentPage(prev => prev - 1);
    }
  };

  if(isLoading){
    <h1>is loading</h1>
  }
  return (
    <div className="flex justify-center mx-44 mt-10 mb-14 ">
      <div className="bg-white rounded-xl h-full w-[90%]">
        <div className="flex justify-start m-6 text-md font-[600] text-red-800 hover:underline hover:cursor-pointer" onClick={handleSeeReservations}>
          &lt; Back
        </div>
        <div className="flex justify-start mx-10 mb-2">
          <div className="flex justify-evenly ">
            <div className="m-8 flex flex-col ">
              <div className="text-red-800 font-bold">From</div>
              <div className="z-20 -mt-8">
                <BasicDatePicker date={fromDate} setDate={handleFromDate} />
              </div>
            </div>
            <div className="m-8 flex flex-col">
              <div className="text-red-800 font-bold">To</div>
              <div className="z-20 -mt-8">
                <BasicDatePicker date={toDate} setDate={handleToDate} />
              </div>
            </div>
            <div className="m-8 flex flex-col">
              <div className="text-red-800 font-bold">Status</div>
              <div className="w-40 z-20">
                <Select options={resevationsDropdownOptions} styles={customStyles} />
              </div>
            </div>
          </div>
        </div>
        <div className="mx-10 flex flex-wrap justify-start my-7 -mt-2">
          {currentReservations.map((reservation, index) => (
            <div key={index} className="">
              <ReservationCard name={reservation.name}  date={reservation.date} month={reservation.month} table={reservation.table} persons={reservation.persons} time={reservation.time}/>
            </div>
          ))}
        </div>

        {/* Pagination Controls */}
        <div className="flex justify-between items-center mx-10 mb-6">
          <button
            className={`bg-gray-300 px-4 py-2 rounded ${currentPage === 1 ? "opacity-50 cursor-not-allowed" : ""}`}
            onClick={handlePreviousPage}
            disabled={currentPage === 1}
          >
            Previous
          </button>
          <span className="text-lg">
            Page {currentPage} of {totalPages}
          </span>
          <button
            className={`bg-gray-300 px-4 py-2 rounded ${currentPage === totalPages ? "opacity-50 cursor-not-allowed" : ""}`}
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
