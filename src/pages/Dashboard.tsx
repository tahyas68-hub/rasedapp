import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer,
  LineChart, Line
} from 'recharts';
import { Package, Truck, Store, TrendingUp, AlertCircle, CheckCircle2, Clock } from 'lucide-react';
import { cn } from '../lib/utils';
import { exportToExcel } from '../lib/exportUtils';
import { useAuth } from '../hooks/useAuth';

interface DashboardStats {
  totalOrders: number;
  totalRevenue: number;
  activeBranches: number;
  activeDrivers: number;
  recentOrders: any[];
  revenueData: any[];
}

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Fetch mock data from our local Express server
    fetch('/api/dashboard/stats')
      .then(res => res.json())
      .then(data => {
        if (data.error) {
           console.error("Dashboard api error:", data.error);
           setStats(null);
        } else {
           setStats(data);
        }
        setLoading(false);
      })
      .catch(err => {
        console.error('Failed to fetch stats', err);
        setLoading(false);
      });
  }, []);

  if (loading) return <div className="flex items-center justify-center h-full">جاري التحميل...</div>;
  if (!stats) return <div className="text-red-500">حدث خطأ أثناء تحميل البيانات</div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">نظرة عامة</h1>
        <div className="flex items-center gap-2">
           <button onClick={() => exportToExcel(stats.recentOrders || [], 'DashboardReport')} className="px-4 py-2 bg-white border border-gray-300 rounded-md text-sm font-medium hover:bg-gray-50">
             تصدير التقرير
           </button>
           {user?.role === 'تاجر' && (
             <Link to="/orders" className="px-4 py-2 bg-blue-600 text-white rounded-md text-sm font-medium hover:bg-blue-700">
               إنشاء طلب جديد
             </Link>
           )}
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard title="إجمالي الطلبات" value={stats.totalOrders} icon={Package} trend="+12.5%" trendUp />
        <StatCard title="الإيرادات" value={`IQD ${stats.totalRevenue.toLocaleString()}`} icon={TrendingUp} trend="+8.2%" trendUp />
        <StatCard title="الفروع النشطة" value={stats.activeBranches} icon={Store} trend="مستقر" />
        <StatCard title="المندوبين النشطين" value={stats.activeDrivers} icon={Truck} trend="+2 هذا الأسبوع" trendUp />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Chart */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-gray-200 shadow-sm p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">إيرادات الأسبوع (IQD)</h2>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.revenueData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }} dataKey="revenue">
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#6B7280', fontSize: 12 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#6B7280', fontSize: 12 }} />
                <RechartsTooltip cursor={{ fill: '#F3F4F6' }} contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                <Bar dataKey="revenue" fill="#2563EB" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Order Status Distribution */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">حالة الطلبات اليوم</h2>
          <div className="space-y-4">
            <StatusItem label="مكتملة" count={450} color="bg-green-500" icon={CheckCircle2} />
            <StatusItem label="قيد التوصيل" count={120} color="bg-blue-500" icon={Truck} />
            <StatusItem label="قيد التجهيز" count={85} color="bg-orange-500" icon={Clock} />
            <StatusItem label="مرتجعة/مرفوضة" count={12} color="bg-red-500" icon={AlertCircle} />
          </div>
        </div>
      </div>

      {/* Recent Orders Table */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
          <h2 className="text-lg font-semibold text-gray-900">أحدث الطلبات</h2>
          <a href="/orders" className="text-sm font-medium text-blue-600 hover:text-blue-700">عرض الكل</a>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">رقم الطلب</th>
                <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">العميل</th>
                <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">التاريخ</th>
                <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">المبلغ</th>
                <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">الحالة</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {stats.recentOrders.map((order) => (
                <tr key={order.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-blue-600">{order.id}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{order.customer}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{order.date}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{order.amount} IQD</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={cn(
                      "px-2.5 py-0.5 inline-flex text-xs leading-5 font-semibold rounded-full",
                      order.status === 'Delivered' ? 'bg-green-100 text-green-800' :
                      order.status === 'In Transit' ? 'bg-blue-100 text-blue-800' :
                      'bg-orange-100 text-orange-800'
                    )}>
                      {order.status === 'Delivered' ? 'تم التسليم' :
                       order.status === 'In Transit' ? 'مع المندوب' : 'قيد التجهيز'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function StatCard({ title, value, icon: Icon, trend, trendUp }: { title: string, value: string | number, icon: any, trend: string, trendUp?: boolean }) {
  return (
    <div className="bg-white overflow-hidden rounded-xl border border-gray-200 shadow-sm p-6">
      <div className="flex items-center">
        <div className="flex-shrink-0 bg-blue-50 rounded-lg p-3">
          <Icon className="h-6 w-6 text-blue-600" aria-hidden="true" />
        </div>
        <div className="mr-5 w-0 flex-1">
          <dl>
            <dt className="text-sm font-medium text-gray-500 truncate">{title}</dt>
            <dd className="flex items-baseline mt-1">
              <div className="text-2xl font-bold text-gray-900">{value}</div>
            </dd>
          </dl>
        </div>
      </div>
      <div className="mt-4 border-t border-gray-100 pt-4">
        <p className={cn("text-sm font-medium flex items-center gap-1", trendUp ? "text-green-600" : trendUp === false ? "text-red-600" : "text-gray-500")}>
          {trendUp && <TrendingUp className="h-4 w-4" />}
          {trend}
        </p>
      </div>
    </div>
  );
}

function StatusItem({ label, count, color, icon: Icon }: { label: string, count: number, color: string, icon: any }) {
  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-3">
        <div className={cn("h-10 w-10 rounded-lg flex items-center justify-center text-white", color)}>
          <Icon className="h-5 w-5" />
        </div>
        <span className="text-sm font-medium text-gray-900">{label}</span>
      </div>
      <span className="text-lg font-bold text-gray-900">{count}</span>
    </div>
  );
}
