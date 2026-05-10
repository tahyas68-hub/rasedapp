import React from 'react';
import { ChevronRight, ChevronLeft } from 'lucide-react';

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  totalItems: number;
  itemsPerPage: number;
  prev: () => void;
  next: () => void;
  jump: (page: number) => void;
}

export default function Pagination({ currentPage, totalPages, totalItems, itemsPerPage, prev, next, jump }: PaginationProps) {
  if (totalItems === 0) return null;

  const startItem = (currentPage - 1) * itemsPerPage + 1;
  const endItem = Math.min(currentPage * itemsPerPage, totalItems);

  const renderPageNumbers = () => {
    let pages = [];
    for (let i = 1; i <= totalPages; i++) {
        // Show max 5 pages, centering around currentPage when possible
        if (totalPages <= 5 || i === 1 || i === totalPages || (i >= currentPage - 1 && i <= currentPage + 1)) {
            pages.push(
               <button
                  key={i}
                  onClick={() => jump(i)}
                  className={`relative inline-flex items-center px-4 py-2 border text-sm font-medium ${currentPage === i ? 'z-10 bg-blue-50 border-blue-500 text-blue-600' : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50'}`}
               >
                  {i}
               </button>
            );
        } else if (i === currentPage - 2 || i === currentPage + 2) {
            pages.push(
               <span key={i} className="relative inline-flex items-center px-4 py-2 border border-gray-300 bg-white text-sm font-medium text-gray-700">
                  ...
               </span>
            );
        }
    }
    return pages;
  };

  return (
    <div className="bg-white px-4 py-3 border-t border-gray-200 flex items-center justify-between sm:px-6 print:hidden">
      <div className="flex-1 flex justify-between sm:hidden">
        <button onClick={prev} disabled={currentPage === 1} className="relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50">
          السابق
        </button>
        <button onClick={next} disabled={currentPage === totalPages} className="ml-3 relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50">
          التالي
        </button>
      </div>
      <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
        <div>
          <p className="text-sm text-gray-700">
            عرض <span className="font-medium">{startItem}</span> إلى <span className="font-medium">{endItem}</span> من <span className="font-medium">{totalItems}</span> نتائج
          </p>
        </div>
        <div>
          <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px" aria-label="Pagination">
            <button onClick={prev} disabled={currentPage === 1} className="relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50 h-[38px] w-[38px] justify-center" dir="ltr">
              <span className="sr-only">السابق</span>
              <ChevronRight className="h-5 w-5" aria-hidden="true" />
            </button>
            {renderPageNumbers()}
            <button onClick={next} disabled={currentPage === totalPages} className="relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50 h-[38px] w-[38px] justify-center" dir="ltr">
              <span className="sr-only">التالي</span>
              <ChevronLeft className="h-5 w-5" aria-hidden="true" />
            </button>
          </nav>
        </div>
      </div>
    </div>
  );
}
