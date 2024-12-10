import { IconButton } from "@mui/material";
import FilterComponent from "./FilterComponent";
import TablePagination from "./Pagination";
const DataTable = ({
  columns,
  data,
  onRowClick,
  actions,
  keyField = "id",
  filters,
  onApplyFilters,
}) => {
  return (
    <>
    <div className="grid w-full h-full bg-white items-center rounded-lg shadow-lg">
      <div className="justify-between items-center  w-full h-fit">
      <FilterComponent filters={filters} onApply={onApplyFilters} />
      </div>
      <div className=" m-0 p-0 gap-0 ">
        <table className="min-w-full text-left text-sm">
          <thead className="background text-white uppercase text-xs">
            <tr>
              {columns.map((col, index) => (
                <th key={index} className="py-3 px-6">
                  {col.label}
                </th>
              ))}
              {actions && actions.length > 0 && (
                <th className="py-3 px-6">Actions</th>
              )}
            </tr>
          </thead>
          <tbody className="bg-white">
            {data.map((row, rowIndex) => (
              <tr
                key={row[keyField] || rowIndex}
                className={`hover:bg-gray-100 transition duration-300 ${
                  rowIndex % 2 === 0 ? "bg-gray-100" : "bg-white"
                }`}
                onClick={() => onRowClick && onRowClick(row[keyField])}
              >
                {columns.map((col, colIndex) => (
                  <td key={colIndex} className="py-4 px-6">
                    {col.render
                      ? col.render(row[col.field], row)
                      : row[col.field]}
                  </td>
                ))}
                {actions && (
                  <td className="py-4 px-6">
                    {actions.map((action, actionIndex) => (
                      <IconButton
                        key={actionIndex}
                        onClick={(e) => {
                          e.stopPropagation(); // Prevent row click
                          action.onClick(row);
                        }}
                      >
                        {action.icon}
                      </IconButton>
                    ))}
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
    <div className="mt-4">
      <TablePagination/>
    </div>
    </>
  );
};

export default DataTable;
