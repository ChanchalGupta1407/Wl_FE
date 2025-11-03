import React, { useState } from 'react';
import { HiDotsVertical } from 'react-icons/hi';
import FilterComponent from './FilterComponent';
import TablePagination from './Pagination';
import DataTableRow from './DataTableRow.jsx';

const DataTable = ({
  columns,
  data = [],
  onRowClick,
  actions = [],
  keyField = 'id',
  filters = [],
  onApplyFilters,
  onResetFilters, // Add this prop
  page = 1,
  itemsPerPage = 10,
  totalCount = 0,
  onPageChange,
  actionsMenu = false,
}) => {
  const totalCountNum = Number(totalCount) || 0;
  const itemsPerPageNum = Number(itemsPerPage) || 10;

  const [openRowId, setOpenRowId] = useState(null);

  return (
    <>
      <div className="w-full h-full">
        <div className="justify-between items-center pb-3 w-full h-fit">
          <FilterComponent
            filters={filters}
            onApply={onApplyFilters}
            onReset={onResetFilters} // Add this prop
          />
        </div>

        <div className="w-full overflow-auto rounded-lg border animate-fade-in">
          <table className="min-w-full text-left text-sm bg-[#f5f8fc] table-fixed">
            <thead className="background text-[#047857] uppercase text-xs border-b">
              <tr>
                {columns.map((col, index) => (
                  <th key={index} className="py-3 px-6 text-wrap-nowrap">
                    {col.label}
                  </th>
                ))}
                {actions && actions.length > 0 && <th className="py-3 px-4">Actions</th>}
              </tr>
            </thead>

            <tbody className="bg-white">
              {data.length === 0 ? (
                <tr>
                  <td
                    colSpan={columns.length + (actions && actions.length > 0 ? 1 : 0)}
                    className="text-center py-4 text-gray-500"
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

      <div className="mt-4">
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
