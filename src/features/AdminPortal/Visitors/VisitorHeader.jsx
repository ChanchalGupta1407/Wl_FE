import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../../BookingOverview/ui/select';

export default function VisitorHeader() {
  return (
    <div className="px-2">
      <div className="p-1 font-bold font-serif text-2xl ">VISITOR ANALYTICS</div>
      <div className="flex gap-4 mt-2">
        <div className="flex flex-col">
          <label className="font-semibold text-gray-600">By Country</label>
          <Select
            variant="modern"
            value={selectedCountry || ''}
            onValueChange={(val) => handleCountryChange({ target: { value: val } })}
          >
            <SelectTrigger className="border border-gray-300 rounded p-2 bg-white text-gray-700 text-sm">
              <SelectValue placeholder="Select Country" />
            </SelectTrigger>

            <SelectContent>
              {CountryOptions.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="flex flex-col">
          <label className="font-semibold text-gray-600">By Days</label>
          <Select
            variant="modern"
            value={selectedDays || ''}
            onValueChange={(val) => handleDaysChange({ target: { value: val } })}
          >
            <SelectTrigger className="border border-gray-300 rounded p-2 bg-white text-gray-700 text-sm">
              <SelectValue placeholder="Select Days" />
            </SelectTrigger>

            <SelectContent>
              {DaysOptions.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
    </div>
  );
}
