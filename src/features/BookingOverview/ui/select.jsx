import React, { useState, useRef, useEffect, useLayoutEffect } from 'react';

const SelectContext = React.createContext();

const Select = ({
  children,
  value,
  onValueChange,
  defaultValue,
  closeOnSelect = true,
  className = '',
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedValue, setSelectedValue] = useState(value ?? defaultValue);
  const selectRef = useRef(null);
  const [rect, setRect] = useState(null);

  useEffect(() => {
    if (value !== undefined) setSelectedValue(value);
  }, [value]);

  useLayoutEffect(() => {
    if (isOpen && selectRef.current) {
      setRect(selectRef.current.getBoundingClientRect());
    }
  }, [isOpen]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (selectRef.current && !selectRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('click', handleClickOutside);

    return () => {
      document.removeEventListener('click', handleClickOutside);
    };
  }, []);

  const handleValueChange = (newValue) => {
    setSelectedValue(newValue);
    onValueChange?.(newValue);
    if (closeOnSelect) setIsOpen(false);
  };

  return (
    <SelectContext.Provider
      value={{
        isOpen,
        setIsOpen,
        selectedValue,
        onValueChange: handleValueChange,
        selectRef,
        rect,
        closeOnSelect,
      }}
    >
      <div ref={selectRef} className={`relative md:inline-block ${className}`}>
        {children}
      </div>
    </SelectContext.Provider>
  );
};

const SelectTrigger = React.forwardRef(({ className = '', children, ...props }, ref) => {
  const { isOpen, setIsOpen } = React.useContext(SelectContext);
  return (
    <button
      ref={ref}
      type="button"
      className={`
        flex h-10 w-full md:w-56 items-center justify-between border border-primary rounded-lg white-bg px-6 text-sm
        focus:outline-none focus:ring-2 focus:ring-[var(--focus-color)] focus:ring-offset-0
        disabled:cursor-not-allowed disabled:opacity-50
        ${className}
      `}
      onClick={() => setIsOpen(!isOpen)}
      {...props}
    >
      {children}
      <svg
        className={`h-4 w-4 opacity-50 transition-transform ${isOpen ? 'rotate-180' : ''}`}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
      >
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
      </svg>
    </button>
  );
});
SelectTrigger.displayName = 'SelectTrigger';

const SelectValue = ({ placeholder = 'Select an option...' }) => {
  const { selectedValue } = React.useContext(SelectContext);
  return (
    <span className={selectedValue ? '' : 'text-gray-400'}>{selectedValue || placeholder}</span>
  );
};

const SelectContent = ({ className = '', children, ...props }) => {
  const { isOpen, rect } = React.useContext(SelectContext);
  if (!isOpen) return null;

  // Ensure dropdown is at least as wide as trigger and has a sensible minimum on small screens
  const minWidthPx = rect?.width ? Math.max(rect.width, 220) : 220;

  return (
    <div
      className={`
        absolute left-0 top-full mt-1 z-50
        max-h-[60vh] overflow-auto rounded-md border border-gray-200 bg-white shadow-lg
        ${className}
      `}
      style={{ minWidth: `${minWidthPx}px` }}
      {...props}
    >
      <div className="p-1">{children}</div>
    </div>
  );
};

const SelectItem = React.forwardRef(({ className = '', children, value, ...props }, ref) => {
  const { selectedValue, onValueChange } = React.useContext(SelectContext);
  return (
    <div
      ref={ref}
      className={`
        relative flex w-full cursor-pointer select-none items-center rounded-sm py-2 pl-7 md:pl-8 pr-2 text-sm
        hover:bg-teal-50 hover:text-teal-700
        ${selectedValue === value ? 'bg-teal-100 text-teal-700' : ''}
        ${className}
      `}
      onClick={() => onValueChange(value)}
      {...props}
    >
      <span className="absolute left-1 flex h-3.5 w-3.5 items-center justify-center">
        {selectedValue === value && <div className="h-2 w-2 rounded-full bg-current" />}
      </span>
      {children}
    </div>
  );
});
SelectItem.displayName = 'SelectItem';

export { Select, SelectContent, SelectItem, SelectTrigger, SelectValue };
