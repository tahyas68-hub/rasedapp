import React, { useState, useEffect } from 'react';
import { Search, Download, Printer, CheckCircle, Truck } from 'lucide-react';
import { exportToExcel, printData } from '../lib/exportUtils';
import { useTable } from '../hooks/useTable';
import Pagination from '../components/ui/Pagination';
import SortableHeader from '../components/ui/SortableHeader';
import Modal from '../components/ui/Modal';

export default function IncomingOrders() {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = () => {
    setLoading(true);
    fetch('/api/incoming-orders')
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

  const handleReceiveToWarehouse = async () => {
    if (selectedIds.size === 0) return alert('الرجاء تحديد طلب واحد على الأقل');
    if (!confirm('هل أنت متأكد من استلام الطلبات المحددة للمخزن الرئيسي؟')) return;

    try {
      const res = await fetch('/api/orders/receive-warehouse', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderIds: Array.from(selectedIds),
          employeeId: 'employee_test_id' // Mock employee
        })
      });
      if (res.ok) {
        alert('تم الاستلام بنجاح');
        setSelectedIds(new Set());
        fetchOrders();
      } else {
        alert('حدث خطأ أثناء الاستلام');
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
        ['تقرير: الطلبات الواردة من التجار'],
        [`التاريخ: ${dateStr}`, `الوقت: ${timeStr}`],
        [''] 
      ];

      const headers = ['رقم الطلب', 'التاجر', 'العميل', 'هاتف العميل', 'المحافظة', 'المنطقة', 'المبلغ', 'اجور التوصيل'];
      
      const rows = orders.map(o => [
        o.order_number,
        o.merchant,
        o.customer,
        o.phone,
        o.province,
        o.area,
        o.amount,
        o.delivery_fee
      ]);

      const ws = XLSX.utils.aoa_to_sheet([...reportTitle, headers, ...rows]);
      
      ws['!cols'] = [
        { wch: 15 },
        { wch: 20 },
        { wch: 20 },
        { wch: 15 },
        { wch: 15 },
        { wch: 15 },
        { wch: 10 },
        { wch: 12 },
      ];

      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, 'الطلبات الواردة');
      
      const filename = `Incoming_Orders_${dateStr.replace(/-/g, '_')}`;
      XLSX.writeFile(wb, `${filename}.xlsx`);
    });
  };

  const filtered = orders.filter(o => 
    o.order_number?.includes(search) || 
    o.customer?.includes(search) || 
    o.merchant?.includes(search)
  );

  const { currentData, next, prev, jump, currentPage, totalPages, totalItems, requestSort, sortConfig } = useTable(filtered, 10);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">الطلبات الواردة من التجار</h1>
          <p className="text-sm text-gray-500 mt-1">مراجعة واستلام الطلبات الجديدة المرسلة من التجار</p>
        </div>
        <div className="flex gap-2 flex-wrap">
           <button onClick={printData} className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-md text-sm font-medium hover:bg-gray-50"><Printer className="h-4 w-4" /> طباعة</button>
           <button onClick={handleExportExcel} className="flex items-center gap-2 px-4 py-2 bg-white border border-green-600 text-green-700 rounded-md text-sm font-medium hover:bg-green-50"><Download className="h-4 w-4" /> تصدير Excel</button>
           <button onClick={handleReceiveToWarehouse} disabled={selectedIds.size === 0} className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-md text-sm font-medium hover:bg-blue-700 disabled:opacity-50 shadow-sm"><CheckCircle className="h-4 w-4" /> استلام للمخزن الرئيسي</button>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-gray-200 flex sm:w-96 w-full relative">
          <div className="absolute inset-y-0 right-0 flex items-center pr-3"><Search className="h-5 w-5 text-gray-400" /></div>
          <input type="text" value={search} onChange={e => setSearch(e.target.value)} placeholder="بحث برقم الطلب، العميل، التاجر..." className="block w-full rounded-md border-0 py-2 pr-10 pl-3 text-gray-900 ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-blue-600 sm:text-sm" />
        </div>
        <div className="overflow-x-auto print:overflow-visible">
          {loading ? <div className="p-12 text-center text-gray-500">جاري التحميل...</div> : (
            <table className="min-w-full divide-y divide-gray-200 print:w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-right print:hidden">
                    <input type="checkbox" onChange={handleSelectAll} checked={selectedIds.size === orders.length && orders.length > 0} className="rounded border-gray-300 text-blue-600 focus:ring-blue-500" />
                  </th>
                  <SortableHeader label="رقم الطلب" sortKey="order_number" currentSort={sortConfig} requestSort={requestSort} />
                  <SortableHeader label="التاجر" sortKey="merchant" currentSort={sortConfig} requestSort={requestSort} />
                  <SortableHeader label="العميل" sortKey="customer" currentSort={sortConfig} requestSort={requestSort} />
                  <SortableHeader label="هاتف العميل" sortKey="phone" currentSort={sortConfig} requestSort={requestSort} />
                  <SortableHeader label="المحافظة" sortKey="province" currentSort={sortConfig} requestSort={requestSort} />
                  <SortableHeader label="المنطقة" sortKey="area" currentSort={sortConfig} requestSort={requestSort} />
                  <SortableHeader label="المبلغ" sortKey="amount" currentSort={sortConfig} requestSort={requestSort} />
                  <SortableHeader label="الحالة" sortKey="status" currentSort={sortConfig} requestSort={requestSort} />
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {currentData.length === 0 ? (
                    <tr>
                      <td colSpan={9} className="px-6 py-8 text-center text-gray-500">لا توجد طلبات واردة حالياً</td>
                    </tr>
                ) : currentData.map(order => (
                  <tr key={order.id} className="hover:bg-gray-50" onClick={() => handleSelect(order.id)}>
                    <td className="px-6 py-4 whitespace-nowrap print:hidden">
                      <input type="checkbox" checked={selectedIds.has(order.id)} onChange={() => handleSelect(order.id)} onClick={(e) => e.stopPropagation()} className="rounded border-gray-300 text-blue-600 focus:ring-blue-500" />
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-blue-600">{order.order_number}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{order.merchant}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{order.customer}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{order.phone}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{order.province}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{order.area}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-green-600">{order.amount?.toLocaleString()} د.ع</td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-yellow-100 text-yellow-800">قيد الانتظار</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
        {!loading && orders.length > 0 && <Pagination currentPage={currentPage} totalPages={totalPages} totalItems={totalItems} itemsPerPage={10} prev={prev} next={next} jump={jump} />}
      </div>
    </div>
  );
}
