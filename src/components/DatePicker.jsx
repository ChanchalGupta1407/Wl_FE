import React, { useState } from "react";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";


 const BasicDatePicker = ({date, setDate, placeholderText}) => {
  return (
      <DatePicker selected={date} onChange={(date) => setDate(date)} className="mx-2 my-1 lg:my-0 p-[5px] w-72 md:w-4/5 lg:w-11/12  rounded-[4px] bg-slate-200" placeholderText={placeholderText} />
  );
}
export default BasicDatePicker;

