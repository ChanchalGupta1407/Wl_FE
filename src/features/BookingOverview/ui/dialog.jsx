import React, { useEffect } from 'react';
import Icon from '../../../../components/Icon/Icon';


const DialogContext = React.createContext();

const Dialog = ({ children, open, onOpenChange }) => {
  useEffect(() => {
    if (open) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }

    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [open]);

  useEffect(() => {
    const handleEscape = (event) => {
      if (event.key === 'Escape' && open) {
        onOpenChange?.(false);
      }
    };

    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('keydown', handleEscape);
    };
  }, [open, onOpenChange]);

  return <DialogContext.Provider value={{ open, onOpenChange }}>{children}</DialogContext.Provider>;
};

const DialogContent = React.forwardRef(({ className = '', children, ...props }, ref) => {
  const { open, onOpenChange } = React.useContext(DialogContext);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="fixed inset-0 bg-black/50" onClick={() => onOpenChange?.(false)} />

      <div
        ref={ref}
        className={`
          relative z-50 grid w-full max-w-lg gap-4 border bg-background p-6 shadow-lg duration-200 
          sm:rounded-lg animate-in fade-in-0 zoom-in-95 slide-in-from-bottom-2
          ${className}
        `}
        onClick={(e) => e.stopPropagation()}
        {...props}
      >
        {children}
      </div>
    </div>
  );
});

DialogContent.displayName = 'DialogContent';

const DialogHeader = ({ className = '', children, ...props }) => {
  return (
    <div
      className={`
        flex flex-col space-y-1.5 text-center sm:text-left
        ${className}
      `}
      {...props}
    >
      {children}
    </div>
  );
};

const DialogTitle = React.forwardRef(({ className = '', children, ...props }, ref) => {
  const { onOpenChange } = React.useContext(DialogContext);

  return (
    <div className="flex items-center justify-between">
      <h2
        ref={ref}
        className={`
          text-lg font-semibold leading-none tracking-tight
          ${className}
        `}
        {...props}
      >
        {children}
      </h2>
      <button
        onClick={() => onOpenChange?.(false)}
        className="rounded-sm opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:pointer-events-none"
      >
        <Icon name="Close" className="h-4 w-4" /> {/* TODO: Replace with Deotech Solutions Icon. */}
        <span className="sr-only">Close</span>
      </button>
    </div>
  );
});

DialogTitle.displayName = 'DialogTitle';

const DialogDescription = React.forwardRef(({ className = '', children, ...props }, ref) => {
  return (
    <p
      ref={ref}
      className={`
        text-sm text-muted-foreground
        ${className}
      `}
      {...props}
    >
      {children}
    </p>
  );
});

DialogDescription.displayName = 'DialogDescription';

const DialogFooter = ({ className = '', children, ...props }) => {
  return (
    <div
      className={`
        flex flex-col-reverse sm:flex-row sm:justify-end sm:space-x-2
        ${className}
      `}
      {...props}
    >
      {children}
    </div>
  );
};

export { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter };
