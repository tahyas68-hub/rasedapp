import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Search, Edit, Trash2, Printer, Download } from 'lucide-react';
import Modal from '../components/ui/Modal';
import { exportToExcel, printData } from '../lib/exportUtils';
import { useTable } from '../hooks/useTable';
import Pagination from '../components/ui/Pagination';
import SortableHeader from '../components/ui/SortableHeader';

export default function Branches() {
  const [branches, setBranches] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingBranch, setEditingBranch] = useState<any>(null);
  
  const [formData, setFormData] = useState({
    name: '',
    governorate: 'بغداد',
    city: 'بغداد',
    address: '',
    phone: '',
    is_active: 1
  });

  useEffect(() => {
    fetchBranches();
  }, []);

  const fetchBranches = () => {
    setLoading(true);
    fetch('/api/branches')
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) { setBranches(data); } else { setBranches([]); }
        setLoading(false);
      })
      .catch(err => {
        console.error("Failed to fetch branches", err);
        setLoading(false);
      });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const url = editingBranch ? `/api/branches/${editingBranch.id}` : '/api/branches';
      const method = editingBranch ? 'PUT' : 'POST';
      
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      
      if (res.ok) {
        setIsModalOpen(false);
        fetchBranches();
      } else {
        alert('حدث خطأ أثناء الحفظ');
      }
    } catch(err) {
      console.error(err);
    }
  };

  const handleDelete = async (id: number) => {
    if (confirm('هل أنت متأكد من حذف هذا الفرع؟')) {
      try {
        const res = await fetch(`/api/branches/${id}`, { method: 'DELETE' });
        if (res.ok) fetchBranches();
      } catch(err) {
        console.error(err);
      }
    }
  };

  const openAddModal = () => {
    setEditingBranch(null);
    setFormData({ name: '', governorate: 'بغداد', city: 'بغداد', address: '', phone: '', is_active: 1 });
    setIsModalOpen(true);
  };

  const openEditModal = (branch: any) => {
    setEditingBranch(branch);
    setFormData({
      name: branch.name,
      governorate: branch.governorate,
      city: branch.city,
      address: branch.address,
      phone: branch.phone,
      is_active: branch.is_active
    });
    setIsModalOpen(true);
  };

  const filteredBranches = branches.filter(b => b.name.includes(search) || b.city.includes(search));

  const { currentData, next, prev, jump, currentPage, totalPages, totalItems, requestSort, sortConfig } = useTable(filteredBranches, 10);

  const handleExport = () => exportToExcel(filteredBranches, 'الفروع');

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">إدارة الفروع</h1>
          <p className="text-sm text-gray-500 mt-1">الإجمالي: {filteredBranches.length} فروع</p>
        </div>
        <div className="flex gap-2">
           <button onClick={printData} className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-md text-sm font-medium hover:bg-gray-50 hidden sm:flex">
             <Printer className="h-4 w-4" /> طباعة
           </button>
           <button onClick={handleExport} className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-md text-sm font-medium hover:bg-gray-50 hidden sm:flex">
             <Download className="h-4 w-4" /> Excel
           </button>
           <button onClick={openAddModal} className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-md text-sm font-medium hover:bg-blue-700 shadow-sm">
             <Plus className="h-4 w-4" /> فرع جديد
           </button>
        </div>
      </div>

      <div className="relative max-w-md w-full mb-6">
        <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
          <Search className="h-5 w-5 text-gray-400" />
        </div>
        <input
          type="text"
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="block w-full rounded-md border-0 py-2.5 pr-10 pl-3 text-gray-900 ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-blue-600 sm:text-sm sm:leading-6 bg-white"
          placeholder="ابحث عن فرع أو مدينة..."
        />
      </div>

      {loading ? (
        <div className="p-8 text-center text-gray-500">جاري التحميل...</div>
      ) : (
      <>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 print:grid-cols-2">
          {currentData.map(branch => (
            <div key={branch.id} className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 hover:shadow-md transition-shadow relative group">
              <div className="absolute left-4 top-4 opacity-0 group-hover:opacity-100 transition-opacity flex gap-2 print:hidden">
                 <button onClick={() => openEditModal(branch)} className="text-blue-600 bg-blue-50 p-1.5 rounded-md hover:bg-blue-100 transition-colors"><Edit className="h-4 w-4"/></button>
                 <button onClick={() => handleDelete(branch.id)} className="text-red-600 bg-red-50 p-1.5 rounded-md hover:bg-red-100 transition-colors"><Trash2 className="h-4 w-4"/></button>
              </div>
              
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-lg font-bold text-gray-900 pr-1">{branch.name}</h3>
                  <p className="text-sm text-gray-500">{branch.city}</p>
                </div>
                <span className={branch.is_active ? "bg-green-100 text-green-800 px-2.5 py-0.5 rounded-full text-xs font-medium" : "bg-red-100 text-red-800 px-2.5 py-0.5 rounded-full text-xs font-medium"}>
                  {branch.is_active ? 'نشط' : 'معطل'}
                </span>
              </div>
              
              <div className="space-y-3 mb-6">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">الهاتف:</span>
                  <span className="font-medium text-gray-900">{branch.phone}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">مدير الفرع:</span>
                  <span className="font-medium text-gray-900">{branch.manager}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">عدد المندوبين:</span>
                  <span className="font-medium text-gray-900">{branch.driversCount} مندوب</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">صندوق الفرع:</span>
                  <span className="font-medium text-blue-600">{(branch.currentBalance || 0).toLocaleString()} IQD</span>
                </div>
              </div>

              <div className="flex gap-2 print:hidden">
                <Link to={`/finance?branch=${branch.id}`} className="flex-1 bg-gray-50 text-gray-700 py-2 rounded-md border border-gray-200 text-sm font-medium hover:bg-gray-100 transition-colors text-center block">كشف مالي</Link>
                <Link to={`/settings?branch=${branch.id}`} className="flex-1 bg-blue-50 text-blue-700 py-2 rounded-md border border-blue-100 text-sm font-medium hover:bg-blue-100 transition-colors text-center block">إدارة الفرع</Link>
              </div>
            </div>
          ))}
        </div>
        <div className="mt-6">
          <Pagination currentPage={currentPage} totalPages={totalPages} totalItems={totalItems} itemsPerPage={10} prev={prev} next={next} jump={jump} />
        </div>
      </>
      )}

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={editingBranch ? 'تعديل فرع' : 'إضافة فرع جديد'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">اسم الفرع</label>
            <input required type="text" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm border p-2" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">المبلغ (اختياري)</label>
            <input required type="text" value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} className="w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm border p-2" dir="ltr" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">المحافظة</label>
            <select value={formData.governorate} onChange={e => setFormData({...formData, governorate: e.target.value})} className="w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm border p-2">
              <option value="بغداد">بغداد</option>
              <option value="البصرة">البصرة</option>
              <option value="نينوى">نينوى</option>
              <option value="أربيل">أربيل</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">المدينة</label>
            <input required type="text" value={formData.city} onChange={e => setFormData({...formData, city: e.target.value})} className="w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm border p-2" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">العنوان التفصيلي</label>
            <textarea required rows={2} value={formData.address} onChange={e => setFormData({...formData, address: e.target.value})} className="w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm border p-2"></textarea>
          </div>
          <div className="flex items-center gap-2">
            <input type="checkbox" id="branch_active" checked={!!formData.is_active} onChange={e => setFormData({...formData, is_active: e.target.checked ? 1 : 0})} className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded" />
            <label htmlFor="branch_active" className="text-sm text-gray-700">فرع يعمل حالياً</label>
          </div>
          <div className="pt-4 flex justify-end gap-3">
             <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50">إلغاء</button>
             <button type="submit" className="px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700">حفظ</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
