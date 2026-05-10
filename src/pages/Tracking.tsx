import { useState, useEffect } from 'react';
import { MapIcon, Search, Navigation } from 'lucide-react';

export default function Tracking() {
  const [drivers, setDrivers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetch('/api/drivers')
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) { setDrivers(data); } else { setDrivers([]); }
        setLoading(false);
      });
  }, []);

  const filtered = drivers.filter(d => d.name.includes(search) || d.branch.includes(search));

  if (loading) return <div className="p-8 text-center text-gray-500">جاري التحميل...</div>;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">التتبع المباشر</h1>
          <p className="text-sm text-gray-500 mt-1">تتبع المندوبين وحالتهم في الخريطة</p>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden p-6 mb-6">
         <div className="bg-gray-100 rounded-lg h-96 flex items-center justify-center border-2 border-dashed border-gray-300">
           <div className="text-center">
             <MapIcon className="h-12 w-12 text-gray-400 mx-auto mb-3" />
             <p className="text-gray-500 font-medium">نظام الخرائط قيد التفعيل</p>
             <p className="text-sm text-gray-400 mt-1">يتم الآن تجهيز مفتاح خرائط Google API</p>
           </div>
         </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-gray-200 flex sm:w-96 w-full relative">
          <div className="absolute inset-y-0 right-0 flex items-center pr-3"><Search className="h-5 w-5 text-gray-400" /></div>
          <input type="text" value={search} onChange={e => setSearch(e.target.value)} placeholder="بحث عن مندوب..." className="block w-full rounded-md border-0 py-2 pr-10 pl-3 text-gray-900 ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-blue-600 sm:text-sm" />
        </div>
        
        <div className="p-0">
          {filtered.map((driver, index) => (
             <div key={driver.id} className={`p-4 flex items-center justify-between ${index !== filtered.length - 1 ? 'border-b border-gray-100' : ''}`}>
               <div className="flex items-center gap-4">
                 <div className="h-10 w-10 bg-blue-100 rounded-full flex items-center justify-center text-blue-600">
                   <Navigation className="h-5 w-5" />
                 </div>
                 <div>
                   <h3 className="font-semibold text-gray-900">{driver.name}</h3>
                   <p className="text-xs text-gray-500">{driver.branch} • المهام الفعالة: {driver.tasksCount}</p>
                 </div>
               </div>
               <div>
                  <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${driver.status === 'Active' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}>
                    {driver.status === 'Active' ? 'متصل - متاح' : 'غير متصل'}
                  </span>
               </div>
             </div>
          ))}
        </div>
      </div>
    </div>
  );
}
