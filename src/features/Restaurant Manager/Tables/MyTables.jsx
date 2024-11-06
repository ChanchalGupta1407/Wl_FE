import { useEffect, useState } from "react";
import CreateIcon from "@material-ui/icons/Create";
import {
  Box,
  Button,
  createTheme,
  Snackbar,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
} from "@material-ui/core";
import DeleteOutlineIcon from "@material-ui/icons/DeleteOutline";
import AddBoxIcon from "@material-ui/icons/AddBox";
import DoneIcon from "@material-ui/icons/Done";
import DoneOutlinedIcon from "@mui/icons-material/DoneOutlined";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import WarningIcon from "@mui/icons-material/Warning";
import InfoIcon from "@mui/icons-material/Info";
import Tooltip from "@mui/material/Tooltip";
import CloseIcon from "@mui/icons-material/Close";
import Alert from "@material-ui/lab/Alert";
import Dialog from "@material-ui/core/Dialog";
import DialogActions from "@material-ui/core/DialogActions";
import DialogContent from "@material-ui/core/DialogContent";
import DialogContentText from "@material-ui/core/DialogContentText";
import DialogTitle from "@material-ui/core/DialogTitle";
import Typography from "@mui/material/Typography";
import { useTheme } from "@emotion/react";
import {
  useGetTablesQuery,
  useSaveTablesMutation,
  useEditTableMutation,
  useDeleteTableMutation,
} from "../../../services/Restaurant Manager/Tables/apiTableManagement";

const theme = createTheme();

