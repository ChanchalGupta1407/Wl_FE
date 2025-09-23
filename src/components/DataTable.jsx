import { IconButton } from "@mui/material";
import FilterComponent from "./FilterComponent";
import TablePagination from "./Pagination";
const DataTable = ({
  columns,
  data = [],
  onRowClick,
  actions = [],
  keyField = "id",
  filters = [],
  onApplyFilters,
  page = 1,
  itemsPerPage = 10,
  totalCount = 0,  
  onPageChange,
}) => {

  const totalCountNum = Number(totalCount) || 0;
  const itemsPerPageNum = Number(itemsPerPage) || 10;

  return (
    <>
      <div className="w-full h-full">
        <div className="justify-between items-center pb-3 w-full h-fit">
          <FilterComponent filters={filters} onApply={onApplyFilters} />
        </div>
        <div className="w-full overflow-auto rounded-lg border animate-fade-in">
          <table className="min-w-full text-left text-sm bg-[#f5f8fc]">
            <thead className="background text-[#047857] uppercase text-xs border-b text-nowrap">
              <tr>
                {columns.map((col, index) => (
                  <th key={index} className="py-3 px-6">
                    {col.label}
                  </th>
                ))}
                {actions && actions.length > 0 && (
                  <th className="py-3 px-4">Actions</th>
                )}
              </tr>
            </thead>
            <tbody className="bg-white">
              {data.length === 0 ? (
                <tr>
                  <td
                    colSpan={
                      columns.length + (actions && actions.length > 0 ? 1 : 0)
                    }
                    className="text-center py-4 text-gray-500"
                  >
                    No records found.
                  </td>
                </tr>
              ) : (
                data.map((row, rowIndex) => (
                  <tr
                    key={row[keyField] || rowIndex}
                    className={`hover:bg-gray-100 transition duration-300 ${
                      rowIndex % 2 === 0 ? "bg-gray-100" : "bg-white"
                    }`}
                    onClick={() => onRowClick && onRowClick(row[keyField])}
                  >
                    {columns.map((col, colIndex) => {
                      const columnKey = col.key || col.field;
                      return (
                        <td key={colIndex} className="py-4 px-6">
                          {col.render
                            ? col.render(row[columnKey], row)
                            : row[columnKey]}
                        </td>
                      );
                    })}

                    {actions && (
                      <td className="py-4 px-6">
                        {actions.map((action, actionIndex) => (
                          <IconButton
                            key={actionIndex}
                            onClick={(e) => {
                              e.stopPropagation();
                              action.onClick(row);
                            }}
                          >
                            {action.icon}
                          </IconButton>
                        ))}
                      </td>
                    )}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
      <div className="mt-4">
        <TablePagination
          page={Number(page) || 1}
          totalCount={totalCountNum}
          itemsPerPage={itemsPerPageNum}
          onPageChange={onPageChange}
        />
      </div>
    </>
  );
};

export default DataTable;