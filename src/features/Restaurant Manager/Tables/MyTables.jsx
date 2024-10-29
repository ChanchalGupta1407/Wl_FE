import React, { useState } from "react";
import CreateIcon from "@material-ui/icons/Create";
import {
    Box, Button, createTheme, Snackbar, Table,
    TableBody, TableCell, TableHead, TableRow,
    ThemeProvider
} from "@material-ui/core";
import DeleteOutlineIcon from "@material-ui/icons/DeleteOutline";
import AddBoxIcon from "@material-ui/icons/AddBox";
import DoneIcon from "@material-ui/icons/Done";
import ClearIcon from "@material-ui/icons/Clear";
import Alert from "@material-ui/lab/Alert";
import Dialog from "@material-ui/core/Dialog";
import DialogActions from "@material-ui/core/DialogActions";
import DialogContent from "@material-ui/core/DialogContent";
import DialogContentText from "@material-ui/core/DialogContentText";
import DialogTitle from "@material-ui/core/DialogTitle";
import { useTheme } from "@emotion/react";

const theme = createTheme();

export function TableDemo() {
    const theme = useTheme();
    const [rows, setRows] = useState([{ tableNo: 1, seatCount: "4" }]);
    const [open, setOpen] = useState(false);
    const [isEdit, setEdit] = useState(false);
    const [disable, setDisable] = useState(true);
    const [showConfirm, setShowConfirm] = useState(false);
    const [deleteIndex, setDeleteIndex] = useState(null);
    const [error, setError] = useState('');
    const [savedRows, setSavedRows] = useState([]);

    const handleClose = (event, reason) => {
        if (reason === "clickaway") return;
        setOpen(false);
    };

    const handleAdd = () => {
        setRows([...rows, { tableNo: rows.length + 1, seatCount: "" }]);
        setEdit(true);
    };

    const handleEdit = () => {
        setEdit(!isEdit);
    };

    const handleSave = () => {
        setEdit(false);
        setDisable(true);
        setOpen(true);
        setSavedRows([...rows]);
    };

    const handleInputChange = (e, index) => {
        setDisable(false);
        const { name, value } = e.target;
        const list = [...rows];
        list[index][name] = value;
        setRows(list);
    };

    const handleConfirm = (index) => {
        setShowConfirm(true);
        setDeleteIndex(index);
    };

    const handleRemoveClick = () => {
        setDisable(false);
        const list = [...rows];
        list.splice(deleteIndex, 1);
        setRows(list);
        setShowConfirm(false);
        setDeleteIndex(null);
    };

    const handleNo = () => {
        setShowConfirm(false);
        setDeleteIndex(null);
    };

    return (
        <Box className="max-w-4xl mx-auto my-10 p-6 bg-white shadow-lg rounded-lg">
            <Snackbar
                open={open}
                autoHideDuration={2000}
                onClose={handleClose}
            >
                <Alert onClose={handleClose} severity="success">
                    Changes saved successfully!
                </Alert>
            </Snackbar>

            <div className="flex justify-between items-center mb-6">
                <div>
                    <Button onClick={handleAdd} className="text-lg font-semibold text-teal-500 flex items-center space-x-2">
                        <AddBoxIcon className="text-teal-500" />
                        <span>Add Table</span>
                    </Button>
                    {rows.length > 0 && (
                        <Button
                            disabled={disable}
                            onClick={handleSave}
                            className={`text-lg font-semibold ml-4 flex items-center space-x-2 ${disable ? 'text-gray-400' : 'text-green-500'
                                }`}
                        >
                            <DoneIcon className={disable ? 'text-gray-400' : 'text-green-500'} />
                            <span>Save</span>
                        </Button>
                    )}
                </div>
                <Button onClick={handleEdit} className="text-lg font-semibold text-teal-500 flex items-center space-x-2">
                    <CreateIcon className="text-teal-500" />
                    <span>Edit</span>
                </Button>
            </div>

            <Table className="w-full bg-gray-100 rounded-lg shadow-md overflow-hidden">
                <TableHead>
                    <TableRow className="bg-teal-500 text-white">
                        <TableCell align="center" className="text-white font-semibold p-4">Table Number</TableCell>
                        <TableCell align="center" className="text-white font-semibold p-4">Seat Count</TableCell>
                        <TableCell align="center" className="text-white font-semibold p-4">Actions</TableCell>
                    </TableRow>
                </TableHead>
                <TableBody>
                    {rows.map((row, i) => (
                        <TableRow
                            key={i}
                            className="hover:bg-gray-50 transition duration-200 border-b border-gray-200"
                        >
                            <TableCell className="p-4 text-center" align="center">
                                {error && <div className="text-red-500">{error}</div>}
                                {isEdit ? (
                                    <input
                                        value={row.tableNo}
                                        name="tableNo"
                                        onChange={(e) => handleInputChange(e, i)}
                                        className="w-full p-2 rounded border border-gray-300 focus:ring-2 focus:ring-teal-500"
                                    />
                                ) : (
                                    row.tableNo
                                )}
                            </TableCell>
                            <TableCell className="p-4 text-center" align="center">
                                {isEdit ? (
                                    <input
                                        value={row.seatCount}
                                        name="seatCount"
                                        onChange={(e) => handleInputChange(e, i)}
                                        className="w-full p-2 rounded border border-gray-300 focus:ring-2 focus:ring-teal-500"
                                    />
                                ) : (
                                    row.seatCount
                                )}
                            </TableCell>
                            <TableCell className="p-4 text-center" align="center">
                                <Button onClick={() => handleConfirm(i)} className="text-red-500 hover:text-red-700">
                                    {isEdit ? <ClearIcon /> : <DeleteOutlineIcon />}
                                </Button>
                            </TableCell>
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
                <DialogTitle id="alert-dialog-title" className="text-lg font-semibold">
                    Confirm Delete
                </DialogTitle>
                <DialogContent>
                    <DialogContentText id="alert-dialog-description">
                        Are you sure you want to delete this table?
                    </DialogContentText>
                </DialogContent>
                <DialogActions>
                    <Button onClick={handleRemoveClick} color="primary" autoFocus className="text-blue-500">
                        Yes
                    </Button>
                    <Button onClick={handleNo} color="primary" className="text-blue-500">
                        No
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
}

const MyTables = () => (
    <ThemeProvider theme={theme}>
        <TableDemo />
    </ThemeProvider>
);

export default MyTables;
