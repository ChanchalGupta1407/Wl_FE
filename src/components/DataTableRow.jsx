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
    if (openRowId === rowId && rowRef.current) {
      const rect = rowRef.current.getBoundingClientRect();
      const viewportHeight = window.innerHeight || document.documentElement.clientHeight;

      setOpenUpwards(rect.bottom + 160 > viewportHeight && rect.top > 160);
    } else if (openRowId !== rowId) {
      setOpenUpwards(false);
    }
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
      className={`hover:bg-[var(--bg-hover)] transition duration-300 ${
        rowIndex % 2 === 0 ? 'bg-gray' : 'white-bg'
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
        <td className={`py-4 relative ${openRowId === rowId ? 'overflow-visible' : ''}`}>
          {actionsMenu ? (
            <div className="relative justify-center items-center flex">
              {/* <Button
                type="button"
                onClick={toggleMenu}
                className="rounded-full hover:bg-[var(--bg-hover)] focus:outline-none flex items-center justify-center p-2"
              >
                <HiDotsVertical className="h-5 w-5 text-gray" />
              </Button> */}
              {/* <IconButton aria-label="more actions" onClick={toggleMenu}>
                <Icon name="MoreOptions" className="w-10 h-10" />
              </IconButton> */}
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
                  className={`absolute left-4 top-4 w-28 rounded-md white-bg shadow-lg border z-20 ${
                    openUpwards ? 'bottom-full mb-2' : 'top-full mt-2'
                  }`}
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
                      className="flex items-center w-full gray-button justify-center gap-2 text-center py-3 text-sm "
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
        </td>
      )}
    </tr>
  );
};

export default DataTableRow;
