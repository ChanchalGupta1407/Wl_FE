import * as React from "react";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import Paper from "@mui/material/Paper";
import { Box } from "@mui/material";
import { tableReservations } from "./../assets/dummydata";

function createData(table, seatCount, isReserved, peopleCount) {
  return { table, seatCount, isReserved, peopleCount };
}

const SittingChart = ({ checked }) => {
  const rowData = tableReservations
    .filter((table) => !checked || table.isReserved === false)
    .map((table) => {
      return createData(
        table.tableNumber,
        table.seatingCapacity,
        table.isReserved,
        table.peopleCount
      );
    });

  return (
    <TableContainer component={Paper} sx={{ maxHeight: 400, overflow: "auto" }}>
      <Table sx={{ minWidth: 300, maxWidth:500 }} aria-label="simple table">
        <TableHead>
          <TableRow>
            <TableCell align="center">Table</TableCell>
            <TableCell align="center">Availability</TableCell>
            <TableCell align="center">Seat Count</TableCell>
            <TableCell align="center">Seat Reserved</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {rowData.map((row) => (
            <TableRow
              key={row.table}
              sx={{ "&:last-child td, &:last-child th": { border: 0 } }}
            >
              <TableCell component="th" scope="row" align="center">
                {row.table}
              </TableCell>
              <TableCell align="center">
                <Box
                  component="span"
                  sx={{
                    display: "inline-block",
                    width: 14,
                    height: 14,
                    borderRadius: "50%",
                    bgcolor: row.isReserved ? "red" : "green",
                    mr: 1,
                  }}
                />
              </TableCell>
              <TableCell align="center">{row.seatCount}</TableCell>
              <TableCell align="center">{row.peopleCount}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
};
export default SittingChart;
