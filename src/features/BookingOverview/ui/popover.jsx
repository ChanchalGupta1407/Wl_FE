import React, { useState, useRef, useEffect } from 'react';

const PopoverContext = React.createContext();

const Popover = ({ children }) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <PopoverContext.Provider value={{ isOpen, setIsOpen }}>{children}</PopoverContext.Provider>
  );
};

const PopoverTrigger = React.forwardRef(
  ({ className = '', children, asChild = false, ...props }, ref) => {
    const { setIsOpen } = React.useContext(PopoverContext);

    const handleClick = () => {
      setIsOpen((prev) => !prev);
    };

    if (asChild && React.isValidElement(children)) {
      return React.cloneElement(children, {
        ref,
        onClick: handleClick,
        ...props,
      });
    }

    return (
      <button ref={ref} className={className} onClick={handleClick} {...props}>
        {children}
      </button>
    );
  },
);

PopoverTrigger.displayName = 'PopoverTrigger';

const PopoverContent = React.forwardRef(
  ({ className = '', children, side = 'bottom', align = 'center', ...props }, ref) => {
    const { isOpen, setIsOpen } = React.useContext(PopoverContext);
    const contentRef = useRef(null);

    useEffect(() => {
      const handleClickOutside = (event) => {
        if (contentRef.current && !contentRef.current.contains(event.target)) {
          setIsOpen(false);
        }
      };

      if (isOpen) {
        document.addEventListener('mousedown', handleClickOutside);
      }

      return () => {
        document.removeEventListener('mousedown', handleClickOutside);
      };
    }, [isOpen, setIsOpen]);

    useEffect(() => {
      const handleEscape = (event) => {
        if (event.key === 'Escape' && isOpen) {
          setIsOpen(false);
        }
      };

      if (isOpen) {
        document.addEventListener('keydown', handleEscape);
      }

      return () => {
        document.removeEventListener('keydown', handleEscape);
      };
    }, [isOpen, setIsOpen]);

    if (!isOpen) return null;

    const sideClasses = {
      top: 'bottom-full mb-2',
      bottom: 'top-full mt-2',
      left: 'right-full mr-2',
      right: 'left-full ml-2',
    };

    const alignClasses = {
      start: side === 'top' || side === 'bottom' ? 'left-0' : 'top-0',
      center:
        side === 'top' || side === 'bottom'
          ? 'left-1/2 transform -translate-x-1/2'
          : 'top-1/2 transform -translate-y-1/2',
      end: side === 'top' || side === 'bottom' ? 'right-0' : 'bottom-0',
    };

    return (
      <div
        ref={contentRef}
        className={`
        absolute z-50 w-72 rounded-md border bg-popover p-4 text-popover-foreground shadow-md 
        animate-in fade-in-0 zoom-in-95 data-[side=bottom]:slide-in-from-top-2 
        data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 
        data-[side=top]:slide-in-from-bottom-2
        ${sideClasses[side]}
        ${alignClasses[align]}
        ${className}
      `}
        {...props}
      >
        {children}
      </div>
    );
  },
);

PopoverContent.displayName = 'PopoverContent';

export { Popover, PopoverTrigger, PopoverContent };
