import React, { useState, useEffect, useRef } from 'react';
import { HiDotsVertical } from 'react-icons/hi';
import Icon from './Icon/Icon'; // Import the Icon component
import Button from './common/Button';

const DataTableRow = ({
  row,
  rowIndex,
  columns,
  keyField,
  actions,
  actionsMenu,
  onRowClick,
  openRowId,
  setOpenRowId,
}) => {
  const rowId = row[keyField] ?? rowIndex;
  const rowRef = useRef(null);
  const [openUpwards, setOpenUpwards] = useState(false);

  useEffect(() => {
    if (openRowId === rowId && rowRef.current) {
      const rect = rowRef.current.getBoundingClientRect();
      const viewportHeight = window.innerHeight || document.documentElement.clientHeight;
      // Open upwards if there's less space below than above, or if it's too close to the bottom
      setOpenUpwards(rect.bottom + 160 > viewportHeight && rect.top > 160); // 160px is an estimate for menu height
    } else if (openRowId !== rowId) {
      setOpenUpwards(false);
    }
  }, [openRowId, rowId]);

  const toggleMenu = (e) => {
    e.stopPropagation();
    setOpenRowId(openRowId === rowId ? null : rowId);
  };

  const renderIcon = (icon) => {
    if (typeof icon === 'string') {
      return <Icon name={icon} className="h-5 w-5" />;
    }
    // If it's not a string, it might be a pre-rendered component (legacy support)
    return icon;
  };

  return (
    <tr
      ref={rowRef}
      key={rowId}
      className={`hover:bg-gray-100 transition duration-300 ${
        rowIndex % 2 === 0 ? 'bg-gray-100' : 'bg-white'
      } ${openRowId === rowId ? 'z-30' : ''}`}
      onClick={
        actions && actions.length > 0 ? undefined : () => onRowClick && onRowClick(row[keyField])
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
        <td className={`py-4 px-4 relative ${openRowId === rowId ? 'overflow-visible' : ''}`}>
          {actionsMenu ? (
            <div className="relative">
              <Button
                type="button"
                onClick={toggleMenu}
                className="p-2 rounded-full hover:bg-gray-200 focus:outline-none"
              >
                <HiDotsVertical className="h-5 w-5 text-gray-600" />
              </Button>

              {openRowId === rowId && (
                <div
                  className={`absolute left-0 mt-2 w-40 rounded-md bg-white shadow-lg border z-20 ${openUpwards ? 'bottom-full mb-2' : 'top-full mt-2'}`}
                  onClick={(e) => e.stopPropagation()}
                >
                  {actions.map((action, idx) => (
                    <Button
                      key={idx}
                      onClick={(e) => {
                        e.stopPropagation();
                        action.onClick?.(row, e);
                        setOpenRowId(null);
                      }}
                      className="flex items-center gap-2 w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                    >
                      <span className="text-lg">{renderIcon(action.icon)}</span>
                      <span>{action.tooltip || 'Action'}</span>
                    </Button>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-2">
              {actions.map((action, idx) => (
                <Button
                  key={idx}
                  type="button"
                  title={action.tooltip || ''}
                  className="p-1.5 rounded-md hover:bg-gray-200 focus:outline-none"
                  onClick={(e) => {
                    e.stopPropagation();
                    action.onClick?.(row, e);
                  }}
                >
                  {renderIcon(action.icon)}
                </Button>
              ))}
            </div>
          )}
        </td>
      )}
    </tr>
  );
};

export default DataTableRow;
