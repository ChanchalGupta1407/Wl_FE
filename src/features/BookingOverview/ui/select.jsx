import React, { useState, useRef, useEffect, useLayoutEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';

const SelectContext = React.createContext();

const Select = ({
  children,
  value,
  onValueChange,
  defaultValue,
  closeOnSelect = true,
  className = '',
  variant = 'modern',
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedValue, setSelectedValue] = useState(value ?? defaultValue);
  const [selectedLabel, setSelectedLabel] = useState('');
  const labelsRef = useRef({});

  // Allow SelectItem children to register their label on mount
  const registerLabel = useCallback(
    (itemValue, label) => {
      labelsRef.current[itemValue] = label;
      if (itemValue === (value ?? selectedValue)) {
        setSelectedLabel(label);
      }
    },
    [value, selectedValue],
  );
  const selectRef = useRef(null);
  const contentRef = useRef(null);
  const [rect, setRect] = useState(null);
  const triggerRef = useRef(null);

  // Sync controlled value and restore the matching registered label
  useEffect(() => {
    if (value !== undefined && value !== selectedValue) {
      setSelectedValue(value);
      setSelectedLabel(labelsRef.current[value] || '');
    }
  }, [value, selectedValue]);

  // Measure trigger width and position
  useLayoutEffect(() => {
    if (isOpen && triggerRef.current) {
      setRect(triggerRef.current.getBoundingClientRect());
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return undefined;

    const updateRect = () => {
      if (triggerRef.current) {
        setRect(triggerRef.current.getBoundingClientRect());
      }
    };

    updateRect();
    window.addEventListener('resize', updateRect);
    window.addEventListener('scroll', updateRect, true);

    return () => {
      window.removeEventListener('resize', updateRect);
      window.removeEventListener('scroll', updateRect, true);
    };
  }, [isOpen]);

  // Close on outside click
  useEffect(() => {
    const handleClickOutside = (event) => {
      const clickedTriggerArea = selectRef.current?.contains(event.target);
      const clickedPortalContent = contentRef.current?.contains(event.target);

      if (!clickedTriggerArea && !clickedPortalContent) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Close on ESC
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') setIsOpen(false);
    };

    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  const handleValueChange = (newValue, label) => {
    setSelectedValue(newValue);

    if (variant === 'modern') {
      if (label) {
        labelsRef.current[newValue] = label;
      }
      setSelectedLabel(label || labelsRef.current[newValue] || '');
    }

    onValueChange?.(newValue);

    if (closeOnSelect) setIsOpen(false);
  };

  return (
    <SelectContext.Provider
      value={{
        isOpen,
        setIsOpen,
        selectedValue,
        selectedLabel,
        onValueChange: handleValueChange,
        registerLabel,
        selectRef,
        contentRef,
        rect,
        variant,
        triggerRef,
      }}
    >
      <div ref={selectRef} className={`relative w-full ${className}`}>
        {children}
      </div>
    </SelectContext.Provider>
  );
};

const SelectTrigger = React.forwardRef(({ className = '', disabled, children, ...props }, ref) => {
  const { isOpen, setIsOpen, variant, triggerRef } = React.useContext(SelectContext);

  const legacyStyle = `
    flex h-10 w-full md:w-56 items-center justify-between
    border border-primary rounded-lg bg-white px-6 text-xs md:text-sm
    focus:bg-white active:bg-white
  `;

  const modernStyle = `
    mt-1 w-full px-3 py-2 flex justify-between items-center
    border border-primary rounded-lg bg-white text-xs md:text-sm
    hover:border-[var(--color-primary)]
    focus:bg-white active:bg-white
  `;

  return (
    <button
      type="button"
      ref={(node) => {
        // forward ref (important for parent refs)
        if (ref) {
          if (typeof ref === 'function') ref(node);
          else ref.current = node;
        }

        // store trigger DOM for width measurement
        triggerRef.current = node;
      }}
      disabled={disabled}
      onClick={() => !disabled && setIsOpen(!isOpen)}
      {...props}
      className={`
        ${variant === 'legacy' ? legacyStyle : modernStyle}
        ${isOpen ? 'ring-2 ring-[var(--color-primary)] border-[var(--color-primary)]' : ''}
        ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
        ${className}
      `}
    >
      {children}

      <svg
        className={`w-5 h-5 ml-2 shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`}
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path strokeWidth="2" d="M19 9l-7 7-7-7" />
      </svg>
    </button>
  );
});
SelectTrigger.displayName = 'SelectTrigger';

const SelectValue = ({ placeholder = 'Select' }) => {
  const { selectedValue, selectedLabel, variant } = React.useContext(SelectContext);

  if (variant === 'legacy') {
    return (
      <span className={selectedValue ? '' : 'text-gray-400'}>{selectedValue || placeholder}</span>
    );
  }

  return (
    <span className={!selectedValue ? 'text-gray-400' : ''}>{selectedLabel || placeholder}</span>
  );
};

const SelectContent = ({ className = '', children, ...props }) => {
  const { isOpen, rect, contentRef } = React.useContext(SelectContext);

  // Keep children mounted while closed (or while measuring) so labels can register.
  // Never return null here — that unmounts items and drops the selected label.
  if (!isOpen || typeof document === 'undefined' || !rect) {
    return <div className="hidden">{children}</div>;
  }

  return createPortal(
    <div
      ref={contentRef}
      className={`
    fixed z-[1000]
    bg-white border border-gray-200 text-slate-900
    rounded-lg shadow-lg
    max-h-60 overflow-auto
    ${className}
  `}
      style={{
        top: rect.bottom + 8,
        left: rect.left,
        width: rect.width || 220,
      }}
      {...props}
    >
      {children}
    </div>,
    document.body,
  );
};

const SelectItem = ({ children, value, className = '' }) => {
  const { selectedValue, onValueChange, variant, registerLabel } = React.useContext(SelectContext);

  const labelText =
    typeof children === 'string'
      ? children
      : typeof children === 'number'
        ? String(children)
        : null;

  // Register display label on mount if this item matches the current value
  useEffect(() => {
    if (labelText != null) {
      registerLabel(value, labelText);
    }
  }, [value, selectedValue, registerLabel, labelText]);

  const isSelected = selectedValue === value;

  const handleSelect = () => {
    if (variant === 'modern') {
      onValueChange(value, labelText ?? '');
    } else {
      onValueChange(value);
    }
  };

  return (
    <div
      role="option"
      tabIndex={0}
      aria-selected={isSelected}
      onClick={handleSelect}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleSelect();
        }
      }}
      className={`
  px-3 py-2 text-xs md:text-sm cursor-pointer text-slate-900
  ${isSelected ? 'bg-[#effbff] text-[var(--color-primary)] font-medium' : ''}
  hover:bg-[var(--color-primary)] hover:text-white
  ${className}
`}
    >
      {children}
    </div>
  );
};

export { Select, SelectContent, SelectItem, SelectTrigger, SelectValue };
