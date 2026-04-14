import React, { useState, useEffect } from 'react';
import Icon from '../Icon/Icon';
import TablePagination from '../Pagination';

const initialData = Array.from({ length: 50 }, (_, i) => ({
  id: i + 1,
  name: `Item ${i + 1}`,
  description: `Description for item ${i + 1}`,
  category: `Category ${(i % 5) + 1}`,
  price: (i + 1) * 10,
}));

const ReferralTable = () => {
  const [data] = useState(initialData);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const itemsPerPage = 10;

  const filteredData = data.filter(
    (row) =>
      row.name.toLowerCase().includes(search.toLowerCase()) ||
      row.description.toLowerCase().includes(search.toLowerCase()) ||
      row.category.toLowerCase().includes(search.toLowerCase()),
  );

  const paginatedData = filteredData.slice((page - 1) * itemsPerPage, page * itemsPerPage);

  useEffect(() => {
    setPage(1);
  }, [search]);

  return (
    <div className="bg-white rounded-md shadow">
      <div className="p-4">
        <div className="relative w-full">
          <Icon name="Search" className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            placeholder="Search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full border border-gray-100 rounded-md pl-10 pr-3 py-2 focus:outline-none focus:ring-1 focus:ring-primary"
          />
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full border-collapse">
          <thead className="bg-gray-50">
            <tr>
              <th className="py-3 px-4 text-left font-semibold">Name</th>
              <th className="py-3 px-4 text-left font-semibold">Description</th>
              <th className="py-3 px-4 text-left font-semibold">Category</th>
              <th className="py-3 px-4 text-left font-semibold">Price</th>
              <th className="py-3 px-4 text-left font-semibold">Actions</th>
            </tr>
          </thead>

          <tbody>
            {paginatedData.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-6 text-center text-gray-600">
                  No records found
                </td>
              </tr>
            ) : (
              paginatedData.map((row) => (
                <tr key={row.id} className="border-t hover:bg-[var(--bg-hover)]">
                  <td className="py-3 px-4">{row.name}</td>
                  <td className="py-3 px-4">{row.description}</td>
                  <td className="py-3 px-4">{row.category}</td>
                  <td className="py-3 px-4">{row.price}</td>
                  <td className="py-3 px-4 flex gap-2">
                    <button
                      type="button"
                      className="p-2 rounded hover:bg-[var(--bg-hover)]"
                      aria-label="Edit"
                    >
                      <Icon name="Edit" className="w-6 h-6" />
                    </button>
                    <button
                      type="button"
                      className="p-2 rounded hover:bg-[var(--bg-hover)]"
                      aria-label="Delete"
                    >
                      <Icon name="Delete" className="w-6 h-6" />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="mt-4 mb-4">
        <TablePagination
          page={page}
          itemsPerPage={itemsPerPage}
          totalCount={filteredData.length}
          onPageChange={setPage}
        />
      </div>
    </div>
  );
};

export default ReferralTable;
