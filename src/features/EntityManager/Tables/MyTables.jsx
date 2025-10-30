import { useEffect, useState } from 'react';
import CreateIcon from '@material-ui/icons/Create';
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
  CircularProgress,
} from '@material-ui/core';
import DeleteOutlineIcon from '@material-ui/icons/DeleteOutline';
import AddBoxIcon from '@material-ui/icons/AddBox';
import DoneIcon from '@material-ui/icons/Done';
import DoneOutlinedIcon from '@mui/icons-material/DoneOutlined';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import WarningIcon from '@mui/icons-material/Warning';
import InfoIcon from '@mui/icons-material/Info';
import Tooltip from '@mui/material/Tooltip';
import CloseIcon from '@mui/icons-material/Close';
import Dialog from '@material-ui/core/Dialog';
import DialogActions from '@material-ui/core/DialogActions';
import DialogContent from '@material-ui/core/DialogContent';
import DialogContentText from '@material-ui/core/DialogContentText';
import DialogTitle from '@material-ui/core/DialogTitle';
import Typography from '@mui/material/Typography';
import { useTheme } from '@emotion/react';
import { FiPlus, FiSave, FiAlertTriangle } from 'react-icons/fi';
import { LuPencil, LuTrash2, LuInfo, LuCheck } from 'react-icons/lu';
import { RxCross2 } from 'react-icons/rx';
import { useSelector } from 'react-redux';

import {
  useGetTablesQuery,
  useGetTablesForEntityQuery,
  useSaveTablesMutation,
  useEditTableMutation,
  useDeleteTableMutation,
} from '@/store/services/entityManagerApi';
import { getCurrentUser } from '../../../utils/helperFunctions';
import DashboardHeader from '../../../components/DashboardHeader';
import toastService from '../../../utils/toastService';

