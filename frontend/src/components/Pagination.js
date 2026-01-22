import React from 'react';
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react';
import './Pagination.css';

function Pagination({ skip, limit, total, onPageChange }) {
  const currentPage = Math.floor(skip / limit) + 1;
  const totalPages = Math.ceil(total / limit);

  const handleFirst = () => onPageChange(0);
  const handlePrev = () => onPageChange(Math.max(0, skip - limit));
  const handleNext = () => onPageChange(Math.min((totalPages - 1) * limit, skip + limit));
  const handleLast = () => onPageChange((totalPages - 1) * limit);

  if (total === 0) return null;

  return (
    <div className="pagination">
      <div className="pagination-info">
        Showing {skip + 1} - {Math.min(skip + limit, total)} of {total} nodes
      </div>
      <div className="pagination-controls">
        <button
          className="pagination-btn"
          onClick={handleFirst}
          disabled={currentPage === 1}
          title="First page"
        >
          <ChevronsLeft size={16} />
        </button>
        <button
          className="pagination-btn"
          onClick={handlePrev}
          disabled={currentPage === 1}
          title="Previous page"
        >
          <ChevronLeft size={16} />
        </button>
        <span className="pagination-page">
          Page {currentPage} of {totalPages}
        </span>
        <button
          className="pagination-btn"
          onClick={handleNext}
          disabled={currentPage === totalPages}
          title="Next page"
        >
          <ChevronRight size={16} />
        </button>
        <button
          className="pagination-btn"
          onClick={handleLast}
          disabled={currentPage === totalPages}
          title="Last page"
        >
          <ChevronsRight size={16} />
        </button>
      </div>
    </div>
  );
}

export default Pagination;