export function TableDemo() {
  const theme = useTheme();
  const {
    data: tableData,
    refetch,
    isLoading
  } = useGetTablesQuery();
  const [saveTables] = useSaveTablesMutation();
  const [editTable] = useEditTableMutation();
  const [deleteTable] = useDeleteTableMutation();
  const [rows, setRows] = useState([]);
  const [open, setOpen] = useState(false);
  const [isEdit, setEdit] = useState(false);
  const [disable, setDisable] = useState(true);
  const [showConfirm, setShowConfirm] = useState(false);
  const [deleteIndex, setDeleteIndex] = useState(null);
  const [showActions, setShowActions] = useState(false);
  const [editableRowIndex, setEditableRowIndex] = useState(null);
  const [openSnackbar, setOpenSnackbar] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState("");
  const [snackbarSeverity, setSnackbarSeverity] = useState("success");
  const [editRow, setEditRow] = useState(false);
  const [newTables, setNewTables] = useState([]);

  const tableList = tableData && tableData.data ? tableData.data : [];

  const handleCloseSnackbar = (event, reason) => {
    if (reason === "clickaway") return;
    setOpenSnackbar(false);
  };

  useEffect(() => {
    if (tableData?.data) {
      setRows(tableData.data);
    }
  }, [tableData]);

  const handleAdd = () => {
    const hasEmptyFields = newTables.some(
      (table) => !table.table_no || !table.occupancy
    );

    if (hasEmptyFields) {
      setSnackbarMessage(
        "Please complete the existing empty table before adding a new one."
      );
      setSnackbarSeverity("warning");
      setOpenSnackbar(true);
      return; // Stop the function if there's an empty table
    }

    const newTable = { table_no: "", occupancy: "" };
    setRows([...rows, newTable]);
    setNewTables([...newTables, newTable]);
    setEdit(true);
    setEditableRowIndex(rows.length);
    setShowActions(false);
  };

  const handleEdit = () => {
    setShowActions(!showActions);
    setEditableRowIndex(null);
  };

  const handleSave = async () => {
    // Validation check to ensure no table has empty fields
    const hasEmptyFields = rows.some((row) => !row.table_no || !row.occupancy);

    if (hasEmptyFields) {
      setSnackbarMessage(
        "All tables must have a table number and occupancy before saving."
      );
      setSnackbarSeverity("warning");
      setOpenSnackbar(true);
      return; // Stop the function if there's an empty table
    }

    setEdit(false);
    setDisable(true);
    setOpen(true);
    setEditableRowIndex(null);

    const formattedTables = newTables.map((row) => ({
      table_no: row.table_no,
      occupancy: parseInt(row.occupancy, 10),
    }));

    // check within table entries
    const tableNumbersInNewTables = new Set();
    const hasDuplicateInNewTables = formattedTables.some((table) => {
      if (tableNumbersInNewTables.has(table.table_no)) {
        return true;
      }
      tableNumbersInNewTables.add(table.table_no);
      return false;
    });

    if (hasDuplicateInNewTables) {
      setSnackbarMessage(
        "Error: Duplicate table number detected within new entries. Please ensure each new table number is unique."
      );
      setSnackbarSeverity("error");
      setRows(tableList);
      setNewTables([]);
      setOpenSnackbar(true);
      return;
    }

    // check within existing Table
    const existingTableNumbers = new Set(
      tableList.map((row) => String(row.table_no))
    );
    const hasDuplicateInTableList = formattedTables.some((table) =>
      existingTableNumbers.has(String(table.table_no))
    );

    if (hasDuplicateInTableList) {
      setSnackbarMessage(
        "Error: Duplicate table number detected with existing tables. Please enter a unique table number."
      );
      setSnackbarSeverity("error");
      setOpenSnackbar(true);
      setNewTables([]);
      setRows(tableList);
      return;
    }

    // If no duplicates, proceed to save
    try {
      await saveTables(formattedTables).unwrap();
      setSnackbarMessage("Tables saved successfully!");
      setSnackbarSeverity("success");
      setNewTables([]);
      refetch();
    } catch (error) {
      setSnackbarMessage("Error saving tables. Please try again.");
      setSnackbarSeverity("error");
      refetch();
    } finally {
      setOpenSnackbar(true);
    }
  };

  const handleInputChange = (e, index) => {
    const { name, value } = e.target;

    if (name === "table_no" && value.length > 1) {
      // Allow partial inputs, only validate when 2-3 characters are entered
      if (value.length > 2) {
        const tableNoPattern = /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d]{2,3}$/;

        if (!tableNoPattern.test(value)) {
          setSnackbarMessage(
            "Table number must contain at least one letter, one digit, and be up to 3 alphanumeric characters only."
          );
          setSnackbarSeverity("warning");
          setOpenSnackbar(true);
          return;
        }
      }
    }

    if (name === "occupancy" && value !== "") {
      const seatCount = parseInt(value, 10);
      if (isNaN(seatCount) || seatCount % 2 !== 0) {
        setSnackbarMessage(
          "Seat count must be an even number greater than 0 (e.g., 2, 4, 6, etc.)"
        );
        setSnackbarSeverity("warning");
        setOpenSnackbar(true);
        return;
      }
    }

    if (!showActions) {
      setDisable(false);
    }

    const updatedRows = rows.map((row, i) =>
      i === index ? { ...row, [name]: value } : row
    );
    setRows(updatedRows);
    if (index >= rows.length - newTables.length) {
      const newTableIndex = index - (rows.length - newTables.length);
      const updatedNewTables = newTables.map((table, i) =>
        i === newTableIndex ? { ...table, [name]: value } : table
      );
      setNewTables(updatedNewTables);
    }
  };

  const handleEditRow = (index) => {
    setEditRow(() => !editRow);
    setEditableRowIndex(index);
  };

  const handleSaveRow = async (index) => {
    const { _id, table_no, occupancy } = rows[index];
    const tableNumbersArray = tableList.map((row) => String(row.table_no));
    const indexToRemove = index;
    tableNumbersArray.splice(indexToRemove, 1);
    const existingTableNumbers = new Set(tableNumbersArray);

    const isDuplicate = existingTableNumbers.has(table_no);

    if (isDuplicate) {
      setSnackbarMessage(
        "Error: Duplicate table number detected. Please enter a unique table number."
      );
      setSnackbarSeverity("error");
      setOpenSnackbar(true);
      return;
    }

    try {
      await editTable({ id: _id, table_no, occupancy }).unwrap();
      setOpenSnackbar(true);
      setSnackbarMessage("Row updated successfully!");
      setSnackbarSeverity("success");
      setEditableRowIndex(null);
      refetch();
      setEditRow(() => !editRow);
      setShowActions(!showActions);
    } catch (error) {
      setOpenSnackbar(true);
      setSnackbarMessage("Failed to update row.");
      setSnackbarSeverity("error");
    }
  };

  const handleConfirm = (index) => {
    setShowConfirm(true);
    setDeleteIndex(index);
  };

  const handleRemoveClick = async () => {
    const tableToDelete = rows[deleteIndex];
    setShowConfirm(false);
    setDeleteIndex(null);

    try {
      await deleteTable(tableToDelete._id).unwrap();
      setSnackbarMessage("Table deleted successfully!");
      setSnackbarSeverity("success");

      // Directly refetch data after successful deletion
      refetch();

      if (rows.length === 1) {
        setRows([]); // Clear rows manually if it was the last item
        setShowActions(false);
      }
    } catch (error) {
      setSnackbarMessage("Failed to delete table.");
      setSnackbarSeverity("error");
    } finally {
      setOpenSnackbar(true);
    }
  };

  const handleNo = () => {
    setShowConfirm(false);
    setDeleteIndex(null);
  };

  console.log(rows.length);

  return (
    <>
      {isLoading ? (
        <div className="h-screen w-full flex justify-center items-center">
          <img
            src="https://res.cloudinary.com/dpifecav9/image/upload/v1730179401/loading_eiuxlx.gif"
            alt="Loading"
            className="h-[300px]"
          />
        </div>
      ) : (
        <Box className="max-w-4xl mx-auto my-10 p-6 bg-white shadow-lg rounded-lg">
          <Snackbar
            open={openSnackbar}
            autoHideDuration={2000}
            onClose={handleCloseSnackbar}
          >
            <Alert onClose={handleCloseSnackbar} severity={snackbarSeverity}>
              {snackbarMessage}
            </Alert>
          </Snackbar>

          <div className="flex justify-between items-center mb-6">
            <div>
              <Button
                onClick={handleAdd}
                className="text-lg font-semibold text-teal-500 flex items-center space-x-2"
              >
                <AddBoxIcon className="text-teal-500" />
                <span>Add Table</span>
              </Button>
              {rows.length > 0 && (
                <Button
                  disabled={disable}
                  onClick={handleSave}
                  className={`text-lg font-semibold ml-4 flex items-center space-x-2 ${
                    disable ? "text-gray-400" : "text-green-500"
                  }`}
                >
                  <DoneIcon
                    className={disable ? "text-gray-400" : "text-green-500"}
                  />
                  <span>Save</span>
                </Button>
              )}
            </div>
            <Button
              onClick={handleEdit}
              className="text-lg font-semibold text-teal-500 flex items-center space-x-2"
            >
              <CreateIcon className="text-teal-500" />
              <span>Edit</span>
            </Button>
          </div>

          <Table className="w-full bg-gray-100 rounded-lg shadow-md overflow-hidden">
            <TableHead>
              <TableRow className="bg-teal-500 text-white">
                <TableCell
                  align="center"
                  className="text-white font-semibold p-4"
                >
                  Table Number
                </TableCell>
                <TableCell
                  align="center"
                  className="text-white font-semibold p-4"
                >
                  Seat Count
                </TableCell>
                {showActions && (
                  <TableCell
                    align="center"
                    className="text-white font-semibold p-4"
                  >
                    Actions
                  </TableCell>
                )}
              </TableRow>
            </TableHead>
            <TableBody>
              {rows.map((row, index) => (
                <TableRow
                  key={row._id}
                  className="hover:bg-gray-50 transition duration-200 border-b border-gray-200"
                >
                  <TableCell className="p-4 text-center" align="center">
                    {editableRowIndex === index ? (
                      <input
                        value={row.table_no}
                        name="table_no"
                        onChange={(e) => handleInputChange(e, index)}
                        className="w-full border border-gray-300 rounded p-2 text-transform: uppercase"
                        disabled={editableRowIndex !== index}
                        required
                      />
                    ) : (
                      row.table_no
                    )}
                  </TableCell>
                  <TableCell className="p-4 text-center" align="center">
                    {editableRowIndex === index ? (
                      <div className="flex items-center space-x-2">
                        <input
                          value={row.occupancy}
                          name="occupancy"
                          onChange={(e) => handleInputChange(e, index)}
                          className="w-full border border-gray-300 rounded p-2"
                          disabled={editableRowIndex !== index}
                          type="number"
                          min="2"
                          required
                        />
                        <Tooltip
                          title="Seat count must be an even number greater than 0 (e.g., 2, 4, 6, etc.)"
                          arrow
                        >
                          <InfoIcon style={{ color: "#757575" }} />
                        </Tooltip>
                      </div>
                    ) : (
                      row.occupancy
                    )}
                  </TableCell>
                  {showActions && (
                    <TableCell className="p-4 text-center" align="center">
                      <Button
                        onClick={() => handleConfirm(index)}
                        className="text-red-500"
                        disabled={
                          editableRowIndex !== null &&
                          editableRowIndex !== index
                        }
                      >
                        <DeleteOutlineIcon />
                      </Button>
                      {editableRowIndex === index ? (
                        <Button
                          onClick={() => handleSaveRow(index)}
                          className="text-blue-500"
                        >
                          <DoneOutlinedIcon />
                        </Button>
                      ) : (
                        <Button
                          onClick={() => handleEditRow(index)}
                          className="text-blue-500"
                          disabled={
                            editableRowIndex !== null &&
                            editableRowIndex !== index
                          }
                        >
                          <EditOutlinedIcon />
                        </Button>
                      )}
                    </TableCell>
                  )}
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <Dialog
            open={showConfirm}
            onClose={handleNo}
            aria-labelledby="alert-dialog-title"
            aria-describedby="alert-dialog-description"
          >
            <DialogTitle id="alert-dialog-title" className="flex items-center">
              <Box display="flex" alignItems="center">
                <WarningIcon style={{ color: "#ff9800", marginRight: "8px" }} />
                <span>{"Delete Table Confirmation"}</span>
              </Box>
            </DialogTitle>
            <DialogContent>
              <DialogContentText id="alert-dialog-description">
                <Typography
                  variant="body1"
                  color="textPrimary"
                  style={{ marginBottom: "16px" }}
                >
                  <strong>Are you sure you want to delete this table?</strong>
                </Typography>
                <Typography variant="body2" color="textSecondary">
                  This action cannot be undone. Deleting this table may affect
                  current or future reservations associated with it.
                </Typography>
              </DialogContentText>
            </DialogContent>
            <DialogActions>
              <Button onClick={handleNo} style={{ color: "#757575" }}>
                <CloseIcon fontSize="small" style={{ marginRight: "4px" }} />
                No, Keep Table
              </Button>
              <Button
                onClick={handleRemoveClick}
                style={{ backgroundColor: "#d32f2f", color: "#fff" }}
                autoFocus
              >
                <DeleteOutlineIcon
                  fontSize="small"
                  style={{ marginRight: "4px" }}
                />
                Yes, Delete Table
              </Button>
            </DialogActions>
          </Dialog>
        </Box>
      )}
    </>
  );
}
