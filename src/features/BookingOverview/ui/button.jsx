import React from 'react';

const Button = React.forwardRef(
  (
    {
      className = '',
      variant = 'default',
      size = 'default',
      children,
      disabled = false,
      onClick,
      type = 'button',
      ...props
    },
    ref,
  ) => {
    const baseClasses =
      'inline-flex items-center justify-center rounded-md md:text-sm text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none';

    const variants = {
      default: 'bg-[#0d9488] text-white hover:bg-[#0d9488]/90',
      destructive: 'bg-destructive text-destructive-foreground hover:bg-destructive/90',
      outline: 'border border-input hover:bg-accent hover:text-accent-foreground',
      secondary: 'bg-secondary text-secondary-foreground hover:bg-secondary/80',
      ghost: 'hover:bg-accent hover:text-accent-foreground',
      link: 'underline-offset-4 hover:underline text-[#0d9488]',
      teal: 'bg-teal-600 text-white hover:bg-teal-700 focus:ring-teal-500',
      tealOutline:
        'bg-white text-[#0d9488] border border-[#0d9488] hover:bg-[#f0fdfa] focus:ring-[#0d9488]',
      amber: 'bg-amber-500 text-white border border-amber-500 hover:bg-amber-600',
      amberOutline: 'bg-white text-amber-700 border border-amber-300 hover:bg-amber-50',
      red: 'bg-red-600 text-white border border-red-600 hover:bg-red-700',
      redOutline: 'bg-white text-red-600 border border-red-300 hover:bg-red-50',
      white: '!bg-white !hover:bg-white text-[#0d9488]',
      closeButton: 'bg-transparent hover:bg-transparent text-[#0d9488] hover:text-slate-700',
    };

    const sizes = {
      default: 'h-10 py-1 px-4',
      md: 'h-10 py-2 px-4',
      sm: 'h-9 px-3 rounded-md',
      lg: 'h-11 px-8 rounded-md',
      icon: 'h-10 w-10',
      homeButton: 'h-8 py-0.5 px-4',
      card: 'h-11 md:h-9 px-4 rounded-lg text-sm font-semibold',
      // Meets the 44px minimum touch target and grows with its content. `default` pins h-10, which
      // silently overrides any py-* written at the call site — use this for primary actions on
      // touch surfaces instead of changing `default`, which would resize every button in the app.
      touch: 'min-h-[44px] h-auto py-2.5 px-5',
    };

    const variantClass = variants[variant] || variants.default;
    const sizeClass = sizes[size] || sizes.default;

    return (
      <button
        className={`${baseClasses} ${variantClass} ${sizeClass} ${className}`}
        ref={ref}
        disabled={disabled}
        onClick={onClick}
        type={type}
        {...props}
      >
        {children}
      </button>
    );
  },
);

Button.displayName = 'Button';

export { Button };
