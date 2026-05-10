import React, { useState, useEffect } from 'react';
import { Search, Download, Printer, Send } from 'lucide-react';
import { exportToExcel, printData } from '../lib/exportUtils';
import { useTable } from '../hooks/useTable';
import Pagination from '../components/ui/Pagination';
import SortableHeader from '../components/ui/SortableHeader';
import Modal from '../components/ui/Modal';

export default function WarehouseOrders() {
  const [orders, setOrders] = useState<any[]>([]);
  const [branches, setBranches] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [isDeliverModalOpen, setIsDeliverModalOpen] = useState(false);
  const [selectedBranchId, setSelectedBranchId] = useState('');

  useEffect(() => {
    fetchOrders();
    fetchBranches();
  }, []);

  const fetchOrders = () => {
    setLoading(true);
    fetch('/api/warehouse-orders')
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) {
          setOrders(data);
        } else {
          setOrders([]);
          console.error("fetch error:", data);
        }
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
      });
  };

  const fetchBranches = () => {
    fetch('/api/branches')
      .then(res => res.json())
      .then(data => setBranches(Array.isArray(data) ? data : []))
      .catch(console.error);
  };

  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      setSelectedIds(new Set(orders.map(o => o.id)));
    } else {
      setSelectedIds(new Set());
    }
  };

  const handleSelect = (id: string) => {
    const newSelected = new Set(selectedIds);
    if (newSelected.has(id)) {
      newSelected.delete(id);
    } else {
      newSelected.add(id);
    }
    setSelectedIds(newSelected);
  };

  const handleDeliverToBranch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBranchId) return alert('الرجاء اختيار فرع');
    
    try {
      const res = await fetch('/api/orders/deliver-branch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderIds: Array.from(selectedIds),
          branchId: selectedBranchId,
          employeeId: 'warehouse_employee_id' // Mock employee
        })
      });
      if (res.ok) {
        alert('تم التسليم للفرع بنجاح');
        setSelectedIds(new Set());
        setIsDeliverModalOpen(false);
        fetchOrders();
      } else {
        alert('حدث خطأ أثناء التسليم');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleExportExcel = () => {
    import('xlsx').then(XLSX => {
      const dateStr = new Date().toISOString().split('T')[0];
      const timeStr = new Date().toLocaleTimeString('ar-IQ');
      
      const reportTitle = [
        ['الراصد للتوصيل السريع - نظام إدارة شركة التوصيل'],
        ['تقرير: طلبات قيد التوصيل'],
        [`التاريخ: ${dateStr}`, `الوقت: ${timeStr}`],
        [''] // empty row
      ];

      const headers = ['رقم الطلب', 'التاجر', 'العميل', 'رقم الهاتف', 'المحافظة', 'المنطقة', 'المبلغ', 'فرع التوجيه'];
      
      const rows = orders.map(o => [
        o.order_number,
        o.merchant,
        o.customer,
        o.phone,
        o.province,
        o.area,
        o.amount,
        branches.find(b => b.id === o.branch_id)?.name || 'غير محدد'
      ]);

      const ws = XLSX.utils.aoa_to_sheet([...reportTitle, headers, ...rows]);
      
      // Auto column width
      ws['!cols'] = [
        { wch: 15 },
        { wch: 20 },
        { wch: 20 },
        { wch: 15 },
        { wch: 15 },
        { wch: 15 },
        { wch: 10 },
        { wch: 25 },
      ];

      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, 'طلبات قيد التوصيل');
      
      const filename = `Pending_Delivery_Orders_${dateStr.replace(/-/g, '_')}`;
      XLSX.writeFile(wb, `${filename}.xlsx`);
    });
  };

  const filtered = orders.filter(o => 
    o.order_number?.includes(search) || 
    o.merchant?.includes(search) ||
    o.province?.includes(search)
  );

  const { currentData, next, prev, jump, currentPage, totalPages, totalItems, requestSort, sortConfig } = useTable(filtered, 10);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">طلبات المخزن الرئيسي</h1>
          <p className="text-sm text-gray-500 mt-1">إدارة الطلبات المستلمة وتحويلها إلى الفروع</p>
        </div>
        <div className="flex gap-2 flex-wrap">
           <button onClick={printData} className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-md text-sm font-medium hover:bg-gray-50"><Printer className="h-4 w-4" /> طباعة أرباح الشحن</button>
           <button onClick={handleExportExcel} className="flex items-center gap-2 px-4 py-2 bg-white border border-green-600 text-green-700 rounded-md text-sm font-medium hover:bg-green-50"><Download className="h-4 w-4" /> تصدير Excel</button>
           <button onClick={() => setIsDeliverModalOpen(true)} disabled={selectedIds.size === 0} className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-md text-sm font-medium hover:bg-indigo-700 disabled:opacity-50 shadow-sm"><Send className="h-4 w-4" /> تسليم للفرع</button>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-gray-200 flex sm:w-96 w-full relative">
          <div className="absolute inset-y-0 right-0 flex items-center pr-3"><Search className="h-5 w-5 text-gray-400" /></div>
          <input type="text" value={search} onChange={e => setSearch(e.target.value)} placeholder="بحث برقم الطلب، التاجر، المحافظة..." className="block w-full rounded-md border-0 py-2 pr-10 pl-3 text-gray-900 ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-indigo-600 sm:text-sm" />
        </div>
        <div className="overflow-x-auto print:overflow-visible">
          {loading ? <div className="p-12 text-center text-gray-500">جاري التحميل...</div> : (
            <table className="min-w-full divide-y divide-gray-200 print:w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-right print:hidden">
                    <input type="checkbox" onChange={handleSelectAll} checked={selectedIds.size === orders.length && orders.length > 0} className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500" />
                  </th>
                  <SortableHeader label="رقم الطلب" sortKey="order_number" currentSort={sortConfig} requestSort={requestSort} />
                  <SortableHeader label="التاجر" sortKey="merchant" currentSort={sortConfig} requestSort={requestSort} />
                  <SortableHeader label="المحافظة" sortKey="province" currentSort={sortConfig} requestSort={requestSort} />
                  <SortableHeader label="المنطقة" sortKey="area" currentSort={sortConfig} requestSort={requestSort} />
                  <SortableHeader label="الفرع المحدد" sortKey="branch_id" currentSort={sortConfig} requestSort={requestSort} />
                  <SortableHeader label="تاريخ الاستلام" sortKey="warehouse_receive_date" currentSort={sortConfig} requestSort={requestSort} />
                  <SortableHeader label="الحالة الحالية" sortKey="status" currentSort={sortConfig} requestSort={requestSort} />
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {currentData.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="px-6 py-8 text-center text-gray-500">لا توجد طلبات في المخزن للتحويل</td>
                    </tr>
                ) : currentData.map(order => (
                  <tr key={order.id} className="hover:bg-gray-50" onClick={() => handleSelect(order.id)}>
                    <td className="px-6 py-4 whitespace-nowrap print:hidden">
                      <input type="checkbox" checked={selectedIds.has(order.id)} onChange={() => handleSelect(order.id)} onClick={(e) => e.stopPropagation()} className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500" />
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-indigo-600">{order.order_number}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{order.merchant}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{order.province}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{order.area}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{branches.find(b => b.id === order.branch_id)?.name || 'غير محدد'}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {order.warehouse_receive_date ? new Date(order.warehouse_receive_date._seconds ? order.warehouse_receive_date._seconds * 1000 : order.warehouse_receive_date).toLocaleDateString('ar-IQ') : '-'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-blue-100 text-blue-800">مستلم - المخزن</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
        {!loading && orders.length > 0 && <Pagination currentPage={currentPage} totalPages={totalPages} totalItems={totalItems} itemsPerPage={10} prev={prev} next={next} jump={jump} />}
      </div>

      <Modal isOpen={isDeliverModalOpen} onClose={() => setIsDeliverModalOpen(false)} title="تسليم للفرع">
        <form onSubmit={handleDeliverToBranch} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">الفرع الهدف لـ ({selectedIds.size}) طلبات</label>
            <select required value={selectedBranchId} onChange={e => setSelectedBranchId(e.target.value)} className="w-full border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm border p-2">
              <option value="">اختر الفرع...</option>
              {branches.map(b => (
                <option key={b.id} value={b.id}>{b.name} - {b.city}</option>
              ))}
            </select>
          </div>
          <div className="pt-4 flex justify-end gap-3">
             <button type="button" onClick={() => setIsDeliverModalOpen(false)} className="px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white">إلغاء</button>
             <button type="submit" className="px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700">تأكيد التسليم</button>
          </div>
        </form>
      </Modal>

    </div>
  );
}
