import React from 'react';
import { Check } from 'lucide-react';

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
          inline-flex items-center justify-center h-4 w-4 rounded border border-input bg-background 
          ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring 
          focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50
          ${
            checked
              ? 'bg-primary border-primary text-primary-foreground'
              : 'hover:bg-accent hover:text-accent-foreground'
          }
          ${disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'}
          ${className}
        `}
        >
          {
            checked && (
              <Check className="h-3 w-3" />
            ) /* TODO: Replace with Deotech Solutions Icon. */
          }
        </label>
      </div>
    );
  },
);

Checkbox.displayName = 'Checkbox';

export { Checkbox };
