import  { useState } from "react";
import { Dropdown } from 'primereact/dropdown';
import {tableReservations} from "../../../../public/dummydata";
import 'primereact/resources/themes/saga-blue/theme.css';  // or any other theme
import 'primereact/resources/primereact.min.css';
import { useGetTablesQuery } from "../../../services/Restaurant Manager/Tables/apiTables";

 const TableDropDown = () => {
    const { data: seatMapData } = useGetTablesQuery();
    const totalTables = seatMapData && seatMapData.data ? seatMapData.data : [];

    const [selectedTable, setSelectedtable] = useState(null);
    const tables = totalTables.map(table => ({
        name: table.table_no
      }));

    return (
            <Dropdown value={selectedTable} onChange={(e) => setSelectedtable(e.value)} options={tables} optionLabel="name" 
                placeholder="Select a Table"/>
    )
}

export default TableDropDown;