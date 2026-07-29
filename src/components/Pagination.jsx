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
    if (totalPages <= 7) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }

    const pages = new Set([1, totalPages]);

    // Always show current page and 1 neighbour on each side
    for (let i = Math.max(2, currentPage - 1); i <= Math.min(totalPages - 1, currentPage + 1); i++) {
      pages.add(i);
    }

    const sorted = Array.from(pages).sort((a, b) => a - b);
    const result = [];

    for (let i = 0; i < sorted.length; i++) {
      if (i > 0 && sorted[i] - sorted[i - 1] === 2) {
        // Gap of exactly 1 — fill it in (avoids pointless ellipsis)
        result.push(sorted[i] - 1);
      } else if (i > 0 && sorted[i] - sorted[i - 1] > 2) {
        result.push('ellipsis-' + i);
      }
      result.push(sorted[i]);
    }

    return result;
  };

  const pages = getVisiblePages();

  return (
    <div
      className={
        variant === 'workspace'
          ? 'flex items-center justify-center gap-3 py-6 overflow-x-auto scrollbar-hide'
          : 'flex items-center justify-center md:justify-end gap-1 md:gap-2 p-2 overflow-x-auto scrollbar-hide w-full'
      }
    >
      <button
        onClick={() => changePage(currentPage - 1)}
        disabled={currentPage === 1}
        className={
          variant === 'workspace'
            ? 'shrink-0 px-4 py-2 rounded-lg border border-gray-200 bg-white hover:bg-gray-100 transition disabled:opacity-40'
            : 'shrink-0 px-2 md:px-3 py-1 rounded-md border disabled:opacity-50 disabled:cursor-not-allowed bg-white text-black hover:bg-[var(--teal-hover)]'
        }
      >
        Prev
      </button>

      {pages.map((p, idx) =>
        typeof p === 'string' ? (
          <span key={p} className="shrink-0 px-1 md:px-2 text-gray-400 select-none text-sm">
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
            ? 'shrink-0 px-4 py-2 rounded-lg border border-gray-200 bg-white hover:bg-gray-100 transition disabled:opacity-40'
            : 'shrink-0 px-2 md:px-3 py-1 rounded-md border disabled:opacity-50 disabled:cursor-not-allowed bg-white text-black hover:bg-[var(--teal-hover)]'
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
        className={`shrink-0 w-8 h-8 rounded-lg border text-sm font-medium transition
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
      className={`shrink-0 px-2 md:px-3 py-1 rounded-md border border-primary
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
