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
    <div className="w-full px-2 md:px-0 py-2 flex flex-col md:flex-row items-center justify-between bg-white rounded-lg shadow-sm border gap-2">

      {/* LEFT: Search Bar */}
      <div className="ml-[10px] w-full md:w-1/2">
        {filters
          .filter((f) => f.type === "text")
          .map((filter, index) => (
            <input
              key={index}
              placeholder={filter.placeholder}
              value={filter.value}
              onChange={(e) => filter.onChange(e.target.value)}
              className="w-full h-9 bg-white rounded-md shadow-sm border border-gray-100 p-2"
            />
          ))}
      </div>

      {/* RIGHT: Other Filters */}
      <div className="flex flex-wrap md:flex-nowrap items-center gap-3">
        {filters
          .filter((f) => f.type !== "text")
          .map((filter, index) => (
            <div key={index} className="flex items-center whitespace-nowrap">

              {filter.type === "checkbox" && (
                <label className="flex items-center gap-2 text-sm cursor-pointer">
                  <input
                    type="checkbox"
                    checked={filter.value || false}
                    onChange={(e) => filter.onChange(e.target.checked)}
                    className="w-4 h-4 text-[#0d9488] rounded"
                  />
                  {filter.label}
                </label>
              )}

              {filter.type === "select" && (
                <Select
                  value={filter.value || ""}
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
          ))}

        {/* Buttons */}
        <div className="flex items-center gap-2 mr-2">
          {onReset && (
            <Button className="h-9 px-4 bg-[#0d9488] text-white">
              Reset
            </Button>
          )}
          {onApply && (
            <Button className="h-9 px-4 bg-[#0d9488] text-white">
              Apply
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};

export default FilterComponent;
