
export default function VisitorHeader() {
  return (
    <div className="px-2">
        <div className="p-1 font-bold font-serif text-2xl ">
          VISITOR ANALYTICS
        </div>
        <div className="flex gap-4 mt-2">
          <div className="flex flex-col">
            <label className="font-semibold text-gray-600">By Country</label>
            <select
              value={selectedCountry}
              onChange={handleCountryChange}
              className="border border-gray-300 rounded p-2 bg-white text-gray-700"
            >
              {CountryOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
          <div className="flex flex-col">
            <label className="font-semibold text-gray-600">By Days</label>
            <select
              value={selectedDays}
              onChange={handleDaysChange}
              className="border border-gray-300 rounded p-2 bg-white text-gray-700"
            >
              {DaysOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>
  )
}
