import React from 'react';
import PropTypes from 'prop-types';

export default function TablePagination({
  page = 1,
  totalCount = 0,
  itemsPerPage = 10,
  onPageChange = () => {},
}) {
  const safePage = Math.max(1, Number(page) || 1);
  const safeItemsPerPage = Math.max(1, Number(itemsPerPage) || 10);
  const safeTotalCount = Math.max(0, Number(totalCount) || 0);

  const totalPages = Math.max(1, Math.ceil(safeTotalCount / safeItemsPerPage));

  const currentPage = Math.min(safePage, totalPages);

  const changePage = (p) => {
    if (p >= 1 && p <= totalPages) onPageChange(p);
  };

  const getPages = () => {
    const pages = [];
    const startPages = [1, 2].filter((p) => p <= totalPages);
    const endPages = [totalPages - 1, totalPages].filter(
      (p) => p > 2 && p > startPages[startPages.length - 1],
    );

    if (!startPages.includes(currentPage) && currentPage > 2 && currentPage < totalPages - 1) {
      pages.push(currentPage);
    }

    return {
      startPages,
      middle: pages,
      endPages,
    };
  };

  const { startPages, middle, endPages } = getPages();

  return (
    <div className="flex flex-wrap items-center justify-center gap-2 p-2">
      <button
        onClick={() => changePage(currentPage - 1)}
        disabled={currentPage === 1}
        className="px-3 py-1 rounded-md border bg-gray 
          disabled:opacity-50 disabled:cursor-not-allowed white-bg black-text hover:bg-[var(--teal-hover)]"
      >
        Prev
      </button>

      {startPages.map((p) => (
        <PageButton key={p} page={p} currentPage={currentPage} onClick={changePage} />
      ))}

      {currentPage > 3 && totalPages > 4 && <span className="px-2 text-gray">…</span>}

      {middle.map((p) => (
        <PageButton key={p} page={p} currentPage={currentPage} onClick={changePage} />
      ))}

      {currentPage < totalPages - 2 && totalPages > 4 && <span className="px-2 text-gray">…</span>}

      {endPages.map((p) => (
        <PageButton key={p} page={p} currentPage={currentPage} onClick={changePage} />
      ))}

      <button
        onClick={() => changePage(currentPage + 1)}
        disabled={currentPage === totalPages}
        className="px-3 py-1 rounded-md border bg-gray 
          disabled:opacity-50 disabled:cursor-not-allowed white-bg black-text hover:bg-[var(--teal-hover)] "
      >
        Next
      </button>
    </div>
  );
}

function PageButton({ page, currentPage, onClick }) {
  const isActive = page === currentPage;

  return (
    <button
      onClick={() => onClick(page)}
      className={`px-3 py-1 rounded-md border border-primary
        ${isActive ? 'font-bold text-teal-primary bg-gray' : 'white-bg black-text hover:bg-[var(--teal-hover)]'}`}
      aria-current={isActive ? 'page' : undefined}
    >
      {page}
    </button>
  );
}

TablePagination.propTypes = {
  page: PropTypes.number,
  totalCount: PropTypes.number,
  itemsPerPage: PropTypes.number,
  onPageChange: PropTypes.func,
};
