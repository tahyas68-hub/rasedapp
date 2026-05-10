import React, { useState, useEffect } from 'react';
import { Search, Filter, Download, Printer, Plus, MoreHorizontal, Edit, Trash2, CheckCircle2, Truck, Package, XCircle } from 'lucide-react';
import Modal from '../components/ui/Modal';
import { exportToExcel, exportToPDF, printData } from '../lib/exportUtils';
import { useTable } from '../hooks/useTable';
import { useAuth } from '../hooks/useAuth';
import Pagination from '../components/ui/Pagination';
import SortableHeader from '../components/ui/SortableHeader';

export default function Orders() {
  const { user } = useAuth();
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingOrder, setEditingOrder] = useState<any>(null);

  const [formData, setFormData] = useState({
    id: '', customer: '', phone: '', region: '', merchant: '', driver_name: '', amount: 0, status: 'New'
  });

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = () => {
    setLoading(true);
    fetch('/api/orders')
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) {
          setOrders(data);
        } else {
          console.error("Orders fetch error:", data.error || data);
          setOrders([]);
        }
        setLoading(false);
      })
      .catch(err => {
        console.error("Failed to fetch orders", err);
        setLoading(false);
      });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const url = editingOrder ? `/api/orders/${editingOrder.id}` : '/api/orders';
      const method = editingOrder ? 'PUT' : 'POST';
      
      const payload = { ...formData };
      if (editingOrder) {
        delete (payload as any).id; // ID cannot be updated
      } else if (!payload.id) {
        payload.id = 'ORD-' + Math.floor(Math.random() * 1000000);
      }

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      
      if (res.ok) {
        setIsModalOpen(false);
        fetchOrders();
      } else {
        alert('حدث خطأ أثناء الحفظ');
      }
    } catch(err) {
      console.error(err);
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm('هل أنت متأكد من حذف هذا الطلب؟')) {
      try {
        const res = await fetch(`/api/orders/${id}`, { method: 'DELETE' });
        if (res.ok) fetchOrders();
      } catch(err) {
        console.error(err);
      }
    }
  };

  const openAddModal = () => {
    setEditingOrder(null);
    setFormData({ id: '', customer: '', phone: '', region: '', merchant: '', driver_name: '', amount: 0, status: 'New' });
    setIsModalOpen(true);
  };

  const openEditModal = (order: any) => {
    setEditingOrder(order);
    setFormData({
      id: order.id,
      customer: order.customer,
      phone: order.phone,
      region: order.region,
      merchant: order.merchant,
      driver_name: order.driver_name || '',
      amount: order.amount || 0,
      status: order.status
    });
    setIsModalOpen(true);
  };

  const updateOrderStatus = async (id: string, newStatus: string) => {
    try {
      const res = await fetch(`/api/orders/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
      });
      if (res.ok) fetchOrders();
    } catch(err) {
      console.error(err);
    }
  };

  const ORDER_STATUSES = [
    { id: 'New', label: 'جديد', color: 'bg-blue-500' },
    { id: 'Processing', label: 'تجهيز', color: 'bg-orange-500' },
    { id: 'In_Transit', label: 'لدى المندوب', color: 'bg-purple-500' },
    { id: 'Delivered', label: 'تسليم', color: 'bg-green-500' }
  ];

  const StatusIndicator = ({ status }: { status: string }) => {
    if (status === 'Returned') {
      return <span className="bg-red-100 text-red-800 px-2.5 py-1 rounded-full text-xs font-medium border border-red-200">راجع للمخزن</span>;
    }
    
    const currentIndex = ORDER_STATUSES.findIndex(s => s.id === status);
    if (currentIndex === -1) {
      return <span className="bg-gray-100 text-gray-800 px-2.5 py-0.5 rounded-full text-xs font-medium">{status}</span>;
    }
    
    return (
      <div className="flex items-center gap-1 group relative cursor-help" dir="rtl">
        {ORDER_STATUSES.map((s, idx) => (
          <div key={s.id} className="flex flex-col items-center gap-1">
            <div 
              title={s.label}
              className={`h-2.5 w-6 sm:w-8 rounded-full transition-colors ${idx <= currentIndex ? s.color : 'bg-gray-200'} ${idx === currentIndex ? 'ring-2 ring-offset-1 ring-gray-400' : ''}`}
            ></div>
          </div>
        ))}
        <span className="absolute -top-7 right-0 whitespace-nowrap bg-gray-800 text-white text-[10px] px-2 py-1 rounded shadow-sm opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10">
          {ORDER_STATUSES[currentIndex]?.label || status}
        </span>
      </div>
    );
  };

  const filteredOrders = orders.filter(o => {
    const matchSearch = String(o.id).includes(search) || o.customer.includes(search) || o.phone.includes(search);
    const matchStatus = statusFilter ? o.status === statusFilter : true;
    return matchSearch && matchStatus;
  });

  const { currentData, next, prev, jump, currentPage, totalPages, totalItems, requestSort, sortConfig } = useTable(filteredOrders, 10);

  const handleExportExcel = () => exportToExcel(filteredOrders, 'الطلبات');
  const handleExportPDF = () => {
    const columns = [
      { header: 'رقم البوليصة', dataKey: 'id' },
      { header: 'العميل', dataKey: 'customer' },
      { header: 'الهاتف', dataKey: 'phone' },
      { header: 'المنطقة', dataKey: 'region' },
      { header: 'التاجر', dataKey: 'merchant' },
      { header: 'المبلغ', dataKey: 'amount' },
      { header: 'الحالة', dataKey: 'status' }
    ];
    exportToPDF(columns, filteredOrders, 'الطلبات', 'تقرير الطلبات');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">إدارة الطلبات</h1>
          <p className="text-sm text-gray-500 mt-1">إجمالي الطلبات المُفلترة: {filteredOrders.length}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
           <button onClick={printData} className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-md text-sm font-medium hover:bg-gray-50 hidden sm:flex">
             <Printer className="h-4 w-4" /> طباعة
           </button>
           <button onClick={handleExportExcel} className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-md text-sm font-medium hover:bg-gray-50 hidden sm:flex">
             <Download className="h-4 w-4" /> Excel
           </button>
           {user?.role === 'تاجر' && (
             <button onClick={openAddModal} className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-md text-sm font-medium hover:bg-blue-700 shadow-sm">
               <Plus className="h-4 w-4" /> طلب جديد
             </button>
           )}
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
              placeholder="البحث برقم الطلب، هاتف العميل..."
            />
          </div>
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="block w-full rounded-md border-0 py-2.5 pl-3 pr-10 text-gray-900 ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-blue-600 sm:text-sm sm:leading-6 bg-white">
              <option value="">جميع الحالات</option>
              <option value="New">جديد</option>
              <option value="Processing">قيد التجهيز</option>
              <option value="In_Transit">لدى المندوب</option>
              <option value="Delivered">تم التسليم</option>
              <option value="Returned">راجع للمخزن</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto print:overflow-visible">
          {loading ? (
             <div className="p-8 text-center text-gray-500">جاري التحميل...</div>
          ) : (
          <table className="min-w-full divide-y divide-gray-200 print:w-full">
            <thead className="bg-gray-50">
              <tr>
                <SortableHeader label="رقم البوليصة" sortKey="id" currentSort={sortConfig} requestSort={requestSort} />
                <SortableHeader label="العميل" sortKey="customer" currentSort={sortConfig} requestSort={requestSort} />
                <SortableHeader label="المنطقة" sortKey="region" currentSort={sortConfig} requestSort={requestSort} />
                <SortableHeader label="التاجر" sortKey="merchant" currentSort={sortConfig} requestSort={requestSort} />
                <SortableHeader label="المندوب" sortKey="driver_name" currentSort={sortConfig} requestSort={requestSort} />
                <SortableHeader label="المبلغ (IQD)" sortKey="amount" currentSort={sortConfig} requestSort={requestSort} />
                <SortableHeader label="الحالة" sortKey="status" currentSort={sortConfig} requestSort={requestSort} />
                <th scope="col" className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider print:hidden">إجراءات</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {currentData.map((order) => (
                <tr key={order.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-blue-600">{order.id}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">{order.customer}</div>
                    <div className="text-xs text-gray-500">{order.phone}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{order.region}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{order.merchant}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{order.driver_name || '-'}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{order.amount.toLocaleString()}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <StatusIndicator status={order.status} />
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-center text-sm font-medium print:hidden">
                    <div className="flex items-center justify-center gap-2">
                       {order.status === 'New' && (
                         <button onClick={() => updateOrderStatus(order.id, 'Processing')} className="text-orange-600 hover:bg-orange-50 px-2 py-1.5 rounded-md transition-colors text-xs font-medium border border-orange-200 flex items-center gap-1" title="بدء التجهيز">
                           <Package className="h-3.5 w-3.5" /> تجهيز
                         </button>
                       )}
                       {order.status === 'Processing' && (
                         <button onClick={() => updateOrderStatus(order.id, 'In_Transit')} className="text-purple-600 hover:bg-purple-50 px-2 py-1.5 rounded-md transition-colors text-xs font-medium border border-purple-200 flex items-center gap-1" title="لدى المندوب">
                           <Truck className="h-3.5 w-3.5" /> إرسال
                         </button>
                       )}
                       {order.status === 'In_Transit' && (
                         <>
                           <button onClick={() => updateOrderStatus(order.id, 'Delivered')} className="text-green-600 hover:bg-green-50 px-2 py-1.5 rounded-md transition-colors text-xs font-medium border border-green-200 flex items-center gap-1" title="تم التسليم">
                             <CheckCircle2 className="h-3.5 w-3.5" /> تسليم
                           </button>
                           <button onClick={() => updateOrderStatus(order.id, 'Returned')} className="text-red-600 hover:bg-red-50 px-2 py-1.5 rounded-md transition-colors text-xs font-medium border border-red-200 flex items-center gap-1" title="أرجع للمخزن">
                             <XCircle className="h-3.5 w-3.5" /> راجع
                           </button>
                         </>
                       )}
                       
                       <button onClick={() => openEditModal(order)} className="text-blue-600 hover:bg-blue-50 p-1.5 rounded-md transition-colors" title="تعديل">
                         <Edit className="h-4 w-4" />
                       </button>
                       <button onClick={() => handleDelete(order.id)} className="text-red-600 hover:bg-red-50 p-1.5 rounded-md transition-colors" title="حذف">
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


      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={editingOrder ? 'تعديل طلب' : 'إضافة طلب جديد'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          {!editingOrder && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">رقم الطلب (اختياري، يولد تلقائياً)</label>
              <input type="text" value={formData.id} onChange={e => setFormData({...formData, id: e.target.value})} placeholder="ORD-1001" className="w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm border p-2" dir="ltr" />
            </div>
          )}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">اسم العميل</label>
            <input required type="text" value={formData.customer} onChange={e => setFormData({...formData, customer: e.target.value})} className="w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm border p-2" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">هاتف العميل</label>
            <input required type="text" value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} className="w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm border p-2" dir="ltr" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">المنطقة</label>
            <input required type="text" value={formData.region} onChange={e => setFormData({...formData, region: e.target.value})} className="w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm border p-2" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">التاجر المرسل</label>
            <input required type="text" value={formData.merchant} onChange={e => setFormData({...formData, merchant: e.target.value})} className="w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm border p-2" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">المندوب (إن وجد)</label>
            <input type="text" value={formData.driver_name} onChange={e => setFormData({...formData, driver_name: e.target.value})} className="w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm border p-2" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">مبلغ الطلب (IQD)</label>
            <input required type="number" step="1000" value={formData.amount} onChange={e => setFormData({...formData, amount: Number(e.target.value)})} className="w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm border p-2" dir="ltr" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">الحالة</label>
            <select value={formData.status} onChange={e => setFormData({...formData, status: e.target.value})} className="w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm border p-2">
              <option value="New">جديد</option>
              <option value="Processing">قيد التجهيز</option>
              <option value="In_Transit">لدى المندوب</option>
              <option value="Delivered">تم التسليم</option>
              <option value="Returned">راجع للمخزن</option>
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
