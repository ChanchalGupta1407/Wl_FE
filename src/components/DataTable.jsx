import React, { useState } from 'react';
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

  return (
    <>
      <div className="w-full">
        <div className="justify-between items-center pb-3 w-full h-fit">
          <FilterComponent
            filters={filters}
            onApply={onApplyFilters}
            onReset={onResetFilters}
          />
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
                  <th className="py-3 px-20 text-center">Actions</th>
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