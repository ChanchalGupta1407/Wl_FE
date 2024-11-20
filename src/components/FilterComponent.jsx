import React from "react";
import { TextField } from "@mui/material";
import Select from "react-select";
import BasicDatePicker from "./DatePicker";

const FilterComponent = ({ filters, onApply }) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 md:gap-4 lg:grid-cols-4 gap-12 lg:gap-0 mb-2">
      {filters.map((filter, index) => (
        <div key={index}>
          {filter.type === "date" && (
            <BasicDatePicker
              date={filter.value}
              setDate={filter.onChange}
              placeholderText={filter.placeholder}
            />
          )}
          {filter.type === "text" && (
            <TextField
              label={filter.placeholder}
              variant="outlined"
              size="small"
              value={filter.value}
              onChange={(e) => filter.onChange(e.target.value)}
              className="w-3/4"
            />
          )}
          {filter.type === "select" && (
            <Select
              options={filter.options}
              value={filter.value}
              onChange={filter.onChange}
              className="w-3/4"
              placeholder={filter.placeholder}
            />
          )}
        </div>
      ))}
      {onApply && (
        <button
          onClick={onApply}
          className="button w-24 h-10 text-white font-bold mt-0.5 ml-3 py-2 px-4 rounded shadow-md transition-all duration-300 ease-in-out"
        >
          Apply
        </button>
      )}
    </div>
  );
};

export default FilterComponent;
