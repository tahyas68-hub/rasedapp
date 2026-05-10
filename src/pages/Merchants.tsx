import React, { useState, useEffect } from 'react';
import { Plus, Search, Download, Printer, Edit, Trash2 } from 'lucide-react';
import Modal from '../components/ui/Modal';
import { exportToExcel, exportToPDF, printData } from '../lib/exportUtils';
import { useTable } from '../hooks/useTable';
import Pagination from '../components/ui/Pagination';
import SortableHeader from '../components/ui/SortableHeader';

export default function Merchants() {
  const [merchants, setMerchants] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingMerchant, setEditingMerchant] = useState<any>(null);

  const [formData, setFormData] = useState({
    id: '', name: '', contact: '', phone: '', status: 'نشط', balance: 0
  });

  useEffect(() => {
    fetchMerchants();
  }, []);

  const fetchMerchants = () => {
    setLoading(true);
    fetch('/api/merchants')
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) { setMerchants(data); } else { setMerchants([]); }
        setLoading(false);
      })
      .catch(err => {
        console.error("Failed to fetch merchants", err);
        setLoading(false);
      });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const url = editingMerchant ? `/api/merchants/${editingMerchant.id}` : '/api/merchants';
      const method = editingMerchant ? 'PUT' : 'POST';
      
      const payload = { ...formData };
      if (editingMerchant) {
        delete (payload as any).id; // ID cannot be updated
      } else if (!payload.id) {
        payload.id = 'M-' + Math.floor(Math.random() * 100000);
      }

      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      });
      
      if (res.ok) {
        setIsModalOpen(false);
        fetchMerchants();
      } else {
        alert('حدث خطأ أثناء الحفظ');
      }
    } catch(err) {
      console.error(err);
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm('هل أنت متأكد من حذف هذا التاجر؟')) {
      try {
        const res = await fetch(`/api/merchants/${id}`, { method: 'DELETE' });
        if (res.ok) fetchMerchants();
      } catch(err) {
        console.error(err);
      }
    }
  };

  const openAddModal = () => {
    setEditingMerchant(null);
    setFormData({ id: '', name: '', contact: '', phone: '', status: 'نشط', balance: 0 });
    setIsModalOpen(true);
  };

  const openEditModal = (merchant: any) => {
    setEditingMerchant(merchant);
    setFormData({
      id: merchant.id,
      name: merchant.name,
      contact: merchant.contact,
      phone: merchant.phone,
      status: merchant.status,
      balance: merchant.balance || 0
    });
    setIsModalOpen(true);
  };

  const filteredMerchants = merchants.filter(m => m.name.includes(search) || m.id.includes(search) || m.phone.includes(search));

  const { currentData, next, prev, jump, currentPage, totalPages, totalItems, requestSort, sortConfig } = useTable(filteredMerchants, 10);

  const handleExportExcel = () => exportToExcel(filteredMerchants, 'التجار');
  const handleExportPDF = () => {
    const columns = [
      { header: 'الرقم', dataKey: 'id' },
      { header: 'الاسم', dataKey: 'name' },
      { header: 'الاتصال', dataKey: 'contact' },
      { header: 'الهاتف', dataKey: 'phone' },
      { header: 'الرصيد', dataKey: 'balance' },
      { header: 'الحالة', dataKey: 'status' },
    ];
    exportToPDF(columns, filteredMerchants, 'التجار', 'تقرير التجار');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">إدارة التجار</h1>
          <p className="text-sm text-gray-500 mt-1">الإجمالي: {filteredMerchants.length}</p>
        </div>
        <div className="flex gap-2">
           <button onClick={printData} className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-md text-sm font-medium hover:bg-gray-50 hidden sm:flex">
             <Printer className="h-4 w-4" /> طباعة
           </button>
           <button onClick={handleExportExcel} className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-md text-sm font-medium hover:bg-gray-50 hidden sm:flex">
             <Download className="h-4 w-4" /> Excel
           </button>
           <button onClick={openAddModal} className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-md text-sm font-medium hover:bg-blue-700 shadow-sm">
             <Plus className="h-4 w-4" /> تاجر جديد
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
              placeholder="البحث باسم التاجر، اسم الشركة، الهاتف..."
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
                <SortableHeader label="الشركة" sortKey="name" currentSort={sortConfig} requestSort={requestSort} />
                <SortableHeader label="جهة الاتصال" sortKey="contact" currentSort={sortConfig} requestSort={requestSort} />
                <SortableHeader label="إجمالي الطلبات" sortKey="ordersCount" currentSort={sortConfig} requestSort={requestSort} />
                <SortableHeader label="الرصيد الحالي (IQD)" sortKey="balance" currentSort={sortConfig} requestSort={requestSort} />
                <SortableHeader label="الحالة" sortKey="status" currentSort={sortConfig} requestSort={requestSort} />
                <th scope="col" className="relative px-6 py-3 print:hidden"><span className="sr-only">إجراءات</span></th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {currentData.map((merchant) => (
                <tr key={merchant.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-bold text-gray-900">{merchant.name}</div>
                    <div className="text-xs text-gray-500">{merchant.id}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">{merchant.contact}</div>
                    <div className="text-xs text-gray-500">{merchant.phone}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{merchant.ordersCount}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <span className={(merchant.balance || 0) >= 0 ? "text-green-600" : "text-red-600"}>
                      {(merchant.balance || 0).toLocaleString()}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                     <span className={merchant.status === 'نشط' ? "bg-green-100 text-green-800 px-2.5 py-0.5 rounded-full text-xs font-medium" : "bg-red-100 text-red-800 px-2.5 py-0.5 rounded-full text-xs font-medium"}>{merchant.status}</span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-left text-sm font-medium print:hidden">
                    <div className="flex items-center justify-end gap-2">
                       <button onClick={() => openEditModal(merchant)} className="text-blue-600 hover:bg-blue-50 p-1.5 rounded-md transition-colors" title="تعديل">
                         <Edit className="h-4 w-4" />
                       </button>
                       <button onClick={() => handleDelete(merchant.id)} className="text-red-600 hover:bg-red-50 p-1.5 rounded-md transition-colors" title="حذف">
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

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={editingMerchant ? 'تعديل تاجر' : 'إضافة تاجر جديد'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">اسم المتجر / الشركة</label>
            <input required type="text" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm border p-2" />
          </div>
          {!editingMerchant && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">معرف التاجر (اختياري، يولد تلقائياً)</label>
              <input type="text" value={formData.id} onChange={e => setFormData({...formData, id: e.target.value})} placeholder="M-1001" className="w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm border p-2" dir="ltr" />
            </div>
          )}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">اسم الشخص المسؤول</label>
            <input required type="text" value={formData.contact} onChange={e => setFormData({...formData, contact: e.target.value})} className="w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm border p-2" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">رقم الهاتف</label>
            <input required type="text" value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} className="w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm border p-2" dir="ltr" />
          </div>
          {editingMerchant && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">الرصيد المتاح (IQD)</label>
              <input type="number" step="0.01" value={formData.balance} onChange={e => setFormData({...formData, balance: Number(e.target.value)})} className="w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm border p-2" dir="ltr" />
            </div>
          )}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">الحالة</label>
            <select value={formData.status} onChange={e => setFormData({...formData, status: e.target.value})} className="w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm border p-2">
              <option value="نشط">نشط</option>
              <option value="موقوف">موقوف</option>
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
