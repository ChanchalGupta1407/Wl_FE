import React, { useState } from "react";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";


 const BasicDatePicker = ({date, setDate, placeholderText}) => {
  return (
      <DatePicker selected={date} onChange={(date) => setDate(date)} className="mx-2 my-1 lg:my-0 p-[5px] w-full rounded-[4px] bg-slate-200" placeholderText={placeholderText} />
  );
}
export default BasicDatePicker;

