import  { useState } from "react";
import { Dropdown } from 'primereact/dropdown';
import {tableReservations} from "./../assets/dummydata"

 const TableDropDown = () => {
    const [selectedTable, setSelectedtable] = useState(null);
    const tables = tableReservations.map(table => ({
        name: table.tableNumber
      }));

    return (
        <div className="card flex justify-content-center">
            <Dropdown value={selectedTable} onChange={(e) => setSelectedtable(e.value)} options={tables} optionLabel="name" 
                placeholder="Select a Table" className="w-full md:w-14rem" />
        </div>
    )
}

export default TableDropDown;