import React, { useState, useEffect, useRef } from 'react';
import { HiDotsVertical } from 'react-icons/hi';
import Icon from './Icon/Icon';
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
    if (openRowId !== rowId || !rowRef.current) {
      setOpenUpwards(false);
      return;
    }

    requestAnimationFrame(() => {
      const rect = rowRef.current.getBoundingClientRect();
      const viewportHeight = window.innerHeight || document.documentElement.clientHeight;

      setOpenUpwards(rect.bottom + 160 > viewportHeight && rect.top > 160);
    });
  }, [openRowId, rowId]);

  const toggleMenu = (e) => {
    e.stopPropagation();
    setOpenRowId(openRowId === rowId ? null : rowId);
  };

  const renderIcon = (icon) => {
    const size = 'h-15 w-15';

    if (typeof icon === 'string') {
      return <Icon name={icon} className={size} />;
    }

    return React.cloneElement(icon, { className: size });
  };

  return (
    <tr 
      ref={rowRef}
      key={rowId}
      className={`block md:table-row hover:bg-[var(--bg-hover)] transition duration-300 ${
        rowIndex % 2 === 0 ? 'bg-gray-50' : 'bg-white'
      } ${openRowId === rowId ? 'z-30' : ''} cursor-pointer mb-4 md:mb-0 border border-gray-200 md:border-none rounded-lg md:rounded-none shadow-sm md:shadow-none bg-white`}
      onClick={
        actions && actions.length > 0 ? undefined : () => onRowClick && onRowClick(row[keyField])
      }
    >
      {columns.map((col, colIndex) => {
        const columnKey = col.key || col.field;
        return (
          <td key={colIndex} className="block md:table-cell py-3 px-4 md:py-4 md:px-6 border-b border-gray-100 md:border-none last:border-b-0">
            <div className="flex justify-between items-center md:block gap-4 w-full">
              <span className="md:hidden font-bold text-gray-500 text-xs uppercase min-w-[30%] shrink-0">{col.label}</span>
              <div className="text-right md:text-left flex-1 min-w-0 break-words overflow-hidden flex justify-end md:justify-start">
                <div className="max-w-full truncate md:whitespace-normal md:overflow-visible">
                  {col.render ? col.render(row[columnKey], row) : row[columnKey]}
                </div>
              </div>
            </div>
          </td>
        );
      })}

      {actions && actions.length > 0 && (
        <td className={`block md:table-cell py-3 px-4 md:py-4 md:px-6 border-b border-gray-100 md:border-none last:border-b-0 relative ${openRowId === rowId ? 'overflow-visible' : ''}`}>
          <div className="flex justify-between items-center md:block gap-4">
            <span className="md:hidden font-bold text-gray-500 text-xs uppercase min-w-[30%]">Actions</span>
            <div className="flex-1 flex justify-end md:justify-center">
              {actionsMenu ? (
                <div className="relative justify-center items-center flex">
              <button
                type="button"
                aria-label="more actions"
                onClick={toggleMenu}
                className="rounded-full hover:bg-[var(--bg-hover)] focus:outline-none flex items-center justify-center"
              >
                <Icon name="MoreOptions" className="w-10 h-10" />
              </button>

              {openRowId === rowId && (
                <div 
                  className={`absolute left-4 top-4 w-28 rounded-md bg-white shadow-lg border z-20 ${
                    openUpwards ? 'bottom-full mb-2' : 'top-full mt-2'
                  } cursor-pointer`}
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
                      className="flex items-center w-full text-gray-600 hover:bg-gray-50 justify-center gap-2 text-center py-3 text-sm "
                    >
                      <span className="flex items-center justify-center h-10 w-10">
                        {renderIcon(action.icon)}
                      </span>
                      <span className="text-nowrap mr-3">{action.tooltip || 'Action'}</span>
                    </Button>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center justify-center">
              {actions.map((action, idx) => (
                <Button
                  key={idx}
                  type="button"
                  title={action.tooltip || ''}
                  className="rounded-md hover:bg-[var(--bg-hover)] focus:outline-none flex items-center justify-center p-2"
                  onClick={(e) => {
                    e.stopPropagation();
                    action.onClick?.(row, e);
                  }}
                >
                  <span className="flex items-center justify-center h-10 w-10">
                    {renderIcon(action.icon)}
                  </span>
                </Button>
              ))}
            </div>
          )}
            </div>
          </div>
        </td>
      )}
    </tr>
  );
};

export default DataTableRow;
