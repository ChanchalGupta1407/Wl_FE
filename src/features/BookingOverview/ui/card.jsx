import React from 'react';

const Card = React.forwardRef(({ className = '', children, ...props }, ref) => {
  return (
    <div
      ref={ref}
      className={`
        rounded-2xl bg-white text-card-foreground shadow-sm border border-gray-100
        ${className}
      `}
      {...props}
    >
      {children}
    </div>
  );
});

Card.displayName = 'Card';

const CardHeader = React.forwardRef(({ className = '', children, ...props }, ref) => {
  return (
    <div
      ref={ref}
      className={`
        flex flex-col space-y-1.5 md:p-6 px-6 py-4
        ${className}
      `}
      {...props}
    >
      {children}
    </div>
  );
});

CardHeader.displayName = 'CardHeader';

const CardTitle = React.forwardRef(({ className = '', children, ...props }, ref) => {
  return (
    <h2
      ref={ref}
      className={`
        text-xl font-bold leading-none tracking-normal text-teal-primary 
        ${className}
      `}
      {...props}
    >
      {children}
    </h2>
  );
});

CardTitle.displayName = 'CardTitle';

const CardDescription = React.forwardRef(({ className = '', children, ...props }, ref) => {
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

CardDescription.displayName = 'CardDescription';

const CardContent = React.forwardRef(({ className = '', children, ...props }, ref) => {
  return (
    <div
      ref={ref}
      className={`
         pt-0
        ${className}
      `}
      {...props}
    >
      {children}
    </div>
  );
});

CardContent.displayName = 'CardContent';

const CardFooter = React.forwardRef(({ className = '', children, ...props }, ref) => {
  return (
    <div
      ref={ref}
      className={`
        flex items-center px-6 py-2 pt-0
        ${className}
      `}
      {...props}
    >
      {children}
    </div>
  );
});

CardFooter.displayName = 'CardFooter';

export { Card, CardHeader, CardFooter, CardTitle, CardDescription, CardContent };
