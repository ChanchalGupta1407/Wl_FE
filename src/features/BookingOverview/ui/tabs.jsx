import React from 'react';

const TabsContext = React.createContext();

const Tabs = ({ children, defaultValue, value, onValueChange, className = '', ...props }) => {
  const [activeTab, setActiveTab] = React.useState(value || defaultValue);

  const handleValueChange = (newValue) => {
    setActiveTab(newValue);
    onValueChange?.(newValue);
  };

  React.useEffect(() => {
    if (value !== undefined) {
      setActiveTab(value);
    }
  }, [value]);

  return (
    <TabsContext.Provider
      value={{
        activeTab,
        onValueChange: handleValueChange,
      }}
    >
      <div className={className} {...props}>
        {children}
      </div>
    </TabsContext.Provider>
  );
};

const TabsList = React.forwardRef(
  ({ className = '', variant = 'default', children, ...props }, ref) => {
    const variantClasses =
      variant === 'solid'
        ? 'flex flex-wrap items-center gap-2 sm:gap-2.5 w-full pb-4 mb-1 border-b-2 border-slate-100'
        : `
        inline-flex items-center justify-start rounded-xl gap-2 p-2 text-slate-500 w-full bg-slate-100/80
        flex-wrap border border-slate-200/50 shadow-inner
      `;

    return (
      <div ref={ref} className={`${variantClasses} ${className}`} {...props}>
        {children}
      </div>
    );
  },
);

TabsList.displayName = 'TabsList';

const TabsTrigger = React.forwardRef(
  ({ className = '', variant = 'default', children, value, ...props }, ref) => {
    const { activeTab, onValueChange } = React.useContext(TabsContext);
    const isActive = activeTab === value;

    const solidClasses = `
        inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-xl py-2.5 px-5 text-sm font-bold
        transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500
        disabled:pointer-events-none disabled:opacity-50 relative
        ${
          isActive
            ? 'bg-[#0d9488] text-white shadow-lg shadow-[#0d9488]/30 scale-105 border border-transparent'
            : 'bg-white text-gray-600 border border-gray-200 hover:border-[#0d9488]/40 hover:bg-[#0d9488]/5 hover:text-[#0d9488]'
        }
      `;

    const defaultClasses = `
        inline-flex items-center justify-center whitespace-nowrap rounded-lg py-2.5 px-6 text-sm font-semibold
        transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500
        disabled:pointer-events-none disabled:opacity-50 relative
        ${isActive ? 'bg-white text-teal-800 shadow-md ring-1 ring-slate-200/50 scale-[1.02]' : 'text-slate-500 hover:text-teal-700 hover:bg-slate-200/50'}
      `;

    return (
      <button
        ref={ref}
        type="button"
        data-state={isActive ? 'active' : 'inactive'}
        className={`${variant === 'solid' ? solidClasses : defaultClasses} ${className}`}
        onClick={() => onValueChange(value)}
        {...props}
      >
        {children}
      </button>
    );
  },
);

TabsTrigger.displayName = 'TabsTrigger';

const TabsContent = React.forwardRef(({ className = '', children, value, ...props }, ref) => {
  const { activeTab } = React.useContext(TabsContext);

  if (activeTab !== value) {
    return null;
  }

  return (
    <div
      ref={ref}
      className={`
        mt-2 ring-offset-background focus-visible:outline-none focus-visible:ring-2 
        focus-visible:ring-ring focus-visible:ring-offset-2
        ${className}
      `}
      {...props}
    >
      {children}
    </div>
  );
});

TabsContent.displayName = 'TabsContent';

export { Tabs, TabsList, TabsTrigger, TabsContent };
