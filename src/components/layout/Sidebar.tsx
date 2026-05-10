import { Link, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Package, 
  Users, 
  Store, 
  Truck, 
  Wallet,
  Settings,
  Database,
  BarChart3,
  LogOut,
  MapIcon,
  InboxIcon
} from 'lucide-react';
import { cn } from '../../lib/utils';

import { useAuth } from '../../hooks/useAuth';

const navItems = [
  { icon: LayoutDashboard, label: 'لوحة التحكم', path: '/' },
  { icon: InboxIcon, label: 'الطلبات الواردة', path: '/incoming-orders' },
  { icon: Package, label: 'الطلبات', path: '/orders' },
  { icon: Store, label: 'الفروع', path: '/branches' },
  { icon: Users, label: 'التجار', path: '/merchants' },
  { icon: Truck, label: 'المندوبين', path: '/drivers' },
  { icon: Users, label: 'المستخدمين', path: '/users' },
  { icon: Wallet, label: 'النظام المالي', path: '/finance' },
  { icon: Database, label: 'طلبات المخزن', path: '/warehouse-orders' },
  { icon: Package, label: 'جرد المخزن', path: '/warehouse' },
  { icon: BarChart3, label: 'التقارير', path: '/reports' },
  { icon: MapIcon, label: 'التتبع المباشر', path: '/tracking' },
  { icon: Settings, label: 'الإعدادات', path: '/settings' },
];

export default function Sidebar() {
  const location = useLocation();
  const { logout } = useAuth();

  return (
    <div className="w-64 bg-white border-l border-gray-200 flex flex-col h-full shadow-sm">
      <div className="h-16 flex items-center justify-center border-b border-gray-200 px-6">
        <div className="flex items-center gap-2 text-primary">
          <Truck className="h-8 w-8 text-blue-600" />
          <span className="text-xl font-bold text-gray-800">الراصد للتوصيل السريع</span>
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <Link
              key={item.path}
              to={item.path}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors text-sm font-medium",
                isActive 
                  ? "bg-blue-50 text-blue-700" 
                  : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
              )}
            >
              <item.icon className={cn("h-5 w-5", isActive ? "text-blue-700" : "text-gray-400")} />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-gray-200">
        <button onClick={logout} className="flex items-center gap-3 px-3 py-2.5 w-full rounded-lg text-red-600 hover:bg-red-50 transition-colors text-sm font-medium">
          <LogOut className="h-5 w-5" />
          تسجيل الخروج
        </button>
      </div>
    </div>
  );
}
