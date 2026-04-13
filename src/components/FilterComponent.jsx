import BasicDatePicker from './DatePicker';
import Button from './common/Button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../features/BookingOverview/ui/select';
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
                  className="w-full h-9  bg-white rounded-md shadow-sm border border-gray-100 p-2 text-base md:text-[12px] lg:text-base"
                />
              )}
              {filter.type === 'checkbox' && (
                <label className="flex items-center gap-2 h-9 p-2 text-sm text-gray-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={filter.value || false}
                    onChange={(e) => filter.onChange(e.target.checked)}
                    className="w-4 h-4 text-[#0d9488] bg-gray-100 border-gray-300 rounded focus:ring-primary"
                  />
                  {filter.label}
                </label>
              )}
            </div>
            <div className="w-full text-nowrap text-base md:text-[12px] lg:text-base">
              {filter.type === 'select' && (
                <Select
                  variant="modern"
                  value={filter.value || ''}
                  onValueChange={(val) => filter.onChange(val)}
                >
                  <SelectTrigger className="h-9 text-sm">
                    <SelectValue placeholder={filter.placeholder} />
                  </SelectTrigger>

                  <SelectContent>
                    {filter.options.map((opt) => (
                      <SelectItem key={opt.value} value={opt.value}>
                        {opt.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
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
            className="text-sm lg:text-base border border-gray-100 bg-[#0d9488] h-9 w-20 lg:w-24 lg:h-10 lg:font-medium rounded-lg text-white"
          >
            Reset
          </Button>
        )}
        {onApply && (
          <Button
            onClick={onApply}
            className="modern-btn bg-[#0d9488] text-sm lg:text-base h-9 w-20 lg:w-24 lg:h-10 lg:font-bold mt-0.5 py-1 px-4 rounded-lg shadow-md transition-all duration-300 ease-in-out"
          >
            Apply
          </Button>
        )}
      </div>
    </div>
  );
};

export default FilterComponent;
