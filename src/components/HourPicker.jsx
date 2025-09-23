import { TimePicker } from '@hilla/react-components/TimePicker.js';
import { useState } from 'react';

const HourPicker = ({ label, currentTime, timeSetter }) => {
  return (
    <TimePicker
      label={label}
      value={currentTime}
      className="w-full"
      onChange={(event) => timeSetter(event.target.value)}
    />
  );
};
export default HourPicker;
