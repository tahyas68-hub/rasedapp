import React, { useState, useEffect } from 'react';
import { Search, Download, Printer, Plus, Edit, Trash2 } from 'lucide-react';
import Modal from '../components/ui/Modal';
import { exportToExcel, exportToPDF, printData } from '../lib/exportUtils';
import { useTable } from '../hooks/useTable';
import Pagination from '../components/ui/Pagination';
import SortableHeader from '../components/ui/SortableHeader';

export default function Finance() {
  const [transactions, setTransactions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({ amount: 0, type: 'Income', description: '' });

  useEffect(() => {
    fetchTransactions();
  }, []);

  const fetchTransactions = () => {
    setLoading(true);
    fetch('/api/transactions')
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) { setTransactions(data); } else { setTransactions([]); }
        setLoading(false);
      })
      .catch(console.error);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/transactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      if (res.ok) {
        setIsModalOpen(false);
        fetchTransactions();
      }
    } catch(err) {
      console.error(err);
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm('هل أنت متأكد من حذف هذه المعاملة؟')) {
      try {
        const res = await fetch(`/api/transactions/${id}`, { method: 'DELETE' });
        if (res.ok) fetchTransactions();
      } catch(err) {
        console.error(err);
      }
    }
  };

  const openAddModal = () => {
    setFormData({ amount: 0, type: 'Income', description: '' });
    setIsModalOpen(true);
  };

  const filtered = transactions.filter(t => (t.description || '').includes(search) || t.type.includes(search));
  const { currentData, next, prev, jump, currentPage, totalPages, totalItems, requestSort, sortConfig } = useTable(filtered, 10);

  const handleExportExcel = () => exportToExcel(filtered, 'المعاملات_المالية');

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">النظام المالي</h1>
          <p className="text-sm text-gray-500 mt-1">إدارة المعاملات المالية والمصروفات</p>
        </div>
        <div className="flex gap-2">
           <button onClick={printData} className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-md text-sm font-medium hover:bg-gray-50"><Printer className="h-4 w-4" /> طباعة</button>
           <button onClick={handleExportExcel} className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-md text-sm font-medium hover:bg-gray-50"><Download className="h-4 w-4" /> Excel</button>
           <button onClick={openAddModal} className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-md text-sm font-medium hover:bg-blue-700 shadow-sm"><Plus className="h-4 w-4" /> معاملة جديدة</button>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-gray-200 flex sm:w-96 w-full relative">
          <div className="absolute inset-y-0 right-0 flex items-center pr-3"><Search className="h-5 w-5 text-gray-400" /></div>
          <input type="text" value={search} onChange={e => setSearch(e.target.value)} placeholder="بحث في المعاملات..." className="block w-full rounded-md border-0 py-2 pr-10 pl-3 text-gray-900 ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-blue-600 sm:text-sm" />
        </div>
        <div className="overflow-x-auto print:overflow-visible">
          {loading ? <div className="p-8 text-center text-gray-500">جاري التحميل...</div> : (
            <table className="min-w-full divide-y divide-gray-200 print:w-full">
              <thead className="bg-gray-50">
                <tr>
                  <SortableHeader label="رقم المعاملة" sortKey="id" currentSort={sortConfig} requestSort={requestSort} />
                  <SortableHeader label="التاريخ" sortKey="date" currentSort={sortConfig} requestSort={requestSort} />
                  <SortableHeader label="النوع" sortKey="type" currentSort={sortConfig} requestSort={requestSort} />
                  <SortableHeader label="الوصف" sortKey="description" currentSort={sortConfig} requestSort={requestSort} />
                  <SortableHeader label="المبلغ (IQD)" sortKey="amount" currentSort={sortConfig} requestSort={requestSort} />
                  <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider print:hidden">إجراءات</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {currentData.map(tx => (
                  <tr key={tx.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">#{tx.id}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{new Date(tx.date).toLocaleDateString('ar-IQ')}</td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${tx.type === 'Income' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>{tx.type === 'Income' ? 'إيراد' : 'مصروف'}</span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{tx.description}</td>
                    <td className={`px-6 py-4 whitespace-nowrap text-sm font-medium ${tx.type === 'Income' ? 'text-green-600' : 'text-red-600'}`}>
                      {tx.type === 'Income' ? '+' : '-'}{tx.amount.toLocaleString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-center text-sm font-medium print:hidden">
                      <button onClick={() => handleDelete(tx.id)} className="text-red-600 hover:bg-red-50 p-1.5 rounded-md transition-colors"><Trash2 className="h-4 w-4" /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
        {!loading && <Pagination currentPage={currentPage} totalPages={totalPages} totalItems={totalItems} itemsPerPage={10} prev={prev} next={next} jump={jump} />}
      </div>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="إضافة معاملة مالية">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">نوع المعاملة</label>
            <select value={formData.type} onChange={e => setFormData({...formData, type: e.target.value})} className="w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm border p-2">
              <option value="Income">إيراد</option>
              <option value="Expense">مصروف</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">المبلغ (IQD)</label>
            <input required type="number" step="1000" min="0" value={formData.amount} onChange={e => setFormData({...formData, amount: Number(e.target.value)})} className="w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm border p-2" dir="ltr" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">تفاصيل المعاملة</label>
            <textarea required rows={3} value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} className="w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm border p-2" />
          </div>
          <div className="pt-4 flex justify-end gap-3">
             <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white">إلغاء</button>
             <button type="submit" className="px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700">حفظ</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
