import * as React from "react";
import Checkbox from "@mui/material/Checkbox";

const AvailableCheckbox = ({ checked, checkHandler }) => {
  const handleChange = (event) => {
    console.log(event.target.checked);
    checkHandler(event.target.checked);
  };

  return (
    <Checkbox
      checked={checked}
      onChange={handleChange}
      inputProps={{ "aria-label": "controlled" }}
    />
  );
};

export default AvailableCheckbox;
