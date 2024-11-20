import React, { useState } from "react";
import { IconButton } from "@mui/material";
import { Visibility as VisibilityIcon } from "@mui/icons-material";
import FilterComponent from "./FilterComponent";

const DataTable = ({ columns, data, onRowClick, actions, keyField = "id", filters, onApplyFilters }) => {

  return (
    <div className="bg-slate-50 rounded-lg shadow-lg grid grid-cols-1  p-4  mt-10 ml-20 w-full md:w-3/4 lg:w-3/4 xl:w-3/4 sm:w-9/12">
      <FilterComponent filters={filters} onApply={onApplyFilters} />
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
  );
};

export default DataTable;
