import React, { useState, useRef, useEffect } from 'react';
import Icon from '../Icon/Icon';

const ActionMenu = ({ row, actions }) => {
  const [open, setOpen] = useState(false);
  const menuRef = useRef(null);

  const handleToggle = (e) => {
    e.stopPropagation();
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

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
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
          className="absolute right-0 mt-2 w-40 white-bg border border-gray rounded-md shadow-lg z-30"
          onClick={(e) => e.stopPropagation()}
        >
          {actions.map((action) => (
            <button
              key={action.label}
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                action.onClick(row);
                handleClose(e);
              }}
              className="w-full flex items-center gap-3 px-4 py-2 text-sm hover:bg-[var(--bg-hover)] text-left"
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
