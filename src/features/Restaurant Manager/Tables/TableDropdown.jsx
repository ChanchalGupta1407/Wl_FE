import  { useState } from "react";
import { Dropdown } from 'primereact/dropdown';
import {tableReservations} from "../../../../public/dummydata";
import 'primereact/resources/themes/saga-blue/theme.css';  // or any other theme
import 'primereact/resources/primereact.min.css';

 const TableDropDown = () => {
    const [selectedTable, setSelectedtable] = useState(null);
    const tables = tableReservations.map(table => ({
        name: table.tableNumber
      }));

    return (
            <Dropdown value={selectedTable} onChange={(e) => setSelectedtable(e.value)} options={tables} optionLabel="name" 
                placeholder="Select a Table"/>
    )
}

export default TableDropDown;