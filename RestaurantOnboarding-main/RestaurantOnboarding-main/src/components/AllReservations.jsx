import React, { useState } from "react";
import { getCurrentDate } from "../helperFunctions";
import BasicDatePicker from "./DatePicker";
import Select from 'react-select'
import { resevationsDropdownOptions } from "../../public/dummydata";
import { Height } from "@material-ui/icons";
import ReservationCard from "./ReservationCard";

const AllReservations = ({ handleSeeReservations }) => {
  const [fromDate, setFromDate] = useState(getCurrentDate());
  const [toDate, setToDate] = useState(getCurrentDate());

  const handleFromDate = (date) => {
    setFromDate(date);
  }

  const handleToDate = (date) => {
    setToDate(date);
  }

  const customStyles = {
    control: (provided) => ({
      ...provided,
      height: '34px',
      minHeight: '34px',
      marginTop: '5px',
    }),
  };

  

  return (
    <div className="flex justify-center mx-44 -mt-3 mb-14 ">
      <div className="bg-white rounded-xl">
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
              <Select options={resevationsDropdownOptions}  styles={customStyles} />
            </div>
          </div>
        </div>
      </div>
      <div className="mx-10 flex flex-wrap justify-start my-7 -mt-2">

{Array.from({ length: 20 }).map((_, index) => (
    <div key={index} className="">
      <ReservationCard/>
    </div>
  ))}
      </div>
      </div>
      
    </div>
  );
};

export default AllReservations;
