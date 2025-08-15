import { useState } from "react";
import SittingChart from "../Tables/Table";
import TableDropDown from "../Tables/TableDropdown";
import "primereact/resources/primereact.min.css";
import AvailableCheckbox from "../Tables/AvailableTableCheckbox";
import { FaMap } from "react-icons/fa6";

const OverlaySeatMap = ({ onClose }) => {
  const [checked, setChecked] = useState(false);
  const [selectedTable, setSelectedTable] = useState(null);

  const handleSelectedTable = (table) => {
    setSelectedTable(table);
  };

  const handleAvailableCheck = () => {
    setChecked(!checked);
  };
  return (
    <div className="inset-0 fixed bg-[#121112db] bg-opacity-40 z-40 flex items-center justify-center">
      <div className="bg-white p-6 rounded shadow-lg max-w-xl w-full ">
        <h2 className="text-2xl md:text-3xl font-bold text-restaurant-blue mb-4 border-b pb-6 border-gray-200 flex items-center ">
          <FaMap className="h-6 w-6 mr-2 text-restaurant-green" />
          Seat Map
        </h2>
        <div className="flex justify-between my-4">
          <div className="flex align-middle">
            <TableDropDown
              handleSelectedTable={handleSelectedTable}
              selectedTable={selectedTable}
            />
          </div>
          <div className="flex items-center gap-1">
            <AvailableCheckbox
              checked={checked}
              checkHandler={handleAvailableCheck}
            />
            {""}
          <p className="text-sm">  See only Available</p>
          </div>
        </div>
        <div className="">
          <SittingChart checked={checked} selectedTable={selectedTable} />
        </div>
        <div className="mt-6 flex justify-end">
          <button
            onClick={onClose}
            className="button text-white bg-primary font-bold py-2 px-4 rounded"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default OverlaySeatMap;
