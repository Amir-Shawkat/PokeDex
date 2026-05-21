import React, { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react';

const Pagination = ({ currentPage, totalPages, onPageChange }) => {
  const [jumpPage, setJumpPage] = useState('');

  // Generate page numbers to display
  const getPageNumbers = () => {
    const pages = [];
    const maxVisiblePages = 5;

    if (totalPages <= maxVisiblePages) {
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      // Always show page 1
      pages.push(1);

      let start = Math.max(2, currentPage - 1);
      let end = Math.min(totalPages - 1, currentPage + 1);

      // Adjust to show 3 pages in middle if near edges
      if (currentPage <= 2) {
        end = 4;
      } else if (currentPage >= totalPages - 1) {
        start = totalPages - 3;
      }

      if (start > 2) {
        pages.push('...');
      }

      for (let i = start; i <= end; i++) {
        pages.push(i);
      }

      if (end < totalPages - 1) {
        pages.push('...');
      }

      // Always show last page
      pages.push(totalPages);
    }

    return pages;
  };

  const handleJumpSubmit = (e) => {
    e.preventDefault();
    const pageNum = parseInt(jumpPage, 10);
    if (pageNum >= 1 && pageNum <= totalPages) {
      onPageChange(pageNum);
      setJumpPage('');
    }
  };

  const pages = getPageNumbers();

  return (
    <div className="flex flex-col md:flex-row items-center justify-between gap-4 py-8 px-6 my-6 rounded-2xl glass-card animate-fade-in select-none">
      
      {/* Page Info */}
      <div className="text-sm font-medium text-slate-500 dark:text-slate-400">
        Page <span className="text-slate-800 dark:text-slate-200 font-bold">{currentPage}</span> of{' '}
        <span className="text-slate-800 dark:text-slate-200 font-bold">{totalPages}</span>
      </div>

      {/* Buttons */}
      <div className="flex items-center gap-1.5 md:gap-2">
        {/* First Page */}
        <button
          onClick={() => onPageChange(1)}
          disabled={currentPage === 1}
          className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50 text-slate-600 dark:text-slate-350 hover:bg-slate-100 dark:hover:bg-slate-800 hover:scale-105 active:scale-95 disabled:opacity-40 disabled:hover:scale-100 disabled:pointer-events-none transition-all cursor-pointer group"
          title="First Page"
        >
          <ChevronsLeft className="w-4 h-4 transition-transform group-hover:-translate-x-0.5" />
        </button>

        {/* Previous */}
        <button
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage === 1}
          className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50 text-slate-600 dark:text-slate-350 hover:bg-slate-100 dark:hover:bg-slate-800 hover:scale-105 active:scale-95 disabled:opacity-40 disabled:hover:scale-100 disabled:pointer-events-none transition-all cursor-pointer group"
          title="Previous Page"
        >
          <ChevronLeft className="w-4 h-4 transition-transform group-hover:-translate-x-0.5" />
        </button>

        {/* Page Numbers */}
        <div className="flex items-center gap-1.5">
          {pages.map((page, idx) => {
            if (page === '...') {
              return (
                <span
                  key={`dots-${idx}`}
                  className="px-2 text-slate-400 dark:text-slate-600 font-medium"
                >
                  ...
                </span>
              );
            }

            const isActive = page === currentPage;

            return (
              <button
                key={`page-${page}`}
                onClick={() => onPageChange(page)}
                className={`w-9 h-9 rounded-xl font-semibold text-sm transition-all duration-300 transform cursor-pointer flex items-center justify-center border ${
                  isActive
                    ? 'bg-red-500 dark:bg-red-600 border-red-500 dark:border-red-650 text-white shadow-lg shadow-red-500/25 dark:shadow-red-600/15 scale-110'
                    : 'bg-white/50 dark:bg-slate-900/50 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-350 hover:bg-slate-100 dark:hover:bg-slate-800 hover:scale-105 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {page}
              </button>
            );
          })}
        </div>

        {/* Next */}
        <button
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage === totalPages}
          className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50 text-slate-600 dark:text-slate-350 hover:bg-slate-100 dark:hover:bg-slate-800 hover:scale-105 active:scale-95 disabled:opacity-40 disabled:hover:scale-100 disabled:pointer-events-none transition-all cursor-pointer group"
          title="Next Page"
        >
          <ChevronRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
        </button>

        {/* Last Page */}
        <button
          onClick={() => onPageChange(totalPages)}
          disabled={currentPage === totalPages}
          className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50 text-slate-600 dark:text-slate-350 hover:bg-slate-100 dark:hover:bg-slate-800 hover:scale-105 active:scale-95 disabled:opacity-40 disabled:hover:scale-100 disabled:pointer-events-none transition-all cursor-pointer group"
          title="Last Page"
        >
          <ChevronsRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
        </button>
      </div>

      {/* Jump to Page Input */}
      <form onSubmit={handleJumpSubmit} className="flex items-center gap-2">
        <label htmlFor="jump-page-input" className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
          Go to:
        </label>
        <input
          id="jump-page-input"
          type="number"
          min="1"
          max={totalPages}
          placeholder="Page"
          value={jumpPage}
          onChange={(e) => setJumpPage(e.target.value)}
          className="w-16 h-8 px-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50 text-xs font-bold text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-red-500 focus:border-red-500 transition-all text-center placeholder:font-normal"
        />
      </form>
    </div>
  );
};

export default Pagination;
