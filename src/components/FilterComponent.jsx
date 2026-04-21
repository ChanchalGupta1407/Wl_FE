import BasicDatePicker from './DatePicker';
import Button from './common/Button';
import Icon from './Icon/Icon';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../features/BookingOverview/ui/select';

const FilterComponent = ({ filters, onApply, onReset }) => {
  const isFilterActive = filters.some((f) => {
    if (f.type === 'text') return f.value !== '';
    if (f.type === 'checkbox') return f.value === true;
    if (f.type === 'select') return f.value !== '' && f.value !== null;
    if (f.type === 'date') return f.value !== '' && f.value !== null;
    return false;
  });

  return (
    <div className="w-full px-2 md:px-0 py-2 flex flex-col md:flex-row items-center justify-between bg-white rounded-lg shadow-sm border gap-2">

      {/* LEFT: Search Bar */}
      <div className="ml-[10px] w-full md:w-1/2">
        {filters
          .filter((f) => f.type === 'text')
          .map((filter, index) => (
            <div key={index} className="relative w-full">
              <Icon
                name="Search"
                className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400"
              />
              <input
                placeholder={filter.placeholder}
                value={filter.value}
                onChange={(e) => filter.onChange(e.target.value)}
                className="w-full h-9 bg-white rounded-md shadow-sm border border-gray-100 pl-10 pr-4"
              />
            </div>
          ))}
      </div>

      {/* RIGHT: Other Filters */}
      <div className="flex flex-wrap md:flex-nowrap items-center gap-3">
        {filters
          .filter((f) => f.type !== 'text')
          .map((filter, index) => (
            <div key={index} className="flex items-center whitespace-nowrap">

              {filter.type === 'checkbox' && (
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

              {filter.type === 'select' && (
                <Select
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

              {filter.type === 'date' && (
                <BasicDatePicker
                  value={filter.value || null}
                  onChange={(val) => filter.onChange(val)}
                  placeholder={filter.placeholder}
                />
              )}

            </div>
          ))}

        {/* Buttons */}
        <div className="flex items-center gap-2 mr-2">
          {onReset && isFilterActive && (
            <Button
              onClick={onReset}
              className="h-9 px-4 bg-[#0d9488] text-white rounded"
            >
              Reset
            </Button>
          )}
          {onApply && (
            <Button
              onClick={onApply}
              className="h-9 px-4 bg-[#0d9488] text-white rounded"
            >
              Apply
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};

export default FilterComponent;