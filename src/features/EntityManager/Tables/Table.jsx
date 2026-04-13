import * as React from 'react';
import { useGetTablesForEntityQuery } from '@/store/services/entityManagerApi';

// Utility function
function createData(table_no, occupancy, isAvailable) {
  return { table_no, occupancy, isAvailable };
}

const SittingChart = ({ checked, selectedTable }) => {
  // fetching data using RTK Query
  const { data: seatMapData } = useGetTablesForEntityQuery();

  // extracting table data from API response
  const totalTables = seatMapData?.data ?? [];

  // preparing row data
  const rowData = totalTables
    .filter((table) => (checked ? table.isAvailable === true : true))
    .filter((table) => (selectedTable ? table.table_no === selectedTable : true))
    .map((table) => createData(table.table_no, table.occupancy, table.isAvailable));

  return (
    <div className="max-h-[400px] overflow-auto border rounded-md shadow-sm bg-white">
      <table className="min-w-[300px] max-w-[500px] w-full border-collapse">
        <thead className="sticky top-0 bg-white z-10">
          <tr>
            <th className="px-4 py-3 text-sm font-semibold text-left border-b">Table</th>
            <th className="px-4 py-3 text-sm font-semibold text-center border-b">Availability</th>
            <th className="px-4 py-3 text-sm font-semibold text-right border-b">Seat Count</th>
          </tr>
        </thead>

        <tbody>
          {rowData.map((row) => (
            <tr key={row.table_no} className="last:border-b-0 border-b hover:bg-[var(--bg-hover)]">
              <td className="px-4 py-3 text-left">{row.table_no}</td>

              <td className="px-4 py-3 text-center">
                <span
                  className={`inline-block w-[14px] h-[14px] rounded-full ${
                    row.isAvailable ? 'bg-green-500' : 'bg-red-500'
                  }`}
                />
              </td>

              <td className="px-4 py-3 text-right">{row.occupancy}</td>
            </tr>
          ))}

          {rowData.length === 0 && (
            <tr>
              <td colSpan={3} className="px-4 py-6 text-center text-sm text-gray-600">
                No tables found
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
};

export default SittingChart;
