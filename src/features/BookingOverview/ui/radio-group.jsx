import React from 'react';

const RadioGroup = React.forwardRef(
  ({ className = '', children, value, onValueChange, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={`
        grid gap-2
        ${className}
      `}
        role="radiogroup"
        {...props}
      >
        {React.Children.map(children, (child) => {
          if (React.isValidElement(child)) {
            return React.cloneElement(child, {
              value,
              onValueChange,
            });
          }
          return child;
        })}
      </div>
    );
  },
);

RadioGroup.displayName = 'RadioGroup';

const RadioGroupItem = React.forwardRef(
  ({ className = '', children, value, onValueChange, id, ...props }, ref) => {
    return (
      <div className="flex items-center space-x-2">
        <button
          ref={ref}
          type="button"
          role="radio"
          aria-checked={value === props.value}
          className={`
          aspect-square h-4 w-4 rounded-full border border-primary text-[#0d9488] ring-offset-background 
          focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 
          disabled:cursor-not-allowed disabled:opacity-50
          ${value === props.value ? 'bg-[#0d9488] text-[#0d9488]-foreground' : ''}
          ${className}
        `}
          onClick={() => onValueChange?.(props.value)}
          {...props}
        >
          {value === props.value && (
            <div className="flex items-center justify-center">
              <div className="h-2 w-2 rounded-full bg-current" />
            </div>
          )}
        </button>
        {children && (
          <label
            htmlFor={id}
            className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
          >
            {children}
          </label>
        )}
      </div>
    );
  },
);

RadioGroupItem.displayName = 'RadioGroupItem';

export { RadioGroup, RadioGroupItem };
