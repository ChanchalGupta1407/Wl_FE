import React from 'react';
import Icon from '../../../components/Icon/Icon';

const Checkbox = React.forwardRef(
  (
    {
      className = '',
      checked = false,
      onCheckedChange,
      disabled = false,
      id,
      ...props
    },
    ref
  ) => {
    const handleChange = (event) => {
      if (!disabled) {
        onCheckedChange?.(event.target.checked);
      }
    };

    return (
      <div className="relative flex items-center">
        {/* Hidden native checkbox for accessibility */}
        <input
          ref={ref}
          type="checkbox"
          id={id}
          checked={checked}
          onChange={handleChange}
          disabled={disabled}
          className="sr-only peer"
          {...props}
        />

        {/* Custom checkbox */}
        <label
          htmlFor={id}
          className={`
            flex items-center justify-center
            h-5 w-5 sm:h-6 sm:w-6
            rounded border border-primary
            bg-white
            transition-all duration-150
            ring-offset-background
            focus-visible:outline-none
            focus-visible:ring-2 focus-visible:ring-teal-primary
            focus-visible:ring-offset-2

            peer-hover:bg-teal-50
            peer-active:scale-95

            ${
              checked
                ? 'bg-teal-primary border-teal-primary'
                : 'hover:border-teal-primary'
            }

            ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
            ${className}
          `}
        >
          {checked && (
            <Icon
              name="Checkmark"
              className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-white"
            />
          )}
        </label>
      </div>
    );
  }
);

Checkbox.displayName = 'Checkbox';

export { Checkbox };
