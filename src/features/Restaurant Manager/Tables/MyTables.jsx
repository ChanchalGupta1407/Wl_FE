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
import Dialog from "@material-ui/core/Dialog";
import DialogActions from "@material-ui/core/DialogActions";
import DialogContent from "@material-ui/core/DialogContent";
import DialogContentText from "@material-ui/core/DialogContentText";
import DialogTitle from "@material-ui/core/DialogTitle";
import Typography from "@mui/material/Typography";
import { useTheme } from "@emotion/react";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { FiPlus, FiSave, FiAlertTriangle } from "react-icons/fi";
import { LuPencil, LuTrash2, LuInfo, LuCheck } from "react-icons/lu";
import { RxCross2 } from "react-icons/rx";

import {
  useGetTablesQuery,
  useSaveTablesMutation,
  useEditTableMutation,
  useDeleteTableMutation,
} from "../../../services/Entity Manager/Tables/apiTableManagement";
import DashboardHeader from "../../../components/DashboardHeader";

const theme = createTheme();

export function TableDemo() {
  const theme = useTheme();
  const { data: tableData, refetch, isLoading } = useGetTablesQuery();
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

  const [editRow, setEditRow] = useState(false);
  const [newTables, setNewTables] = useState([]);

  const tableList = tableData && tableData.data ? tableData.data : [];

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
      toast.warn(
        "Please complete the existing empty table before adding a new one."
      );
      return;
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
      toast.warn(
        "All tables must have a table number and occupancy before saving."
      );
      return;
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
      toast.error(
        "Error: Duplicate table number detected within new entries. Please ensure each new table number is unique."
      );
      setRows(tableList);
      setNewTables([]);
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
      toast.error(
        "Error: Duplicate table number detected with existing tables. Please enter a unique table number."
      );
      setNewTables([]);
      setRows(tableList);
      return;
    }

    // If no duplicates, proceed to save
    try {
      await saveTables(formattedTables).unwrap();
      toast.success("Tables saved successfully!");
      setNewTables([]);
      refetch();
    } catch (error) {
      toast.error("Error saving tables. Please try again.");
      refetch();
    }
  };

  const handleInputChange = (e, index) => {
    const { name, value } = e.target;

    if (name === "table_no" && value.length > 1) {
      // Allow partial inputs, only validate when 2-3 characters are entered
      if (value.length > 2) {
        const tableNoPattern = /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d]{2,3}$/;

        if (!tableNoPattern.test(value)) {
          toast.warn(
            "Table number must contain at least one letter, one digit, and be up to 3 alphanumeric characters only."
          );
          return;
        }
      }
    }

    if (name === "occupancy" && value !== "" && value.length > 1) {
      const seatCount = parseInt(value, 10);
      if (
        isNaN(seatCount) ||
        seatCount % 2 !== 0 ||
        value.length > 2 ||
        seatCount === 0
      ) {
        toast.warn(
          "Seat count must be an even number (2,4,6,8 ...) up to 2 digits."
        );
        return;
      }
    }

    if (!showActions) {
      setDisable(false);
    }

    const updatedRows = rows.map((row, i) =>
      i === index ? { ...row, [name]: value.toUpperCase() } : row
    );
    setRows(updatedRows);
    if (index >= rows.length - newTables.length) {
      const newTableIndex = index - (rows.length - newTables.length);
      const updatedNewTables = newTables.map((table, i) =>
        i === newTableIndex ? { ...table, [name]: value.toUpperCase() } : table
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
      toast.error("Please enter a unique table number.");
      return;
    }

    try {
      await editTable({ id: _id, table_no, occupancy }).unwrap();
      toast.success("Row updated successfully!");
      setEditableRowIndex(null);
      refetch();
      setEditRow(() => !editRow);
      setShowActions(!showActions);
    } catch (error) {
      toast.error("Failed to update row.");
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
      toast.error("Table deleted");
      refetch();

      if (rows.length === 1) {
        setRows([]);
        setShowActions(false);
      }
    } catch (error) {
      toast.error("Failed to delete table.");
    }
  };

  const handleNo = () => {
    setShowConfirm(false);
    setDeleteIndex(null);
  };

  return (
    <>
      <DashboardHeader title="My Tables" />
      <div className="p-2 xl:p-4 ">
        {isLoading ? (
          <div className="h-screen w-full flex justify-center items-center">
            <img
              src="https://res.cloudinary.com/dpifecav9/image/upload/v1730179401/loading_eiuxlx.gif"
              alt="Loading"
            />
          </div>
        ) : (
          <div className="border bg-card text-card-foreground bg-white shadow-lg rounded-lg">
            <div className="flex flex-col md:flex-row items-center md:items-center justify-between border-b px-4 lg:px-6 py-4 bg-gray-50 gap-2">
              <Button onClick={handleAdd} variant="contained" color="success">
                <FiPlus size={18} className="mr-2" /> Add Table
              </Button>
              <div className="flex flex-wrap items-center gap-2">
                {rows.length > 0 && (
                  <Button
                    disabled={disable}
                    onClick={handleSave}
                    className={`text-lg font-semibold ml-4 flex items-center space-x-2 ${
                      disable ? "text-gray-400" : "text-green-500"
                    }`}
                  >
                    <FiSave
                      className={
                        disable ? "text-gray-400 mr-1" : "text-green-500"
                      }
                    />
                    <span>Save</span>
                  </Button>
                )}
                <Button
                  onClick={handleEdit}
                  variant="outline"
                  className="text-lg font-semibold text flex items-center space-x-2"
                >
                  <LuPencil className="text-color  mr-1" />
                  <span>Edit</span>
                </Button>
              </div>
            </div>

            <div className="overflow-x-auto bg-gray-50  ">
              <div className="min-w-full inline-block align-middle">
                <div className="overflow-hidden border rounded-lg">
                  <Table className="min-w-full divide-y divide-gray-200 ">
                    <TableHead className="bg-gray-100 text-nowrap">
                      <TableRow className="background text-white">
                        <TableCell
                          align="center"
                          className="text-white font-semibold"
                        >
                          Table Number
                        </TableCell>
                        <TableCell
                          align="center"
                          className="text-white font-semibold"
                        >
                          Seat Count
                        </TableCell>
                        {showActions && (
                          <TableCell
                            align="center"
                            className="text-white font-semibold "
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
                          className="bg-gray-100 hover:bg-white"
                        >
                          <TableCell align="center">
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
                          <TableCell align="center">
                            {editableRowIndex === index ? (
                              <div className="flex items-center justify-center gap-2">
                                <input
                                  value={row.occupancy}
                                  name="occupancy"
                                  onChange={(e) => handleInputChange(e, index)}
                                  disabled={editableRowIndex !== index}
                                  type="number"
                                  min="2"
                                  required
                                />
                                <Tooltip
                                  title="Seat count must be an even number greater than 0 (e.g., 2, 4, 6, etc.)"
                                  arrow
                                >
                                  <LuInfo style={{ color: "#757575" }} />
                                </Tooltip>
                              </div>
                            ) : (
                              row.occupancy
                            )}
                          </TableCell>
                          {showActions && (
                            <TableCell align="center">
                              <div className="flex justify-center items-center gap-2 ">
                                <Button
                                  onClick={() => handleConfirm(index)}
                                  className="h-8 w-8 hover:bg-red-50"
                                  disabled={
                                    editableRowIndex !== null &&
                                    editableRowIndex !== index
                                  }
                                >
                                  <LuTrash2 className="text-red-500 hover:text-red-600" />
                                </Button>
                                {editableRowIndex === index ? (
                                  <Button
                                    onClick={() => handleSaveRow(index)}
                                    className="h-8 w-8  hover:bg-green-50"
                                  >
                                    <LuCheck className="text-green-500 hover:text-green-600" />
                                  </Button>
                                ) : (
                                  <Button
                                    onClick={() => handleEditRow(index)}
                                    className="h-8 w-8  hover:bg-blue-50"
                                    disabled={
                                      editableRowIndex !== null &&
                                      editableRowIndex !== index
                                    }
                                  >
                                    <LuPencil className="text-blue-500 hover:text-blue-600" />
                                  </Button>
                                )}
                              </div>
                            </TableCell>
                          )}
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </div>
            </div>

            {/* Confirmation Dialog */}
            <Dialog
              open={showConfirm}
              onClose={handleNo}
              aria-labelledby="alert-dialog-title"
              aria-describedby="alert-dialog-description"
            >
              <DialogTitle
                id="alert-dialog-title"
                className="flex items-center"
              >
                <Box display="flex" alignItems="center">
                  <WarningIcon
                    style={{ color: "#ff9800", marginRight: "8px" }}
                  />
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
                    current or future bookings associated with it.
                  </Typography>
                </DialogContentText>
              </DialogContent>
              <DialogActions>
                <Button onClick={handleNo} style={{ color: "#757575" }}>
                  <CloseIcon fontSize="small" style={{ marginRight: "4px" }} />
                  No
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
                  Yes
                </Button>
              </DialogActions>
            </Dialog>
            <ToastContainer />
          </div>
        )}
      </div>
    </>
  );
}
