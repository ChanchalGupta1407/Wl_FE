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
import { makeStyles } from "@material-ui/core/styles";
import Alert from "@material-ui/lab/Alert";
import Dialog from "@material-ui/core/Dialog";
import DialogActions from "@material-ui/core/DialogActions";
import DialogContent from "@material-ui/core/DialogContent";
import DialogContentText from "@material-ui/core/DialogContentText";
import DialogTitle from "@material-ui/core/DialogTitle";
import { useTheme } from "@emotion/react";


// Creating styles
const theme = createTheme();

const useStyles = makeStyles((theme) => ({
    root: {
        "& > *": {
            borderBottom: "unset",
        },
    },
    table: {
        minWidth: 650,
        border: "2px double gray",
        marginTop: "20px",
        width: "100%",
        [theme.breakpoints.up('sm')]: {
            width: "90%",
        },
        [theme.breakpoints.up('md')]: {
            width: "80%",
        },
        [theme.breakpoints.up('lg')]: {
            width: "70%",
        },
        [theme.breakpoints.up('xl')]: {
            width: "60%",
        },
    },
    snackbar: {
        bottom: "104px",
    },
    input: {
        width: '100%',
        padding: '8px',
        margin: '4px 0',
        borderRadius: '4px',
        border: '1px solid #ccc',
    },
    actionButton: {
        marginLeft: '10px',
    },
    navText: {
        fontWeight: "bold",
    },
    firstRow: {
        backgroundColor: "rgb(127, 29, 29)",
        color: "white",
    },
    firstRowCell: {
        color: "white",
    },
    saveIconAbled: {
        color: "rgb(102, 204, 0)",
        fontSize: "27px"
    },
    saveIconDisabled: {
        color: "rgb(224, 224, 224)",
        fontSize: "27px"
    }
}));

export function TableDemo() {
    const theme = useTheme();
    const classes = useStyles(theme);
    const [rows, setRows] = useState([{ tableNo: 1, seatCount: "4 " }]);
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

        setSavedRows([...rows]); // Use spread operator to create a copy

    // **Optional: Log the saved data to the console**
    console.log("Saved Data:", rows);
    };

    const handleInputChange = (e, index) => {
        setDisable(false);

        // const regex = /^-?\d*$/;

        // if (regex.test(newValue)) {
        //     setError(''); // Clear error message if input is valid
        // } else {
        //     setError('Only numbers allowed'); // Set error message if input is invalid
        // }
        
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
        <Box margin={1}>
            <Snackbar
                open={open}
                autoHideDuration={2000}
                onClose={handleClose}
                className={classes.snackbar}
            >
                <Alert onClose={handleClose} severity="success">
                    Changes saved successfully!
                </Alert>
            </Snackbar>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
                <div>
                    <Button onClick={handleAdd} className={classes.navText}>
                        <AddBoxIcon style={{ color: "rgb(127, 29, 29)" }}/>
                        Add a table
                    </Button>
                    {rows.length > 0 && (
                        <Button
                            disabled={disable}
                            onClick={handleSave}
                            className={classes.navText}
                        >
                            <DoneIcon className={disable ? classes.saveIconDisabled : classes.saveIconAbled}/>
                            Save
                        </Button>
                    )}
                </div>
                <Button onClick={handleEdit} className={classes.navText} >
                    <CreateIcon style={{ color: "rgb(127, 29, 29)" }}/>
                    Edit
                </Button>
            </div>

            <Table className={classes.table} size="small" aria-label="a dense table">
                <TableHead>
                    <TableRow className={ classes.firstRow}>
                    <TableCell className={classes.firstRowCell} align="center">Table Number</TableCell>
        <TableCell className={classes.firstRowCell} align="center">Seat Count</TableCell>
        <TableCell className={classes.firstRowCell} align="center">Actions</TableCell>
                    </TableRow>
                </TableHead>
                <TableBody>
                    {rows.map((row, i) => (
                        <TableRow key={i}>
                            <TableCell padding="5px" align="center">
                            {error && <div style={{ color: 'red' }}>{error}</div>}
                                {isEdit ? (
                                    <input
                                        value={row.tableNo}
                                        name="tableNo"
                                        onChange={(e) => handleInputChange(e, i)}
                                        className={classes.input}
                                    />
                                ) : (
                                    row.tableNo
                                )}
                            </TableCell>
                            <TableCell padding="5px" align="center">
                                {isEdit ? (
                                    <input
                                        value={row.seatCount}
                                        name="seatCount"
                                        onChange={(e) => handleInputChange(e, i)}
                                        className={classes.input}
                                    />
                                ) : (
                                    row.seatCount
                                )}
                            </TableCell>
                            <TableCell padding="5px" align="center">
                                <Button
                                    className={classes.navText}
                                    onClick={() => handleConfirm(i)}
                                >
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
                <DialogTitle id="alert-dialog-title">{"Confirm Delete"}</DialogTitle>
                <DialogContent>
                    <DialogContentText id="alert-dialog-description">
                        Are you sure you want to delete this table?
                    </DialogContentText>
                </DialogContent>
                <DialogActions>
                    <Button onClick={handleRemoveClick} color="primary" autoFocus>
                        Yes
                    </Button>
                    <Button onClick={handleNo} color="primary">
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
