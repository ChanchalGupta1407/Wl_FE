import React from 'react';
import PropTypes from 'prop-types';

export default function TablePagination({
  page = 1,
  totalCount = 0,
  itemsPerPage = 10,
  onPageChange = () => {},
}) {
  const totalPages = Math.max(1, Math.ceil(totalCount / itemsPerPage));
  const currentPage = Math.min(Math.max(1, page), totalPages);

  const changePage = (p) => {
    if (p >= 1 && p <= totalPages && p !== currentPage) {
      onPageChange(p);
    }
  };

  const getVisiblePages = () => {
    if (totalPages <= 5) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }

    const pages = [1, 2];

    if (currentPage > 3 && currentPage < totalPages - 2) {
      pages.push('start-ellipsis', currentPage, 'end-ellipsis');
    } else if (currentPage >= totalPages - 2) {
      pages.push('start-ellipsis');
    }

    pages.push(totalPages - 1, totalPages);

    return pages;
  };

  const pages = getVisiblePages();

  return (
    <div className="flex flex-wrap items-center justify-center gap-2 p-2">
      <button
        onClick={() => changePage(currentPage - 1)}
        disabled={currentPage === 1}
        className="px-3 py-1 rounded-md border bg-gray
          disabled:opacity-50 disabled:cursor-not-allowed
          white-bg black-text hover:bg-[var(--teal-hover)]"
      >
        Prev
      </button>

      {pages.map((p, idx) =>
        typeof p === 'string' ? (
          <span key={p + idx} className="px-2 text-gray select-none">
            …
          </span>
        ) : (
          <PageButton key={p} page={p} currentPage={currentPage} onClick={changePage} />
        ),
      )}

      <button
        onClick={() => changePage(currentPage + 1)}
        disabled={currentPage === totalPages}
        className="px-3 py-1 rounded-md border bg-gray
          disabled:opacity-50 disabled:cursor-not-allowed
          white-bg black-text hover:bg-[var(--teal-hover)]"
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
      aria-current={isActive ? 'page' : undefined}
      className={`px-3 py-1 rounded-md border border-primary
        ${
          isActive
            ? 'font-bold text-teal-primary bg-gray'
            : 'white-bg black-text hover:bg-[var(--teal-hover)]'
        }`}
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