const theme = createTheme();
export function TableDemo() {
  const theme = useTheme();
  const currentUser = useSelector((state) => state.auth.user) || getCurrentUser();
  const entityId = currentUser?.entity_id;
  const {
    data: tableData,
    refetch,
    isLoading,
    error,
  } = useGetTablesForEntityQuery(entityId, {
    skip: !entityId, // Skip the query if entityId is not available
  });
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
  const [apiError, setApiError] = useState(null);

  const tableList = tableData?.data || [];

  // Handle API errors
  useEffect(() => {
    if (error) {
      console.error('Error fetching tables:', error);
      setApiError('Failed to load tables. Please try again.');
      if (error.status === 401) {
        toastService.error('Your session has expired. Please log in again.');
      }
    } else {
      setApiError(null);
    }
  }, [error]);

  useEffect(() => {
    if (!tableList) return;

    const seen = new Set();
    const unique = [];
    for (const t of tableList) {
      const key = t._id ? String(t._id) : `${String(t.table_no)}::${String(t.occupancy)}`;
      if (!seen.has(key)) {
        seen.add(key);
        unique.push(t);
      }
    }

    const sameLength = unique.length === rows.length;
    const sameContent =
      sameLength &&
      unique.every((u, i) => {
        const r = rows[i];
        if (!r) return false;
        if (u._id && r._id) return String(u._id) === String(r._id);
        return u.table_no === r.table_no && String(u.occupancy) === String(r.occupancy);
      });

    if (!sameContent) {
      setRows(unique);
      setNewTables((prevNew) =>
        prevNew.filter((nt) => !unique.some((u) => String(u.table_no) === String(nt.table_no))),
      );
      setEditableRowIndex(null);
    }
  }, [tableList]);

  const handleAdd = () => {
    const lastRow = rows.length ? rows[rows.length - 1] : null;
    if (lastRow && !lastRow._id && (!lastRow.table_no || !lastRow.occupancy)) {
      toastService.warning('Please complete the existing empty table before adding a new one.');
      return;
    }

    const tmpId = `tmp-${Date.now()}-${Math.floor(Math.random() * 10000)}`;
    const newTable = { __tmpId: tmpId, table_no: '', occupancy: '' };

    setRows((prev) => {
      const newArr = [...prev, newTable];
      setEditableRowIndex(newArr.length - 1);
      return newArr;
    });

    setNewTables((prev) => [...prev, newTable]);
    setEdit(true);
    setShowActions(false);
    setDisable(false);
  };

  const handleEdit = () => {
    setShowActions(!showActions);
    setEditableRowIndex(null);
  };

  const handleSave = async () => {
    // Validation check to ensure no table has empty fields
    const hasEmptyFields = rows.some((row) => !row.table_no || !row.occupancy);

    if (hasEmptyFields) {
      toastService.warning('All tables must have a table number and occupancy before saving.');
      return;
    }

    if (!currentUser?.entity_id) {
      toastService.error('No entity associated with this user. Please contact support.');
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
      toastService.error(
        'Error: Duplicate table number detected within new entries. Please ensure each new table number is unique.',
      );
      setRows(tableList);
      setNewTables([]);
      return;
    }

    // check within existing Table
    const existingTableNumbers = new Set(tableList.map((row) => String(row.table_no)));
    const hasDuplicateInTableList = formattedTables.some((table) =>
      existingTableNumbers.has(String(table.table_no)),
    );

    if (hasDuplicateInTableList) {
      toastService.error(
        'Error: Duplicate table number detected with existing tables. Please enter a unique table number.',
      );
      return;
    }

    // If no duplicates, proceed to save
    try {
      const result = await saveTables({ tables: formattedTables, entity_id: entityId }).unwrap();

      toastService.success('Tables saved successfully!');
      setNewTables([]);
      refetch();
    } catch (error) {
      console.error('Error saving tables:', error);
      const errorMessage = error?.data?.message || 'Failed to save tables. Please try again.';
      toastService.error(errorMessage);
    }
  };

  const handleInputChange = (e, index) => {
    const { name, value } = e.target;
    setRows((prevRows) => {
      const nextRows = prevRows.map((r, i) =>
        i === index ? { ...r, [name]: name === 'table_no' ? value.toUpperCase() : value } : r,
      );
      return nextRows;
    });

    const row = rows[index];
    const tmpId = row && row.__tmpId;
    if (tmpId) {
      setNewTables((prevNew) =>
        prevNew.map((t) =>
          t.__tmpId === tmpId
            ? { ...t, [name]: name === 'table_no' ? value.toUpperCase() : value }
            : t,
        ),
      );
    }

    if (name === 'table_no') {
      const up = value.toUpperCase();
      if (up.length > 2) {
        const tableNoPattern = /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d]{2,3}$/;
        if (!tableNoPattern.test(up)) {
          toastService.warning(
            'Table number must contain at least one letter, one digit, and be up to 3 alphanumeric characters only.',
          );
          return;
        }
      }
      if (!showActions) setDisable(false);
      return;
    }

    if (name === 'occupancy') {
      const trimmed = value;
      if (trimmed !== '' && trimmed.length > 2) {
        toastService.warning('Seat count must be an even number (2,4,6,8 ...) up to 2 digits.');
        return;
      }
      const seatCount = trimmed === '' ? '' : parseInt(trimmed, 10);
      if (trimmed !== '' && (isNaN(seatCount) || seatCount % 2 !== 0 || seatCount === 0)) {
        toastService.warning('Seat count must be an even number (2,4,6,8 ...).');
        return;
      }
      if (!showActions) setDisable(false);
      return;
    }

    if (!showActions) setDisable(false);
  };

  const handleDelete = async (index) => {
    try {
      const rowToDelete = rows[index];
      if (rowToDelete && rowToDelete._id) {
        await deleteTable(rowToDelete._id).unwrap();
        const updatedRows = rows.filter((_, i) => i !== index);
        setRows(updatedRows);
        toastService.success('Table deleted successfully');
      } else {
        // For newly added rows that haven't been saved yet
        const updatedRows = rows.filter((_, i) => i !== index);
        setRows(updatedRows);
        if (rowToDelete && rowToDelete.__tmpId) {
          setNewTables((prev) => prev.filter((nt) => nt.__tmpId !== rowToDelete.__tmpId));
        }
      }
      setShowConfirm(false);
    } catch (error) {
      console.error('Error deleting table:', error);
      const errorMessage = error?.data?.message || 'Failed to delete table. Please try again.';
      toastService.error(errorMessage);
    }
  };

  const handleEditRow = (index) => {
    if (rows[index] && rows[index]._id) {
      setEditRow((prev) => !prev);
      setEditableRowIndex(index);
    } else {
      console.error('Invalid row data at index:', index);
      if (rows[index] && !rows[index]._id) {
        setEditableRowIndex(index);
      }
    }
  };

  const handleSaveRow = async (index) => {
    if (!rows[index] || !rows[index]._id) {
      console.error('Invalid row data at index:', index);
      toastService.error('Invalid table data. Please refresh and try again.');
      return;
    }

    const { _id, table_no, occupancy } = rows[index];

    if (!table_no || !occupancy) {
      toastService.error('Table number and occupancy are required');
      return;
    }

    // Create a copy of table numbers for validation
    const otherTables = rows.filter((_, i) => i !== index);
    const existingTableNumbers = new Set(
      otherTables.map((row) => String(row.table_no).trim().toLowerCase()),
    );
    const isDuplicate = existingTableNumbers.has(String(table_no).trim().toLowerCase());

    if (isDuplicate) {
      toastService.error('Please enter a unique table number.');
      return;
    }

    try {
      await editTable({ id: _id, table_no, occupancy }).unwrap();
      toastService.success('Row updated successfully!');
      setEditableRowIndex(null);
      refetch();
      setEditRow((prev) => !prev);
      setShowActions(false);
    } catch (error) {
      toastService.error('Failed to update row.');
    }
  };

  const handleConfirm = (index) => {
    setShowConfirm(true);
    setDeleteIndex(index);
  };

  const handleRemoveClick = async () => {
    if (deleteIndex !== null) {
      await handleDelete(deleteIndex);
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


              <Button
                onClick={handleAdd}
                variant="contained"
                className="bg-gradient-to-b from-emerald-600 to-emerald-700 hover:from-emerald-700 hover:to-emerald-800 !text-white"
                style={{
                  background: 'linear-gradient(to bottom, #059669, #047857)',
                  boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                }}
              >
                <FiPlus size={18} className="mr-2" color="#fff" /> Add Table
              </Button>


              <div className="flex flex-wrap items-center gap-2">
                {rows.length > 0 && (
                  <Button
                    disabled={disable}
                    onClick={handleSave}
                    className={`text-lg font-semibold ml-4 flex items-center space-x-2 ${disable ? 'text-gray-400' : 'text-green-500'
                      }`}
                  >
                    <FiSave className={disable ? 'text-gray-400 mr-1' : 'text-green-500'} />
                    <span>Save</span>
                  </Button>
                )}
                <Button
                  onClick={handleEdit}
                  variant="outlined"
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
                    <TableHead>
                      <TableRow>
                        <TableCell
                          align="center"
                          className="!text-white bg-gradient-to-b from-emerald-600 to-emerald-700 font-semibold"
                          style={{ color: 'white !important' }}
                        >
                          Table Number
                        </TableCell>
                        <TableCell
                          align="center"
                          className="!text-white bg-gradient-to-b from-emerald-600 to-emerald-700 font-semibold"
                          style={{ color: 'white !important' }}
                        >
                          Seat Count
                        </TableCell>
                        {showActions && (
                          <TableCell
                            align="center"
                            className="!text-white bg-gradient-to-b from-emerald-600 to-emerald-700 font-semibold"
                            style={{ color: 'white !important' }}
                          >
                            Actions
                          </TableCell>
                        )}
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {rows.map((row, index) => (
                        <TableRow
                          key={row._id || row.__tmpId || `new-${index}`}
                          className="bg-gray-100 hover:bg-white"
                        >
                          <TableCell align="center">
                            {editableRowIndex === index ? (
                              <input
                                value={row.table_no}
                                name="table_no"
                                onChange={(e) => handleInputChange(e, index)}
                                className="w-full border border-gray-300 rounded p-2"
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
                                  <LuInfo style={{ color: '#757575' }} />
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
                                  disabled={editableRowIndex !== null && editableRowIndex !== index}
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
                                      editableRowIndex !== null && editableRowIndex !== index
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
              <DialogTitle id="alert-dialog-title" className="flex items-center">
                <Box display="flex" alignItems="center">
                  <WarningIcon style={{ color: '#ff9800', marginRight: '8px' }} />
                  <span>{'Delete Table Confirmation'}</span>
                </Box>
              </DialogTitle>
              <DialogContent>
                <DialogContentText id="alert-dialog-description">
                  <Typography variant="body1" color="textPrimary" style={{ marginBottom: '16px' }}>
                    <strong>Are you sure you want to delete this table?</strong>
                  </Typography>
                  <Typography variant="body2" color="textSecondary">
                    This action cannot be undone. Deleting this table may affect current or future
                    bookings associated with it.
                  </Typography>
                </DialogContentText>
              </DialogContent>
              <DialogActions>
                <Button onClick={handleNo} style={{ color: '#757575' }}>
                  <CloseIcon fontSize="small" style={{ marginRight: '4px' }} />
                  No
                </Button>
                <Button
                  onClick={handleRemoveClick}
                  style={{ backgroundColor: '#d32f2f', color: '#fff' }}
                  autoFocus
                >
                  <DeleteOutlineIcon fontSize="small" style={{ marginRight: '4px' }} />
                  Yes
                </Button>
              </DialogActions>
            </Dialog>
          </div>
        )}
      </div>
    </>
  );
}
