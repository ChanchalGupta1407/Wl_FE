import { useState } from "react";
import { Dropdown } from "primereact/dropdown";
import { tableReservations } from "../../../../public/dummydata";
import "primereact/resources/themes/saga-blue/theme.css"; // or any other theme
import "primereact/resources/primereact.min.css";
import { useGetTablesQuery } from "../../../services/Restaurant Manager/Tables/apiTables";

const TableDropDown = ({handleSelectedTable, selectedTable}) => {
  const { data: seatMapData } = useGetTablesQuery();
  const totalTables = seatMapData && seatMapData.data ? seatMapData.data : [];

  const handleChange = (e) => {
    handleSelectedTable(e.value);
  }

  const tables = totalTables.map((table) => ({
    name: table.table_no,
  }));

  return (
    <Dropdown
      value={selectedTable}
      onChange={(e) => handleChange}
      options={tables}
      optionLabel="name"
      placeholder="Select a Table"
    />
  );
};

export default TableDropDown;
