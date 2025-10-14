import React, { useState } from 'react';
import { IconButton, Menu, MenuItem, ListItemIcon, ListItemText } from '@mui/material';
import MoreVertIcon from '@mui/icons-material/MoreVert';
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

  const [menuAnchorEl, setMenuAnchorEl] = useState(null);
  const [menuRowId, setMenuRowId] = useState(null);
  const openMenuForRow = (e, rowId) => {
    e.stopPropagation();
    setMenuAnchorEl(e.currentTarget);
    setMenuRowId(rowId);
  };
  const closeMenu = () => {
    setMenuAnchorEl(null);
    setMenuRowId(null);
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
                      className={`hover:bg-gray-100 transition duration-300 ${rowIndex % 2 === 0 ? 'bg-gray-100' : 'bg-white'}`}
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
                        <td className="py-4 px-4">
                          {actionsMenu ? (
                            <>
                              <IconButton
                                aria-label="more actions"
                                onClick={(e) => openMenuForRow(e, rowId)}
                              >
                                <MoreVertIcon />
                              </IconButton>
                              <Menu
                                anchorEl={menuAnchorEl}
                                open={Boolean(menuAnchorEl) && menuRowId === rowId}
                                onClose={closeMenu}
                                anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                                transformOrigin={{ vertical: 'top', horizontal: 'right' }}
                              >
                                {actions.map((action, idx) => (
                                  <MenuItem
                                    key={idx}
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      action.onClick?.(row, e);
                                      closeMenu();
                                    }}
                                  >
                                    <ListItemIcon>{action.icon}</ListItemIcon>
                                    <ListItemText primary={action.tooltip || 'Action'} />
                                  </MenuItem>
                                ))}
                              </Menu>
                            </>
                          ) : (
                            actions.map((action, idx) => (
                              <span
                                key={idx}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  action.onClick?.(row, e);
                                }}
                                title={action.tooltip || ''}
                                style={{ cursor: 'pointer' }}
                              >
                                {action.icon}
                              </span>
                            ))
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
