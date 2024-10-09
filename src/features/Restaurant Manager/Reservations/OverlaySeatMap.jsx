import { useState } from "react";
import SittingChart from "../Tables/Table";
import TableDropDown from "../Tables/TableDropdown";
import "primereact/resources/primereact.min.css";
import AvailableCheckbox from "../Tables/AvailableTableCheckbox";

const OverlaySeatMap = ({ onClose }) => {
  const [checked, setChecked] = useState(false);
  const [selectedTable, setSelectedTable] = useState(null);

  const handleSelectedTable = (table) => {
    setSelectedTable(table);
    console.log("selected table >>>>> ", selectedTable);
  };

  const handleAvailableCheck = () => {
    setChecked(!checked);
  };
  return (
    <div className="inset-0 fixed bg-black bg-opacity-40 z-40 flex items-center justify-center">
      <div className="bg-white p-8 rounded shadow-lg m-6">
        <h2 className="text-2xl font-bold mb-4">Seat Map</h2>
        <div className="flex justify-evenly m-4">
          <div className="flex align-middle">
            <TableDropDown
              handleSelectedTable={handleSelectedTable}
              selectedTable={selectedTable}
            />
          </div>
          <div>
            <AvailableCheckbox
              checked={checked}
              checkHandler={handleAvailableCheck}
            />
            {""}
            See only Available
          </div>
        </div>
        <div className="m-4">
          <SittingChart checked={checked} selectedTable={selectedTable} />
        </div>

        <button
          onClick={onClose}
          className="bg-red-500 hover:bg-red-700 text-white font-bold py-2 px-4 rounded"
        >
          Close
        </button>
      </div>
    </div>
  );
};

export default OverlaySeatMap;
