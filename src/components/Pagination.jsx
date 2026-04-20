import React from 'react';
import PropTypes from 'prop-types';

export default function TablePagination({
  page = 1,
  totalCount = 0,
  itemsPerPage = 10,
  onPageChange = () => {},
  variant = 'default',
}) {
  const totalPages = Math.max(1, Math.ceil(totalCount / itemsPerPage));
  const currentPage = Math.min(Math.max(1, page), totalPages);

  const changePage = (p) => {
    if (p >= 1 && p <= totalPages && p !== currentPage) {
      onPageChange(p);
      window.scrollTo({ top: 0, behavior: 'smooth' });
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
    <div
      className={
        variant === 'workspace'
          ? 'flex items-center justify-center gap-3 py-6'
          : 'flex flex-wrap items-center justify-end mr-2 gap-2 p-2'
      }
    >
      <button
        onClick={() => changePage(currentPage - 1)}
        disabled={currentPage === 1}
        className={
          variant === 'workspace'
            ? 'px-4 py-2 rounded-lg border border-gray-200 bg-white hover:bg-gray-100 transition disabled:opacity-40'
            : 'px-3 py-1 rounded-md border bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed bg-white text-black hover:bg-[var(--teal-hover)]'
        }
      >
        Prev
      </button>

      {pages.map((p, idx) =>
        typeof p === 'string' ? (
          <span key={p + idx} className="px-2 text-gray-600 select-none">
            …
          </span>
        ) : (
          <PageButton
            key={p}
            page={p}
            currentPage={currentPage}
            onClick={changePage}
            variant={variant}
          />
        ),
      )}

      <button
        onClick={() => changePage(currentPage + 1)}
        disabled={currentPage === totalPages}
        className={
          variant === 'workspace'
            ? 'px-4 py-2 rounded-lg border border-gray-200 bg-white hover:bg-gray-100 transition disabled:opacity-40'
            : 'px-3 py-1 rounded-md border bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed bg-white text-black hover:bg-[var(--teal-hover)]'
        }
      >
        Next
      </button>
    </div>
  );
}

function PageButton({ page, currentPage, onClick, variant }) {
  const isActive = page === currentPage;

  if (variant === 'workspace') {
    return (
      <button
        onClick={() => onClick(page)}
        className={`w-8 h-8 rounded-lg border text-sm font-medium transition
      ${
        isActive
          ? 'bg-[#0d9488] text-white border-primary shadow-md'
          : 'bg-white border-gray-200 hover:bg-gray-100'
      }`}
      >
        {page}
      </button>
    );
  }

  return (
    <button
      onClick={() => onClick(page)}
      aria-current={isActive ? 'page' : undefined}
      className={`px-3 py-1 rounded-md border border-primary
      ${
        isActive
          ? 'font-bold text-[#0d9488] bg-gray-50'
          : 'bg-white text-black hover:bg-[var(--teal-hover)]'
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
