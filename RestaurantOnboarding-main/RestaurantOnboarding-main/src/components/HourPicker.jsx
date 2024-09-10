import { TimePicker } from '@hilla/react-components/TimePicker.js';
import { useState } from 'react';

const HourPicker = ({label, currentTime, timeSetter}) => {
  

  return (
    <TimePicker label={label} value={currentTime} onChange={(event) => timeSetter(event.target.value)}/>
  );
}
export default HourPicker;