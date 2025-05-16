import Select from "react-select";
import BasicDatePicker from "./DatePicker";
const FilterComponent = ({ filters, onApply }) => {
  return (
    <div className="w-full mx-1 flex justify-between items-center bg-white rounded-lg shadow-sm border">
      {/* Filter Inputs */}
      <div className="flex flex-col md:flex-row gap-4 items-start md:items-center flex-grow ps-2">
       
          {filters.map((filter, index) => (
            <div key={index} className="lg:py-2 w-full">
              {filter.type === "date" && (
                <BasicDatePicker
                  date={filter.value}
                  setDate={filter.onChange}
                  placeholderText={filter.placeholder}
                />
              )}
             
           
              <div className="w-full">
                {filter.type === "text" && (
                  <input
                    placeholder={filter.placeholder}
                    value={filter.value}
                    onChange={(e) => filter.onChange(e.target.value)}
                    className="w-full h-9  bg-white rounded-md shadow-sm border border-gray-300 p-2"
                  />
                )}
              </div>
              <div className="w-full">
                {filter.type === "select" && (
                  <Select
                    options={filter.options}
                    value={filter.value}
                    onChange={filter.onChange}
                    placeholder={filter.placeholder}
                    styles={{
                      control: (base) => ({
                        ...base,
                        height: "30px", // Set height
                        // border: "2px solid #6b7280",
                        borderRadius: "4px",
                        boxShadow: "none",
                        "&:hover": {
                          borderColor: "#10b981",
                        },
                      }),
                      placeholder: (base) => ({
                        ...base,
                        color: "#9ca3af",
                        fontSize: "14px",
                      }),
                      menu: (base) => ({
                        ...base,
                        borderRadius: "4px",
                        backgroundColor: "#f9fafb",
                        zIndex: 10,
                      }),
                      option: (base, state) => ({
                        ...base,
                        backgroundColor: state.isFocused
                          ? "#d1fae5"
                          : "#ffffff",
                        color: "#111827",
                        padding: "10px",
                        cursor: "pointer",
                      }),
                    }}
                  />
                )}
              </div>
            </div>
          ))}
  
      </div>
      {/* Apply Button */}
      <div className="mx-1 px-2 py-6 lg:py-1">
        {onApply && (
          <button className="modern-btn bg-primary w-24 h-10 font-bold mt-0.5 py-1 px-4 rounded-lg shadow-md transition-all duration-300 ease-in-out">
            Apply
          </button>
        )}
      </div>
    </div>
  );
};

export default FilterComponent;
