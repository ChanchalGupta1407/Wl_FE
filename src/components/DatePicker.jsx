import React, { useState } from "react";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";

const BasicDatePicker = ({ date, setDate }) => {
  return (
    <DatePicker
      selected={date}
      onChange={(date) => setDate(date)}
      className="mt-[38px] p-[5px] rounded-[4px] bg-slate-200"
    />
  );
};
export default BasicDatePicker;
