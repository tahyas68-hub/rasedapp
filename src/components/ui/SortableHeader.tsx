import React from 'react';
import { ArrowUpDown, ArrowUp, ArrowDown } from 'lucide-react';

interface SortableHeaderProps {
  label: string;
  sortKey: string;
  currentSort: { key: string | null; direction: 'asc' | 'desc' };
  requestSort: (key: string) => void;
  className?: string;
}

export default function SortableHeader({ label, sortKey, currentSort, requestSort, className = '' }: SortableHeaderProps) {
  const isActive = currentSort.key === sortKey;
  
  return (
    <th 
      scope="col" 
      onClick={() => requestSort(sortKey)}
      className={`px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 select-none group ${className}`}
    >
      <div className="flex items-center gap-1 justify-start">
        <span>{label}</span>
        <span className="text-gray-400 group-hover:text-gray-900 transition-colors inline-block w-4">
           {!isActive && <ArrowUpDown className="h-3.5 w-3.5" />}
           {isActive && currentSort.direction === 'asc' && <ArrowUp className="h-3.5 w-3.5 text-blue-600" />}
           {isActive && currentSort.direction === 'desc' && <ArrowDown className="h-3.5 w-3.5 text-blue-600" />}
        </span>
      </div>
    </th>
  );
}
