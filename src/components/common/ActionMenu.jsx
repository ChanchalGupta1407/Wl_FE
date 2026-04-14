import React, { useState, useRef, useEffect } from 'react';
import Icon from '../Icon/Icon';

const ActionMenu = ({ row, actions }) => {
  const [open, setOpen] = useState(false);
  const [menuPosition, setMenuPosition] = useState({ top: 0, left: 0 });
  const menuRef = useRef(null);
  const MENU_WIDTH = 160;

  const handleToggle = (e) => {
    e.stopPropagation();

    if (menuRef.current) {
      const rect = menuRef.current.getBoundingClientRect();
      const menuHeight = Math.max(actions.length * 56, 120);
      const spaceBelow = window.innerHeight - rect.bottom;
      const spaceAbove = rect.top;
      const shouldOpenUp = spaceBelow < menuHeight && spaceAbove > spaceBelow;

      setMenuPosition({
        top: shouldOpenUp ? Math.max(8, rect.top - menuHeight - 8) : rect.bottom + 8,
        left: Math.max(8, rect.right - MENU_WIDTH),
      });
    }

    setOpen((prev) => !prev);
  };

  const handleClose = (e) => {
    e?.stopPropagation();
    setOpen(false);
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setOpen(false);
      }
    };
    const handleViewportChange = () => setOpen(false);

    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('resize', handleViewportChange);
    window.addEventListener('scroll', handleViewportChange, true);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('resize', handleViewportChange);
      window.removeEventListener('scroll', handleViewportChange, true);
    };
  }, []);

  return (
    <div className="relative inline-block" ref={menuRef}>
      <button
        type="button"
        onClick={handleToggle}
        className="rounded-full hover:bg-[var(--bg-hover)] focus:outline-none flex items-center justify-center"
      >
        <Icon name="MoreOptions" className="w-10 h-10" />
      </button>

      {open && (
        <div
          className="fixed z-[70] w-40 rounded-md border border-gray-100 bg-white shadow-lg"
          style={{
            top: menuPosition.top,
            left: menuPosition.left,
          }}
        >
          {actions.map((action) => (
            <button
              key={action.label}
              type="button"
              disabled={action.disabled}
              onClick={(e) => {
                e.stopPropagation();
                if (action.disabled) return;
                action.onClick(row);
                handleClose(e);
              }}
              className={`w-full flex items-center gap-2 px-4 py-2 text-xs text-left ${
                action.disabled
                  ? 'cursor-not-allowed opacity-50'
                  : action.danger
                    ? 'text-red-500 hover:bg-[var(--bg-hover)]'
                    : 'hover:bg-[var(--bg-hover)]'
              }`}
            >
              <span className="flex items-center justify-center h-10 w-10">{action.icon}</span>
              <span className="text-nowrap">{action.label}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default ActionMenu;
