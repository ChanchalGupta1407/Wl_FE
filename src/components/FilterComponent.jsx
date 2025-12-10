import Select from 'react-select';
import BasicDatePicker from './DatePicker';
import Button from './common/Button';
const FilterComponent = ({ filters, onApply, onReset }) => {
  return (
    <div className="w-full px-2 md:px-0 py-2 md:flex justify-between  items-center bg-white rounded-lg shadow-sm border">
      {/* Filter Inputs */}
      <div className="flex flex-col md:flex-row gap-2 md:gap-2 lg:gap-4 items-start md:items-center flex-grow ps-2">
        {filters.map((filter, index) => (
          <div key={index} className="lg:py-2 w-full text-base md:text-[12px] lg:text-base">
            {filter.type === 'date' && (
              <BasicDatePicker
                date={filter.value}
                setDate={filter.onChange}
                placeholderText={filter.placeholder}
              />
            )}

            <div className="w-full">
              {filter.type === 'text' && (
                <input
                  placeholder={filter.placeholder}
                  value={filter.value}
                  onChange={(e) => filter.onChange(e.target.value)}
                  className="w-full h-9  bg-white rounded-md shadow-sm border border-gray-300 p-2 text-base md:text-[12px] lg:text-base"
                />
              )}
            </div>
            <div className="w-full text-nowrap text-base md:text-[12px] lg:text-base">
              {filter.type === 'select' && (
                <Select
                  options={filter.options}
                  value={filter.options.find((opt) => opt.value === filter.value) || null}
                  onChange={(selected) => filter.onChange(selected?.value || null)}
                  placeholder={filter.placeholder}
                  styles={{
                    control: (base) => ({
                      ...base,
                      height: '30px', // Set height
                      // border: "2px solid #6b7280",
                      borderRadius: '4px',
                      boxShadow: 'none',
                      '&:hover': {
                        borderColor: '#10b981',
                      },
                    }),
                    placeholder: (base) => ({
                      ...base,
                      color: '#9ca3af',
                      // fontSize: "12px",
                    }),
                    menu: (base) => ({
                      ...base,
                      borderRadius: '4px',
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
          </div>
        ))}
      </div>
      {/* Apply Button */}
      <div className="mx-1 px-2 flex justify-center md:justify-between gap-2 py-3 lg:py-1">
        {onReset && (
          <Button
            onClick={onReset}
            className="text-sm lg:text-base border border-gray-300 bg-gradient-to-b from-emerald-600 to-emerald-700 h-9 w-20 lg:w-24 lg:h-10 lg:font-medium rounded-lg white-text"
          >
            Reset
          </Button>
        )}
        {onApply && (
          <Button
            onClick={onApply}
            className="modern-btn bg-primary text-sm lg:text-base h-9 w-20 lg:w-24 lg:h-10 lg:font-bold mt-0.5 py-1 px-4 rounded-lg shadow-md transition-all duration-300 ease-in-out"
          >
            Apply
          </Button>
        )}
      </div>
    </div>
  );
};

export default FilterComponent;
