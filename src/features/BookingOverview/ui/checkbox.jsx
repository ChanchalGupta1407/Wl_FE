import React from 'react';
import Icon from '../../../components/Icon/Icon';

const Checkbox = React.forwardRef(
  ({ className = '', checked = false, onCheckedChange, disabled = false, id, ...props }, ref) => {
    const handleChange = (event) => {
      if (!disabled) {
        onCheckedChange?.(event.target.checked);
      }
    };

    return (
      <div className="relative flex items-center">
        <input
          ref={ref}
          type="checkbox"
          id={id}
          checked={checked}
          onChange={handleChange}
          disabled={disabled}
          className="sr-only"
          {...props}
        />
        <label
          htmlFor={id}
          className={`
          inline-flex items-center justify-center h-6 w-6 rounded border border-primary bg-background 
          ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring 
          focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50
          ${
            checked
              ? 'white-bg border-primary text-primary-foreground'
              : 'hover:bg-accent hover:text-accent-foreground'
          }
          ${disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'}
          ${className}
        `}
        >
          {checked && <Icon name="Checkmark" className="h-6 w-6" />}
        </label>
      </div>
    );
  },
);

Checkbox.displayName = 'Checkbox';

export { Checkbox };
