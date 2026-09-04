import React, { useState, useRef, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';

const TableCard = ({ table, zoneName, onEdit, onDelete, onToggleAvailability, isSelectable, isSelected, onSelect, isLoading }) => {
  const [showMenu, setShowMenu] = useState(false);
  const [menuPosition, setMenuPosition] = useState({ top: 0, left: 0, direction: 'down' });
  const menuTriggerRef = useRef(null);
  const menuRef = useRef(null);

  // Close menu on outside click
  useEffect(() => {
    if (!showMenu) return;
    const handleClickOutside = (e) => {
      if (
        menuRef.current && !menuRef.current.contains(e.target) &&
        menuTriggerRef.current && !menuTriggerRef.current.contains(e.target)
      ) {
        setShowMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showMenu]);

  // Close menu on scroll
  useEffect(() => {
    if (!showMenu) return;
    const handleScroll = () => setShowMenu(false);
    window.addEventListener('scroll', handleScroll, true);
    return () => window.removeEventListener('scroll', handleScroll, true);
  }, [showMenu]);

  // Calculate menu position relative to viewport using portal
  const openMenu = useCallback(() => {
    if (!menuTriggerRef.current) return;
    const rect = menuTriggerRef.current.getBoundingClientRect();
    const menuHeight = 165; // approx height of the 3-item menu
    const spaceBelow = window.innerHeight - rect.bottom;
    const goUp = spaceBelow < menuHeight + 8;

    setMenuPosition({
      top: goUp ? rect.top - 4 : rect.bottom + 4,
      left: rect.right,
      direction: goUp ? 'up' : 'down',
    });
    setShowMenu(true);
  }, []);

  const isAvailable = table.isAvailable !== false;

  // Portal-rendered dropdown menu
  const renderMenu = () => {
    if (!showMenu) return null;

    const menuStyle = menuPosition.direction === 'up'
      ? { position: 'fixed', top: 'auto', bottom: window.innerHeight - menuPosition.top, right: window.innerWidth - menuPosition.left, zIndex: 9999 }
      : { position: 'fixed', top: menuPosition.top, right: window.innerWidth - menuPosition.left, zIndex: 9999 };

    return createPortal(
      <div
        ref={menuRef}
        className="bg-white rounded-xl shadow-xl border border-gray-100 py-1 min-w-[180px]"
        style={menuStyle}
      >
        <button
          onClick={() => { onEdit(table); setShowMenu(false); }}
          className="flex items-center gap-2.5 w-full px-4 py-2.5 text-sm text-gray-700 hover:bg-[#0d9488]/5 hover:text-[#0d9488] transition-colors"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
          </svg>
          Edit
        </button>

        {/* Toggle availability */}
        <button
          onClick={() => { onToggleAvailability(table, !isAvailable); setShowMenu(false); }}
          className="flex items-center gap-2.5 w-full px-4 py-2.5 text-sm text-gray-700 hover:bg-amber-50 hover:text-amber-600 transition-colors"
        >
          {isAvailable ? (
            <>
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" />
              </svg>
              Disable Table
            </>
          ) : (
            <>
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              Enable Table
            </>
          )}
        </button>

        <div className="border-t border-gray-100 my-1" />

        <button
          onClick={() => { onDelete(table); setShowMenu(false); }}
          className="flex items-center gap-2.5 w-full px-4 py-2.5 text-sm text-red-500 hover:bg-red-50 transition-colors"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
          Delete Permanently
        </button>
      </div>,
      document.body,
    );
  };

  return (
    <div
      className={`relative bg-white/60 backdrop-blur-2xl border rounded-3xl p-5 shadow-lg shadow-slate-200/50 transition-all duration-300 group ${
        isLoading
          ? 'pointer-events-none'
          : ''
      } ${
        !isAvailable
          ? 'border-red-200/60 bg-red-50/30 opacity-75'
          : isSelected
            ? 'ring-2 ring-[#0d9488] border-[#0d9488]/30 shadow-teal-900/10'
            : 'border-white/40 hover:-translate-y-1.5 hover:shadow-teal-900/10'
      }`}
    >
      {/* Loading Overlay */}
      {isLoading && (
        <div className="absolute inset-0 z-10 bg-white/60 backdrop-blur-sm rounded-3xl flex items-center justify-center">
          <div className="w-6 h-6 border-2 border-[#0d9488]/30 border-t-[#0d9488] rounded-full animate-spin" />
        </div>
      )}

      {/* Selection Checkbox */}
      {isSelectable && (
        <div className="absolute top-4 left-4">
          <input
            type="checkbox"
            checked={isSelected}
            onChange={() => onSelect(table._id)}
            className="w-4.5 h-4.5 text-[#0d9488] rounded border-gray-300 focus:ring-[#0d9488] cursor-pointer"
            style={{ width: '18px', height: '18px' }}
          />
        </div>
      )}

      {/* Actions Menu Trigger */}
      <div className="absolute top-4 right-4">
        <button
          ref={menuTriggerRef}
          onClick={() => showMenu ? setShowMenu(false) : openMenu()}
          className="p-1.5 rounded-xl hover:bg-gray-100 transition-colors"
          aria-label="Table actions"
        >
          <svg className="w-5 h-5 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
            <path d="M10 6a2 2 0 110-4 2 2 0 010 4zM10 12a2 2 0 110-4 2 2 0 010 4zM10 18a2 2 0 110-4 2 2 0 010 4z" />
          </svg>
        </button>
      </div>

      {/* Portal-rendered menu */}
      {renderMenu()}

      {/* Table Number */}
      <div className={`mb-4 ${isSelectable ? 'pl-7' : ''}`}>
        <span className={`text-2xl font-extrabold tracking-tight ${isAvailable ? 'text-slate-900' : 'text-slate-400 line-through'}`}>
          {table.table_no}
        </span>
        {!isAvailable && (
          <span className="ml-2 inline-flex items-center px-2 py-0.5 text-[9px] font-bold uppercase tracking-[0.15em] text-red-500 bg-red-50 rounded-full">
            Disabled
          </span>
        )}
      </div>

      {/* Seat Count */}
      <div className="flex items-center gap-2 mb-3">
        <div className={`w-8 h-8 rounded-xl flex items-center justify-center ${isAvailable ? 'bg-[#0d9488]/10' : 'bg-gray-100'}`}>
          <svg className={`w-4 h-4 ${isAvailable ? 'text-[#0d9488]' : 'text-gray-400'}`} fill="currentColor" viewBox="0 0 20 20">
            <path d="M9 6a3 3 0 11-6 0 3 3 0 016 0zM17 6a3 3 0 11-6 0 3 3 0 016 0zM12.93 17c.046-.327.07-.66.07-1a6.97 6.97 0 00-1.5-4.33A5 5 0 0119 16v1h-6.07zM6 11a5 5 0 015 5v1H1v-1a5 5 0 015-5z" />
          </svg>
        </div>
        <span className="text-sm font-semibold text-slate-600">
          {table.occupancy} {table.occupancy === 1 ? 'seat' : 'seats'}
        </span>
      </div>

      {/* Description */}
      {table.description && (
        <div className="mb-2 text-xs text-slate-500">
          <p className="line-clamp-2 italic">"{table.description}"</p>
        </div>
      )}

      {/* Price */}
      {table.price > 0 && (
        <div className="mb-3 text-sm font-bold text-slate-700">
          ₹{table.price.toLocaleString('en-IN')}
        </div>
      )}

      {/* Zone Badge */}
      {zoneName && zoneName !== '—' && (
        <div className="mb-3">
          <span className="inline-flex items-center px-3 py-1 text-[10px] font-bold uppercase tracking-[0.15em] text-[#0d9488] bg-[#ccfbf1] rounded-full">
            {zoneName}
          </span>
        </div>
      )}

      {/* Status Indicator */}
      <div className="flex items-center gap-2 pt-3 border-t border-gray-100/50">
        <span className="relative flex h-3 w-3">
          {isAvailable && (
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75" />
          )}
          <span
            className={`relative inline-flex rounded-full h-3 w-3 ${
              isAvailable ? 'bg-green-500' : 'bg-red-500'
            }`}
          />
        </span>
        <span
          className={`text-xs font-bold uppercase tracking-[0.15em] ${
            isAvailable ? 'text-green-600' : 'text-red-500'
          }`}
        >
          {isAvailable ? 'Available' : 'Disabled'}
        </span>
      </div>
    </div>
  );
};

export default TableCard;
