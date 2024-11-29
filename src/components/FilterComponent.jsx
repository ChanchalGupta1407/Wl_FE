import React from "react";
import { TextField } from "@mui/material";
import Select from "react-select";
import BasicDatePicker from "./DatePicker";

const FilterComponent = ({ filters, onApply }) => {
  return (
    <div className="flex flex-col my-4 md:flex-row md:my-1 md:gap-10">
      {filters.map((filter, index) => (
        <ul className="flex-col" key={index}>
          <li className="">
          {filter.type === "date" && (
            <BasicDatePicker
              date={filter.value}
              setDate={filter.onChange}
              placeholderText={filter.placeholder}
            />
          )}
          </li>
          <li className="py-1 md:py-0" >
          {filter.type === "text" && (
            <TextField
              label={filter.placeholder}
              variant="outlined"
              size="small"
              value={filter.value}
              onChange={(e) => filter.onChange(e.target.value)}
            />
          )}
          </li>
          <li className="">
          {filter.type === "select" && (
            <Select
              options={filter.options}
              value={filter.value}
              onChange={filter.onChange}
              placeholder={filter.placeholder}
              className=""
            />
          )}
          </li>
        </ul>
      ))}
      {onApply && (
        <button
          onClick={onApply}
          className="button w-24 h-10 text-white font-bold mt-0.5 py-2 px-4 rounded shadow-md transition-all duration-300 ease-in-out"
        >
          Apply
        </button>
      )}
    </div>
  );
};

export default FilterComponent;
