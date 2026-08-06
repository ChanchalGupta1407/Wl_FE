import React, { useState } from 'react';
import FilterComponent from './FilterComponent';
import TablePagination from './Pagination';
import DataTableRow from './DataTableRow.jsx';
import * as XLSX from 'xlsx';

const DataTable = ({
  columns,
  data = [],
  onRowClick,
  actions = [],
  keyField = 'id',
  filters = [],
  onApplyFilters,
  onResetFilters,
  page = 1,
  itemsPerPage = 10,
  totalCount = 0,
  onPageChange,
  actionsMenu = false,
}) => {
  const totalCountNum = Number(totalCount) || 0;
  const itemsPerPageNum = Number(itemsPerPage) || 10;

  const [openRowId, setOpenRowId] = useState(null);

  const exportToExcel = () => {
    if (!data || data.length === 0) return;

    // Create a new workbook
    const wb = XLSX.utils.book_new();

    // Map data to match column labels
    const exportData = data.map((row) => {
      const rowData = {};
      columns.forEach((col) => {
        // Handle complex accessor if it's a function (we might not be able to easily extract value if it returns JSX, but try)
        // If col.key is available we use it. If col.render is used, we fallback to col.key.
        let val = row[col.key];
        // If val is an object or array, try to stringify
        if (typeof val === 'object' && val !== null) {
            val = JSON.stringify(val);
        }
        rowData[col.label] = val !== undefined && val !== null ? val : '';
      });
      return rowData;
    });

    const ws = XLSX.utils.json_to_sheet(exportData);
    XLSX.utils.book_append_sheet(wb, ws, 'Data');
    XLSX.writeFile(wb, 'table_export.xlsx');
  };

  return (
    <>
      <div className="w-full">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center pb-3 w-full h-fit gap-3">
          <FilterComponent
            filters={filters}
            onApply={onApplyFilters}
            onReset={onResetFilters}
          />
          {/* <button
            onClick={exportToExcel}
            className="flex items-center gap-2 px-4 py-2 bg-[#0d9488] text-white rounded hover:bg-[#0f766e] transition-colors text-sm font-medium"
          >
            Export to Excel
          </button> */}
        </div>

        <div className="w-full overflow-x-hidden md:overflow-x-auto rounded-lg border-0 md:border md:border-gray-100 md:shadow-sm animate-fade-in custom-scrollbar">
          <table className="min-w-full text-left text-sm bg-transparent md:bg-white/90 table-fixed block md:table">
            <thead className="hidden md:table-header-group background text-[#0d9488] uppercase text-xs border-b">
              <tr className="block md:table-row">
                {columns.map((col, index) => (
                  <th key={index} className="py-3 px-6 text-nowrap">
                    {col.label}
                  </th>
                ))}
                {actions && actions.length > 0 && (
                  <th className="py-3 px-6 text-center">Actions</th>
                )}
              </tr>
            </thead>

            <tbody className="block md:table-row-group bg-transparent md:bg-white">
              {data.length === 0 ? (
                <tr>
                  <td
                    colSpan={columns.length + (actions && actions.length > 0 ? 1 : 0)}
                    className="text-center py-4 text-gray-600"
                  >
                    No records found.
                  </td>
                </tr>
              ) : (
                data.map((row, rowIndex) => (
                  <DataTableRow
                    key={row[keyField] ?? rowIndex}
                    row={row}
                    rowIndex={rowIndex}
                    columns={columns}
                    keyField={keyField}
                    actions={actions}
                    actionsMenu={actionsMenu}
                    onRowClick={onRowClick}
                    openRowId={openRowId}
                    setOpenRowId={setOpenRowId}
                  />
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="mt-4 mb-4">
        <TablePagination
          page={Number(page) || 1}
          totalCount={totalCountNum}
          itemsPerPage={itemsPerPageNum}
          onPageChange={onPageChange}
        />
      </div>
    </>
  );
};

export default DataTable;