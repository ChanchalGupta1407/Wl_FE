import * as React from 'react';
import Checkbox from '@mui/material/Checkbox';

 const AvailableCheckbox = ({setAvailableCheck}) => {
  const handleChange = (event) => {
    setAvailableCheck(event.target.checked);
  };

  return (
    <Checkbox
      checked={checked}
      onChange={handleChange}
      inputProps={{ 'aria-label': 'controlled' }}
    />
  );
}

export default AvailableCheckbox;