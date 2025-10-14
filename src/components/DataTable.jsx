import React, { useState } from 'react';
import { HiDotsVertical } from 'react-icons/hi';
import FilterComponent from './FilterComponent';
import TablePagination from './Pagination';

const DataTable = ({
  columns,
  data = [],
  onRowClick,
  actions = [],
  keyField = 'id',
  filters = [],
  onApplyFilters,
  page = 1,
  itemsPerPage = 10,
  totalCount = 0,
  onPageChange,
  actionsMenu = false,
}) => {
  const totalCountNum = Number(totalCount) || 0;
  const itemsPerPageNum = Number(itemsPerPage) || 10;

  const [openRowId, setOpenRowId] = useState(null);

  const toggleMenu = (e, rowId) => {
    e.stopPropagation();
    setOpenRowId(openRowId === rowId ? null : rowId);
  };

  return (
    <>
      <div className="w-full h-full">
        <div className="justify-between items-center pb-3 w-full h-fit">
          <FilterComponent filters={filters} onApply={onApplyFilters} />
        </div>

        <div className="w-full overflow-auto rounded-lg border animate-fade-in">
          <table className="min-w-full text-left text-sm bg-[#f5f8fc] table-fixed">
            <thead className="background text-[#047857] uppercase text-xs border-b">
              <tr>
                {columns.map((col, index) => (
                  <th key={index} className="py-3 px-6">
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
                data.map((row, rowIndex) => {
                  const rowId = row[keyField] ?? rowIndex;

                  return (
                    <tr
                      key={rowId}
                      className={`hover:bg-gray-100 transition duration-300 ${
                        rowIndex % 2 === 0 ? 'bg-gray-100' : 'bg-white'
                      }`}
                      onClick={
                        actions && actions.length > 0
                          ? undefined
                          : () => onRowClick && onRowClick(row[keyField])
                      }
                    >
                      {columns.map((col, colIndex) => {
                        const columnKey = col.key || col.field;
                        return (
                          <td key={colIndex} className="py-4 px-6">
                            {col.render ? col.render(row[columnKey], row) : row[columnKey]}
                          </td>
                        );
                      })}

                      {actions && actions.length > 0 && (
                        <td className="py-4 px-4 relative">
                          {actionsMenu ? (
                            <div className="relative">
                              <button
                                type="button"
                                onClick={(e) => toggleMenu(e, rowId)}
                                className="p-2 rounded-full hover:bg-gray-200 focus:outline-none"
                              >
                                <HiDotsVertical className="h-5 w-5 text-gray-600" />
                              </button>

                              {openRowId === rowId && (
                                <div
                                  className="absolute right-0 mt-2 w-40 rounded-md bg-white shadow-lg border z-20"
                                  onClick={(e) => e.stopPropagation()}
                                >
                                  {actions.map((action, idx) => (
                                    <button
                                      key={idx}
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        action.onClick?.(row, e);
                                        setOpenRowId(null);
                                      }}
                                      className="flex items-center gap-2 w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                                    >
                                      <span className="text-lg">{action.icon}</span>
                                      <span>{action.tooltip || 'Action'}</span>
                                    </button>
                                  ))}
                                </div>
                              )}
                            </div>
                          ) : (
                            <div className="flex items-center gap-2">
                              {actions.map((action, idx) => (
                                <button
                                  key={idx}
                                  type="button"
                                  title={action.tooltip || ''}
                                  className="p-1.5 rounded-md hover:bg-gray-200 focus:outline-none"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    action.onClick?.(row, e);
                                  }}
                                >
                                  {action.icon}
                                </button>
                              ))}
                            </div>
                          )}
                        </td>
                      )}
                    </tr>
                  );
                })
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
