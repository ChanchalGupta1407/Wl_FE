import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import Icon from '../../../components/Icon/Icon';
import {
  useGetTablesForEntityQuery,
  useSaveTablesMutation,
  useEditTableMutation,
  useDeleteTableMutation,
} from '@/store/services/entityManagerApi';
import Loading from '../../../components/Loading';
import DashboardHeader from '../../../components/DashboardHeader';
import toastService from '../../../utils/toastService';
import { useNavigate } from 'react-router-dom';

export function TableDemo() {
  const currentUser = useSelector((state) => state.auth.user);
  const entityId = currentUser?.entity_id;

  const {
    data: tableData,
    refetch,
    isLoading,
    error,
  } = useGetTablesForEntityQuery(entityId, { skip: !entityId });

  const [saveTables] = useSaveTablesMutation();
  const [editTable] = useEditTableMutation();
  const [deleteTable] = useDeleteTableMutation();

  const [rows, setRows] = useState([]);
  const [disable, setDisable] = useState(true);
  const [showConfirm, setShowConfirm] = useState(false);
  const [deleteIndex, setDeleteIndex] = useState(null);
  const [showActions, setShowActions] = useState(false);
  const [editableRowIndex, setEditableRowIndex] = useState(null);
  const [editRow, setEditRow] = useState(false);
  const [newTables, setNewTables] = useState([]);
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const tableList = tableData?.data || [];

  useEffect(() => {
    if (error) {
      toastService.error('Failed to load tables');
    }
  }, [error]);

  useEffect(() => {
    setRows(tableList);
  }, [tableList]);

  const handleAdd = () => {
    const tmpId = `tmp-${Date.now()}`;
    const newTable = { __tmpId: tmpId, table_no: '', occupancy: '' };
    setRows((prev) => {
      const updated = [...prev, newTable];
      setEditableRowIndex(updated.length - 1);
      return updated;
    });
    setNewTables((prev) => [...prev, newTable]);
    setDisable(false);
  };

  const handleEdit = () => {
    setShowActions(!showActions);
    setEditableRowIndex(null);
  };

  const handleSave = async () => {
    const hasEmptyFields = rows.some((row) => !row.table_no || !row.occupancy);

    if (hasEmptyFields) {
      toastService.warning('All tables must have a table number and occupancy before saving.');
      return;
    }

    const hasOddOccupancy = newTables.some((row) => parseInt(row.occupancy, 10) % 2 !== 0);
    if (hasOddOccupancy) {
      toastService.error('Seat count must be an even number for all tables.');
      return;
    }

    if (!currentUser?.entity_id) {
      toastService.error('No entity associated with this user. Please contact support.');
      return;
    }

    setDisable(true);
    setEditableRowIndex(null);

    const formattedTables = newTables.map((row) => ({
      table_no: row.table_no,
      occupancy: parseInt(row.occupancy, 10),
    }));

    const tableNumbersInNewTables = new Set();
    const hasDuplicateInNewTables = formattedTables.some((table) => {
      if (tableNumbersInNewTables.has(table.table_no)) return true;
      tableNumbersInNewTables.add(table.table_no);
      return false;
    });

    if (hasDuplicateInNewTables) {
      toastService.error('Duplicate table number detected in new entries.');
      return;
    }

    const existingTableNumbers = new Set(tableList.map((row) => String(row.table_no)));

    const hasDuplicateInTableList = formattedTables.some((table) =>
      existingTableNumbers.has(String(table.table_no)),
    );

    if (hasDuplicateInTableList) {
      toastService.error('Duplicate table number detected with existing tables.');
      return;
    }

    try {
      await saveTables({
        tables: formattedTables,
        entity_id: entityId,
      }).unwrap();

      toastService.success('Tables saved successfully!');

      setNewTables([]);
      refetch();

      if (currentUser?.isNewUser) {
        navigate('/entity-manager/amenity');
      }
    } catch (error) {
      const errorMessage = error?.data?.message || 'Failed to save tables.';
      toastService.error(errorMessage);
    }
  };

  const handleInputChange = (e, index) => {
    const { name, value } = e.target;
    let updatedValue = name === 'table_no' ? value.toUpperCase() : value;

    // Enforce even numbers for occupancy
    if (name === 'occupancy' && value !== '') {
      const num = parseInt(value, 10);
      if (!isNaN(num) && num % 2 !== 0) {
        updatedValue = String(num + 1); // round up to next even
        toastService.info('Seat count must be an even number. Adjusted automatically.');
      }
    }

    // Update rows (UI)
    setRows((prev) => prev.map((r, i) => (i === index ? { ...r, [name]: updatedValue } : r)));

    // 🔥 Update newTables ALSO
    setNewTables((prev) =>
      prev.map((r) => (r.__tmpId === rows[index]?.__tmpId ? { ...r, [name]: updatedValue } : r)),
    );

    if (!showActions) setDisable(false);
  };

  const handleEditRow = (index) => {
    if (rows[index]?._id) {
      setEditRow((prev) => !prev);
      setEditableRowIndex(index);
    } else {
      setEditableRowIndex(index);
    }
  };

  const handleSaveRow = async (index) => {
    const row = rows[index];
    if (!row?._id) return;

    if (!row.table_no || !row.occupancy) {
      toastService.error('Table number and occupancy are required');
      return;
    }

    if (parseInt(row.occupancy, 10) % 2 !== 0) {
      toastService.error('Seat count must be an even number.');
      return;
    }

    try {
      await editTable({
        id: row._id,
        table_no: row.table_no,
        occupancy: row.occupancy,
      }).unwrap();

      toastService.success('Row updated successfully!');
      setEditableRowIndex(null);
      setEditRow(false);
      setShowActions(false);
      refetch();
    } catch {
      toastService.error('Failed to update row');
    }
  };

  const handleConfirm = (index) => {
    setDeleteIndex(index);
    setShowConfirm(true);
  };

  const handleDelete = async () => {
    const row = rows[deleteIndex];
    try {
      if (row?._id) {
        await deleteTable(row._id).unwrap();
      }
      setRows((prev) => prev.filter((_, i) => i !== deleteIndex));
      toastService.success('Table deleted successfully');
    } catch {
      toastService.error('Failed to delete table');
    } finally {
      setShowConfirm(false);
      setDeleteIndex(null);
    }
  };

  return (
    <>
      <DashboardHeader title="My Tables" />
      <div className="p-4 md:px-4 md:py-4 mt-3">
        {isLoading ? (
          <Loading />
        ) : (
          <div className="border bg-card shadow-lg rounded-lg">
            <div className="flex flex-col md:flex-row items-center justify-between border-b px-6 py-4 gap-4">
              <button
                onClick={handleAdd}
                className="bg-[#0d9488] py-1.5 px-3 rounded-lg font-semibold flex items-center gap-2 text-white text-xs md:text-sm lg:text-base"
              >
                <Icon name="PlusWhite" className="w-4 h-4 font-semibold md:w-5 md:h-5" />
                Add Table
              </button>

              <div className="flex items-center gap-8">
                {rows.length > 0 && currentUser?.isNewUser && (
                  <button
                    disabled={disable}
                    onClick={handleSave}
                    className={`flex items-center gap-2 font-semibold text-xs md:text-sm lg:text-base ${disable ? 'text-gray-600' : 'text-green-500'
                      }`}
                  >
                    <Icon name="Save" className="w-5 h-5 md:w-6 md:h-6" />
                    {currentUser?.isNewUser ? 'Save & Next' : 'Save'}
                  </button>
                )}

                {rows.length > 0 && !currentUser?.isNewUser && (
                  <button
                    disabled={disable}
                    onClick={handleSave}
                    className={`flex items-center gap-2 font-semibold text-xs md:text-sm lg:text-base ${disable ? 'text-gray-600' : 'text-green-500'
                      }`}
                  >
                    <Icon name="Save" className="w-5 h-5 md:w-6 md:h-6" />
                    Save
                  </button>
                )}

                <button onClick={handleEdit} className="flex items-center gap-2 font-semibold text-xs md:text-sm lg:text-base">
                  <Icon name="Edit" className="w-5 h-5 md:w-6 md:h-6" />
                  Edit
                </button>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="min-w-full border-collapse">
                <thead>
                  <tr className="bg-[#0d9488] text-white text-xs md:text-sm">
                    <th className="py-4 text-center">Table Number</th>
                    <th className="py-4 text-center">Seat Count</th>
                    {showActions && <th className="py-3 text-center">Actions</th>}
                  </tr>
                </thead>

                <tbody>
                  {rows.map((row, index) => (
                    <tr
                      key={row._id || row.__tmpId}
                      className="border-b hover:bg-[var(--bg-hover)]"
                    >
                      <td className="text-center py-4 text-xs md:text-sm">
                        {editableRowIndex === index ? (
                          <input
                            value={row.table_no}
                            name="table_no"
                            onChange={(e) => handleInputChange(e, index)}
                            className="border rounded p-2"
                          />
                        ) : (
                          row.table_no
                        )}
                      </td>

                      <td className="text-center py-2 text-xs md:text-sm">
                        {editableRowIndex === index ? (
                          <input
                            type="number"
                            value={row.occupancy}
                            name="occupancy"
                            onChange={(e) => handleInputChange(e, index)}
                            className="border rounded p-2 w-20"
                          />
                        ) : (
                          row.occupancy
                        )}
                      </td>

                      {showActions && (
                        <td className="text-center py-2">
                          <div className="flex justify-center items-center gap-2">
                            <button
                              onClick={() => handleConfirm(index)}
                              disabled={editableRowIndex !== null && editableRowIndex !== index}
                            >
                              <Icon name="Delete" className="text-red-500 w-5 h-5 md:w-6 md:h-6" />
                            </button>

                            {editableRowIndex === index ? (
                              <button onClick={() => handleSaveRow(index)}>
                                <Icon
                                  name="Checkmark"
                                  className="text-green-500 w-5 h-5 md:w-6 md:h-6"
                                />
                              </button>
                            ) : (
                              <button
                                onClick={() => handleEditRow(index)}
                                disabled={editableRowIndex !== null && editableRowIndex !== index}
                              >
                                <Icon
                                  name="Edit"
                                  className="text-green-500 w-5 h-5 md:w-6 md:h-6"
                                />
                              </button>
                            )}
                          </div>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {showConfirm && (
        <div className="fixed inset-0  bg-black/50 flex items-center justify-center  z-50 ">
          <div className="bg-white rounded-lg w-[420px] text-center border border-primary">
            <Icon name="Warning" className="w-14 h-14 text-yellow-500 mx-auto mb-2" />
            <strong className="font-bold mb-4 text-nowrap text-sm md:text-base">
              Are you sure you want to delete this table?
            </strong>
            <p className="text-xs md:text-sm text-gray-600 mt-3">
              This action cannot be undone. Deleting this table may affect current or future
              bookings associated with it.{' '}
            </p>
            <div className="flex justify-center gap-4 mb-5 mt-6">
              <button
                onClick={() => setShowConfirm(false)}
                className="border border-[var(--black-default)] px-6 py-1 rounded text-xs md:text-sm lg:text-base"
              >
                No
              </button>
              <button onClick={handleDelete} className="bg-red-500 text-white px-6 py-1 rounded text-xs md:text-sm lg:text-base">
                Yes
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
