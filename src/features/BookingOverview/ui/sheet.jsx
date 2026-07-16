import React, { useEffect } from 'react';
import Icon from '../../../components/Icon/Icon';

const SheetContext = React.createContext();

const Sheet = ({ children, open: controlledOpen, onOpenChange }) => {
  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(false);

  const isControlled = controlledOpen !== undefined;
  const open = isControlled ? controlledOpen : uncontrolledOpen;

  const setOpen = (value) => {
    if (!isControlled) {
      setUncontrolledOpen(value);
    }
    onOpenChange?.(value);
  };

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : 'unset';
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [open]);

  useEffect(() => {
    const handleEscape = (event) => {
      if (event.key === 'Escape' && open) {
        setOpen(false);
      }
    };
    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [open]);

  return (
    <SheetContext.Provider value={{ open, onOpenChange: setOpen }}>
      {children}
    </SheetContext.Provider>
  );
};

const SheetTrigger = React.forwardRef(
  ({ className = '', children, asChild = false, ...props }, ref) => {
    const { onOpenChange } = React.useContext(SheetContext);

    const handleClick = (event) => {
      if (children?.props?.onClick) {
        children.props.onClick(event);
      }
      onOpenChange?.(true);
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

SheetTrigger.displayName = 'SheetTrigger';

const SheetContent = React.forwardRef(
  ({ className = '', children, side = 'right', ...props }, ref) => {
    const { open, onOpenChange } = React.useContext(SheetContext);

    if (!open) return null;

    const sideClasses = {
      right: 'inset-y-0 right-0 h-full w-3/4 border-l animate-slide-in-right sm:max-w-sm',
      left: 'inset-y-0 left-0 h-full w-3/4 border-r animate-slide-in-right sm:max-w-sm',
      top: 'inset-x-0 top-0 border-b animate-fade-in',
      bottom: 'inset-x-0 bottom-0 border-t animate-fade-in',
    };

    return (
      <div className="fixed inset-0 z-50">
        <div  className="fixed inset-0 bg-black/50 cursor-pointer" onClick={() => onOpenChange?.(false)} />

        <div 
          ref={ref}
          className={`
            fixed z-50 gap-4 bg-white p-6 shadow-lg transition ease-in-out
            ${sideClasses[side]}
            ${className}
           cursor-pointer`}
          onClick={(e) => e.stopPropagation()}
          {...props}
        >
          {children}
        </div>
      </div>
    );
  },
);

SheetContent.displayName = 'SheetContent';

const SheetHeader = ({ className = '', children, ...props }) => {
  return (
    <div className={`flex flex-col space-y-2 text-center sm:text-left ${className}`} {...props}>
      {children}
    </div>
  );
};

const SheetTitle = React.forwardRef(({ className = '', children, ...props }, ref) => {
  const { onOpenChange } = React.useContext(SheetContext);

  return (
    <div className="flex items-center justify-between">
      <h2 ref={ref} className={`text-lg font-semibold text-foreground ${className}`} {...props}>
        {children}
      </h2>
      <button
        onClick={() => onOpenChange?.(false)}
        className="rounded-sm opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:pointer-events-none"
      >
        <Icon name="Close" className="h-10 w-10" />
        <span className="sr-only">Close</span>
      </button>
    </div>
  );
});

SheetTitle.displayName = 'SheetTitle';

const SheetDescription = React.forwardRef(({ className = '', children, ...props }, ref) => {
  return (
    <p ref={ref} className={`text-sm text-muted-foreground ${className}`} {...props}>
      {children}
    </p>
  );
});

SheetDescription.displayName = 'SheetDescription';

const SheetFooter = ({ className = '', children, ...props }) => {
  return (
    <div
      className={`flex flex-col-reverse sm:flex-row sm:justify-end sm:space-x-2 ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};

export {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetFooter,
  SheetTrigger,
};
