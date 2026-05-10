import React, { useState, useEffect } from 'react';
import { Search, Plus, MoreHorizontal, Download, Printer, Edit, Trash2 } from 'lucide-react';
import Modal from '../components/ui/Modal';
import { exportToExcel, exportToPDF, printData } from '../lib/exportUtils';
import { useTable } from '../hooks/useTable';
import Pagination from '../components/ui/Pagination';
import SortableHeader from '../components/ui/SortableHeader';

export default function Drivers() {
  const [drivers, setDrivers] = useState<any[]>([]);
  const [branches, setBranches] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingDriver, setEditingDriver] = useState<any>(null);

  const [formData, setFormData] = useState({
    name: '', phone: '', branch_id: ''
  });

  useEffect(() => {
    fetchDrivers();
    fetchBranches();
  }, []);

  const fetchDrivers = () => {
    setLoading(true);
    fetch('/api/drivers')
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) { setDrivers(data); } else { setDrivers([]); }
        setLoading(false);
      })
      .catch(err => {
        console.error("Failed to fetch drivers", err);
        setLoading(false);
      });
  };

  const fetchBranches = () => {
    fetch('/api/branches')
      .then(res => res.json())
      .then(data => setBranches(Array.isArray(data) ? data : []))
      .catch(console.error);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const url = editingDriver ? `/api/drivers/${editingDriver.id}` : '/api/drivers';
      const method = editingDriver ? 'PUT' : 'POST';
      
      const payload = { ...formData };
      
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      
      if (res.ok) {
        setIsModalOpen(false);
        fetchDrivers();
      } else {
        alert('حدث خطأ أثناء الحفظ');
      }
    } catch(err) {
      console.error(err);
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm('هل أنت متأكد من حذف هذا المندوب؟')) {
      try {
        const res = await fetch(`/api/drivers/${id}`, { method: 'DELETE' });
        if (res.ok) fetchDrivers();
      } catch(err) {
        console.error(err);
      }
    }
  };

  const openAddModal = () => {
    setEditingDriver(null);
    setFormData({ name: '', phone: '', branch_id: branches[0]?.id || '' });
    setIsModalOpen(true);
  };

  const openEditModal = (driver: any) => {
    setEditingDriver(driver);
    setFormData({
      name: driver.name,
      phone: driver.phone,
      branch_id: driver.branch_id || ''
    });
    setIsModalOpen(true);
  };

  const filteredDrivers = drivers.filter(d => d.name.includes(search) || d.phone.includes(search));

  const { currentData, next, prev, jump, currentPage, totalPages, totalItems, requestSort, sortConfig } = useTable(filteredDrivers, 10);

  const handleExportExcel = () => exportToExcel(filteredDrivers, 'المناديب');
  const handleExportPDF = () => {
    const columns = [
      { header: 'الاسم', dataKey: 'name' },
      { header: 'الهاتف', dataKey: 'phone' },
      { header: 'الفرع', dataKey: 'branch' },
      { header: 'المهام', dataKey: 'tasksCount' },
      { header: 'المنجزة', dataKey: 'completedTasks' },
    ];
    exportToPDF(columns, filteredDrivers, 'المناديب', 'تقرير المناديب');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">إدارة المناديب</h1>
          <p className="text-sm text-gray-500 mt-1">الإجمالي: {filteredDrivers.length} مندوب</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
           <button onClick={printData} className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-md text-sm font-medium hover:bg-gray-50 hidden sm:flex">
             <Printer className="h-4 w-4" /> طباعة
           </button>
           <button onClick={handleExportExcel} className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-md text-sm font-medium hover:bg-gray-50 hidden sm:flex">
             <Download className="h-4 w-4" /> Excel
           </button>
           <button onClick={openAddModal} className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-md text-sm font-medium hover:bg-blue-700 shadow-sm">
             <Plus className="h-4 w-4" /> مندوب جديد
           </button>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-gray-200 bg-gray-50/50 flex flex-col sm:flex-row gap-4 justify-between items-center">
          <div className="relative w-full sm:w-96">
            <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
              <Search className="h-5 w-5 text-gray-400" />
            </div>
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="block w-full rounded-md border-0 py-2.5 pr-10 pl-3 text-gray-900 ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-blue-600 sm:text-sm sm:leading-6 bg-white"
              placeholder="البحث باسم المندوب أو الهاتف..."
            />
          </div>
        </div>

        <div className="overflow-x-auto print:overflow-visible">
          {loading ? (
             <div className="p-8 text-center text-gray-500">جاري التحميل...</div>
          ) : (
          <table className="min-w-full divide-y divide-gray-200 print:w-full">
            <thead className="bg-gray-50">
              <tr>
                <SortableHeader label="المندوب" sortKey="name" currentSort={sortConfig} requestSort={requestSort} />
                <SortableHeader label="معلومات التواصل" sortKey="phone" currentSort={sortConfig} requestSort={requestSort} />
                <SortableHeader label="الفرع / المنطقة" sortKey="branch" currentSort={sortConfig} requestSort={requestSort} />
                <SortableHeader label="المهام الفعالة" sortKey="tasksCount" currentSort={sortConfig} requestSort={requestSort} />
                <SortableHeader label="المهام المنجزة" sortKey="completedTasks" currentSort={sortConfig} requestSort={requestSort} />
                <SortableHeader label="الحالة" sortKey="status" currentSort={sortConfig} requestSort={requestSort} />
                <th scope="col" className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider print:hidden">إجراءات</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {currentData.map((driver) => (
                <tr key={driver.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 flex-shrink-0 bg-gray-100 rounded-full flex items-center justify-center text-gray-500 font-bold">
                        {driver.name.charAt(0)}
                      </div>
                      <div className="text-sm font-bold text-gray-900">{driver.name}</div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900" dir="ltr">{driver.phone}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{driver.branch}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{driver.tasksCount}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{driver.completedTasks}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="bg-green-100 text-green-800 px-2.5 py-0.5 rounded-full text-xs font-medium">{driver.status}</span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-center text-sm font-medium print:hidden">
                    <div className="flex items-center justify-center gap-2">
                       <button onClick={() => openEditModal(driver)} className="text-blue-600 hover:bg-blue-50 p-1.5 rounded-md transition-colors" title="تعديل">
                         <Edit className="h-4 w-4" />
                       </button>
                       <button onClick={() => handleDelete(driver.id)} className="text-red-600 hover:bg-red-50 p-1.5 rounded-md transition-colors" title="حذف">
                         <Trash2 className="h-4 w-4" />
                       </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          )}
        </div>
        {!loading && <Pagination currentPage={currentPage} totalPages={totalPages} totalItems={totalItems} itemsPerPage={10} prev={prev} next={next} jump={jump} />}
      </div>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={editingDriver ? 'تعديل مندوب' : 'إضافة مندوب جديد'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">اسم المندوب</label>
            <input required type="text" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm border p-2" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">رقم الهاتف</label>
            <input required type="text" value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} className="w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm border p-2" dir="ltr" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">الفرع المرتبط به</label>
            <select required value={formData.branch_id} onChange={e => setFormData({...formData, branch_id: e.target.value})} className="w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm border p-2">
              <option value="">اختر الفرع</option>
              {branches.map(b => (
                <option key={b.id} value={b.id}>{b.name}</option>
              ))}
            </select>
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
