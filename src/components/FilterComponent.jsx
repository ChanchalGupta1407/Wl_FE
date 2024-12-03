import Select from "react-select";
import BasicDatePicker from "./DatePicker";
const FilterComponent = ({ filters, onApply }) => {
  return (
    <div className="w-full mx-1 flex justify-between">
      {/* Filter Inputs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:w-11/12">
        {filters.map((filter, index) => (
          <div key={index} className="lg:py-2">
            {filter.type === "date" && (
              <BasicDatePicker
                date={filter.value}
                setDate={filter.onChange}
                placeholderText={filter.placeholder}
              />
            )}

            {filter.type === "text" && (
              <input
                placeholder={filter.placeholder}
                value={filter.value}
                onChange={(e) => filter.onChange(e.target.value)}
                className="w-full h-9  bg-white rounded-md shadow-sm border border-gray-300 p-2"
              />
            )}

            {filter.type === "select" && (
              <Select
                options={filter.options}
                value={filter.value}
                onChange={filter.onChange}
                placeholder={filter.placeholder}
                styles={{
                  control: (base) => ({
                    ...base,
                    height: '35px', // Set height
                    border: '2px solid #6b7280', 
                    borderRadius: '8px', 
                    boxShadow: 'none', 
                    '&:hover': {
                      borderColor: '#10b981', 
                    },
                  }),
                  placeholder: (base) => ({
                    ...base,
                    color: '#9ca3af', 
                    fontSize: '14px', 
                  }),
                  menu: (base) => ({
                    ...base,
                    borderRadius: '8px',
                    backgroundColor: '#f9fafb', 
                    zIndex: 10, 
                  }),
                  option: (base, state) => ({
                    ...base,
                    backgroundColor: state.isFocused ? '#d1fae5' : '#ffffff', 
                    color: '#111827', 
                    padding: '10px', 
                    cursor: 'pointer',
                  }),
                }}
              />
            )}
          </div>
        ))}
      </div>

      {/* Apply Button */}
      <div className="mx-1 px-2 py-6 lg:py-1">
        {onApply && (
          <button className="button w-24 h-10 text-white font-bold mt-0.5 py-1 px-4 rounded-lg shadow-md transition-all duration-300 ease-in-out">
          Apply
        </button>
        )}
      </div>
    </div>
  );
};

export default FilterComponent;
