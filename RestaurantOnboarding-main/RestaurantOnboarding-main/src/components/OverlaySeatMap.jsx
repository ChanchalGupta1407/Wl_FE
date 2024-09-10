import SittingChart from "./Table";
import TableDropDown from "./TableDropdown";
import 'primereact/resources/primereact.min.css';


const OverlaySeatMap = ({ onClose, }) => {
  const [checked, setChecked] = useState(true); 

  
  const handleAvailableCheck = (ifCheck) => {
    setChecked(!checked);
  }
  return (
    <div className="absolute inset-0 bg-black bg-opacity-50 z-20 flex items-center justify-center">
      <div className="bg-white p-8 rounded shadow-lg">
        <h2 className="text-2xl font-bold mb-4">Seat Map</h2>
        <div className="flex justify-evenly m-4">
          <TableDropDown/>
        </div>
        <div className="m-4">
            <SittingChart/>
        </div>
      
        <button onClick={onClose} className="bg-red-500 hover:bg-red-700 text-white font-bold py-2 px-4 rounded">
          Close
        </button>
      </div>
    </div>
  );
};

export default OverlaySeatMap;