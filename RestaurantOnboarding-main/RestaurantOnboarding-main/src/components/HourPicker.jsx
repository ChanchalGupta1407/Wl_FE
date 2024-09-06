import { TimePicker } from '@hilla/react-components/TimePicker.js';

const HourPicker = ({label}) => {
  return (
    <TimePicker label={label} value="00:00" />
  );
}
export default HourPicker;