import { useState } from "react";
import { Dropdown } from "primereact/dropdown";
import { tableBookings } from "../../../../public/dummydata";
import "primereact/resources/themes/saga-blue/theme.css"; // or any other theme
import "primereact/resources/primereact.min.css";
import { useGetTablesForEntityQuery } from "../../../services/Entity Manager/Tables/apiTables";

const TableDropDown = ({ selectedTable, handleSelectedTable }) => {
  const { data: seatMapData } = useGetTablesForEntityQuery();
  const totalTables = seatMapData && seatMapData.data ? seatMapData.data : [];


  // totalTables.push({table_no: });

  const tables = totalTables.map((table) => ({
    name: table.table_no,
  }));

  // Initialize state for the selected table
  const [selectedTableValue, setSelectedTableValue] = useState(selectedTable);

  return (
    <Dropdown
      value={selectedTableValue}
      onChange={(e) => {
        setSelectedTableValue(e.value);
        handleSelectedTable(e.value.name);
      }}
      options={tables}
      optionLabel="name"
      placeholder="Select a Table"
      className="w-full px-0 md:px-4 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-restaurant-green bg-white"
    />
  );
};

export default TableDropDown;
