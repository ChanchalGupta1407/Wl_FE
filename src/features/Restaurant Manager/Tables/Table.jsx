import * as React from "react";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import Paper from "@mui/material/Paper";
import { Box } from "@mui/material";
import { useGetTablesForRestaurantQuery } from "../../../services/Restaurant Manager/Tables/apiTables";

// Utility function to create data structure
function createData(table_no, occupancy, isAvailable) {
  return { table_no, occupancy, isAvailable };
}

const SittingChart = ({ checked, selectedTable }) => {
  // fetching data using RTX Query
  const { data: seatMapData } = useGetTablesForRestaurantQuery();

  // extracting table data from API response
  const totalTables = seatMapData && seatMapData.data ? seatMapData.data : [];
  console.log(totalTables);

  console.log("seleted table from tables.jsx >>> ", selectedTable);

  // Filter and map tables data into row data for the table
  const rowData = totalTables
    .filter((table) => (checked ? table.isAvailable === true : true))
    .filter((table) =>
      selectedTable ? table.table_no === selectedTable : true
    )
    .map((table) => {
      return createData(table.table_no, table.occupancy, table.isAvailable);
    });

  return (
    <TableContainer component={Paper} sx={{ maxHeight: 400, overflow: "auto" }}>
      <Table sx={{ minWidth: 300, maxWidth: 500 }} aria-label="simple table">
        <TableHead>
          <TableRow>
            <TableCell align="center">Table</TableCell>
            <TableCell align="center">Availability</TableCell>
            <TableCell align="center">Seat Count</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {rowData.map((row) => (
            <TableRow
              key={row.table_no}
              sx={{ "&:last-child td, &:last-child th": { border: 0 } }}
            >
              <TableCell component="th" scope="row" align="center">
                {row.table_no}
              </TableCell>
              <TableCell align="center">
                <Box
                  component="span"
                  sx={{
                    display: "inline-block",
                    width: 14,
                    height: 14,
                    borderRadius: "50%",
                    bgcolor: row.isAvailable ? "green" : "red",
                    mr: 1,
                  }}
                />
              </TableCell>
              <TableCell align="center">{row.occupancy}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
};
export default SittingChart;
