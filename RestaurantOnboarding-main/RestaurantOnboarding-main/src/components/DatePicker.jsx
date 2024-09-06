import React, { useState } from "react";
import DatePicker from "react-datepicker";

 const BasicDatePicker = () => {
  const [date, setDate] = useState(new Date());
  return (
    <div>
      <DatePicker selected={date} onChange={(date) => setDate(date)} />
    </div>
  );
}
export default BasicDatePicker;