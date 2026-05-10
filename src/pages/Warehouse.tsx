import React, { useState, useEffect } from 'react';
import { Search, Download, Printer, Plus, Edit, Trash2 } from 'lucide-react';
import Modal from '../components/ui/Modal';
import { exportToExcel, printData } from '../lib/exportUtils';
import { useTable } from '../hooks/useTable';
import Pagination from '../components/ui/Pagination';
import SortableHeader from '../components/ui/SortableHeader';

export default function Warehouse() {
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<any>(null);
  const [formData, setFormData] = useState({ name: '', quantity: 0, location: '' });

  useEffect(() => {
    fetchItems();
  }, []);

  const fetchItems = () => {
    setLoading(true);
    fetch('/api/inventory')
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) { setItems(data); } else { setItems([]); }
        setLoading(false);
      })
      .catch(console.error);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const url = editingItem ? `/api/inventory/${editingItem.id}` : '/api/inventory';
      const method = editingItem ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      if (res.ok) {
        setIsModalOpen(false);
        fetchItems();
      }
    } catch(err) {
      console.error(err);
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm('هل أنت متأكد من حذف هذه المادة؟')) {
      try {
        const res = await fetch(`/api/inventory/${id}`, { method: 'DELETE' });
        if (res.ok) fetchItems();
      } catch(err) {
        console.error(err);
      }
    }
  };

  const openAddModal = () => {
    setEditingItem(null);
    setFormData({ name: '', quantity: 0, location: '' });
    setIsModalOpen(true);
  };

  const openEditModal = (item: any) => {
    setEditingItem(item);
    setFormData({ name: item.name, quantity: item.quantity, location: item.location });
    setIsModalOpen(true);
  };

  const filtered = items.filter(i => i.name.includes(search) || i.location.includes(search));
  const { currentData, next, prev, jump, currentPage, totalPages, totalItems, requestSort, sortConfig } = useTable(filtered, 10);

  const handleExportExcel = () => exportToExcel(filtered, 'المخزن');

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">المخزن الرئيسي</h1>
          <p className="text-sm text-gray-500 mt-1">إدارة المخزون والمواد</p>
        </div>
        <div className="flex gap-2">
           <button onClick={printData} className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-md text-sm font-medium hover:bg-gray-50"><Printer className="h-4 w-4" /> طباعة</button>
           <button onClick={handleExportExcel} className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-md text-sm font-medium hover:bg-gray-50"><Download className="h-4 w-4" /> Excel</button>
           <button onClick={openAddModal} className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-md text-sm font-medium hover:bg-blue-700 shadow-sm"><Plus className="h-4 w-4" /> مادة جديدة</button>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-gray-200 flex sm:w-96 w-full relative">
          <div className="absolute inset-y-0 right-0 flex items-center pr-3"><Search className="h-5 w-5 text-gray-400" /></div>
          <input type="text" value={search} onChange={e => setSearch(e.target.value)} placeholder="بحث عن مادة..." className="block w-full rounded-md border-0 py-2 pr-10 pl-3 text-gray-900 ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-blue-600 sm:text-sm" />
        </div>
        <div className="overflow-x-auto print:overflow-visible">
          {loading ? <div className="p-8 text-center text-gray-500">جاري التحميل...</div> : (
            <table className="min-w-full divide-y divide-gray-200 print:w-full">
              <thead className="bg-gray-50">
                <tr>
                  <SortableHeader label="الرقم" sortKey="id" currentSort={sortConfig} requestSort={requestSort} />
                  <SortableHeader label="اسم المادة" sortKey="name" currentSort={sortConfig} requestSort={requestSort} />
                  <SortableHeader label="الكمية" sortKey="quantity" currentSort={sortConfig} requestSort={requestSort} />
                  <SortableHeader label="الموقع" sortKey="location" currentSort={sortConfig} requestSort={requestSort} />
                  <SortableHeader label="تاريخ التحديث" sortKey="last_updated" currentSort={sortConfig} requestSort={requestSort} />
                  <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider print:hidden">إجراءات</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {currentData.map(item => (
                  <tr key={item.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">#{item.id}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{item.name}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{item.quantity}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{item.location}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{new Date(item.last_updated).toLocaleString('ar-IQ')}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-center text-sm font-medium print:hidden">
                      <button onClick={() => openEditModal(item)} className="text-blue-600 hover:bg-blue-50 p-1.5 rounded-md transition-colors"><Edit className="h-4 w-4" /></button>
                      <button onClick={() => handleDelete(item.id)} className="text-red-600 hover:bg-red-50 p-1.5 rounded-md transition-colors"><Trash2 className="h-4 w-4" /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
        {!loading && <Pagination currentPage={currentPage} totalPages={totalPages} totalItems={totalItems} itemsPerPage={10} prev={prev} next={next} jump={jump} />}
      </div>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={editingItem ? "تعديل مادة" : "إضافة مادة للمخزن"}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">اسم المادة</label>
            <input required type="text" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm border p-2" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">الكمية</label>
            <input required type="number" min="0" value={formData.quantity} onChange={e => setFormData({...formData, quantity: Number(e.target.value)})} className="w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm border p-2" dir="ltr" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">الموقع (اختياري)</label>
            <input type="text" value={formData.location} onChange={e => setFormData({...formData, location: e.target.value})} className="w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm border p-2" />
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
