import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Search, Shield, MoreHorizontal, Edit, Trash2, Download, Printer } from 'lucide-react';
import Modal from '../components/ui/Modal';
import { exportToExcel, exportToPDF, printData } from '../lib/exportUtils';
import { useTable } from '../hooks/useTable';
import Pagination from '../components/ui/Pagination';
import SortableHeader from '../components/ui/SortableHeader';

export default function Users() {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  
  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<any>(null);
  
  // Form state
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password_hash: '',
    role: 'موظف فرع',
    branch_id: '',
    is_active: 1
  });

  const [branches, setBranches] = useState<any[]>([]);

  useEffect(() => {
    fetchUsers();
    fetchBranches();
  }, []);

  const fetchUsers = () => {
    setLoading(true);
    fetch('/api/users')
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) {
           setUsers(data);
        } else {
           setUsers([]);
        }
        setLoading(false);
      })
      .catch(err => {
        console.error("Failed to fetch users", err);
        setLoading(false);
      });
  };

  const fetchBranches = () => {
    fetch('/api/branches')
      .then(res => res.json())
      .then(data => setBranches(Array.isArray(data) ? data : []))
      .catch(err => console.error("Failed to fetch branches", err));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const url = editingUser ? `/api/users/${editingUser.id}` : '/api/users';
      const method = editingUser ? 'PUT' : 'POST';
      
      const payload = { ...formData };
      if (editingUser) {
        delete (payload as any).password_hash; // Don't update password simply here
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
        fetchUsers();
      } else {
        const errorData = await res.json();
        alert('خطأ: ' + (errorData.error || 'فشل في حفظ البيانات'));
      }
    } catch(err) {
      console.error(err);
      alert('حدث خطأ بالاتصال بالخادم');
    }
  };

  const handleDelete = async (id: number) => {
    if (confirm('هل أنت متأكد من حذف هذا المستخدم؟')) {
      try {
        const res = await fetch(`/api/users/${id}`, { method: 'DELETE' });
        if (res.ok) fetchUsers();
      } catch(err) {
        console.error(err);
      }
    }
  };

  const openAddModal = () => {
    setEditingUser(null);
    setFormData({
      name: '', email: '', password_hash: '', role: 'موظف فرع', branch_id: '', is_active: 1
    });
    setIsModalOpen(true);
  };

  const openEditModal = (user: any) => {
    setEditingUser(user);
    setFormData({
      name: user.name,
      email: user.email,
      password_hash: '',
      role: user.role,
      branch_id: user.branch_id || '',
      is_active: user.is_active
    });
    setIsModalOpen(true);
  };

  const filteredUsers = users.filter(u => 
    u.name.includes(search) || u.email.includes(search) || u.role.includes(search)
  );

  const { currentData, next, prev, jump, currentPage, totalPages, totalItems, requestSort, sortConfig } = useTable(filteredUsers, 10);

  const handleExportExcel = () => {
    exportToExcel(filteredUsers, 'المستخدمين');
  };

  const handleExportPDF = () => {
    const columns = [
      { header: 'الاسم', dataKey: 'name' },
      { header: 'البريد', dataKey: 'email' },
      { header: 'الدور', dataKey: 'role' },
      { header: 'الفرع', dataKey: 'branch' },
      { header: 'الحالة', dataKey: 'status' }
    ];
    exportToPDF(columns, filteredUsers, 'المستخدمين', 'تقرير المستخدمين');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">إدارة المستخدمين والصلاحيات</h1>
          <p className="text-sm text-gray-500 mt-1">إجمالي المستخدمين: {filteredUsers.length}</p>
        </div>
        <div className="flex gap-2">
           <button onClick={printData} className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-md text-sm font-medium hover:bg-gray-50 hidden sm:flex">
             <Printer className="h-4 w-4" /> طباعة
           </button>
           <button onClick={handleExportExcel} className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-md text-sm font-medium hover:bg-gray-50 hidden sm:flex">
             <Download className="h-4 w-4" /> Excel
           </button>
           <button onClick={openAddModal} className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-md text-sm font-medium hover:bg-blue-700 shadow-sm">
             <Plus className="h-4 w-4" /> مستخدم جديد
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
              placeholder="البحث باسم المستخدم، البريد..."
            />
          </div>
          <Link to="/settings" className="flex items-center gap-2 px-4 py-2.5 bg-white border border-gray-300 rounded-md text-sm font-medium hover:bg-gray-50 w-full sm:w-auto">
            <Shield className="h-4 w-4" /> إدارة الأدوار والصلاحيات
          </Link>
        </div>

        <div className="overflow-x-auto print:overflow-visible">
          {loading ? (
             <div className="p-8 text-center text-gray-500">جاري التحميل...</div>
          ) : (
          <table className="min-w-full divide-y divide-gray-200 print:w-full">
            <thead className="bg-gray-50">
              <tr>
                <SortableHeader label="المستخدم" sortKey="name" currentSort={sortConfig} requestSort={requestSort} />
                <SortableHeader label="البريد الإلكتروني" sortKey="email" currentSort={sortConfig} requestSort={requestSort} />
                <SortableHeader label="الدور (الصلاحية)" sortKey="role" currentSort={sortConfig} requestSort={requestSort} />
                <SortableHeader label="الفرع" sortKey="branch" currentSort={sortConfig} requestSort={requestSort} />
                <SortableHeader label="الحالة" sortKey="is_active" currentSort={sortConfig} requestSort={requestSort} />
                <th scope="col" className="relative px-6 py-3 print:hidden"><span className="sr-only">إجراءات</span></th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {currentData.map((user) => (
                <tr key={user.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center gap-3">
                      <div className="h-8 w-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-bold text-sm">
                        {user.name.charAt(0)}
                      </div>
                      <div className="text-sm font-medium text-gray-900">{user.name}</div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{user.email}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="bg-blue-50 text-blue-700 border border-blue-200 px-2.5 py-0.5 rounded-full text-xs font-medium">
                      {user.role}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{user.branch}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                     <span className={user.is_active ? "bg-green-100 text-green-800 px-2.5 py-0.5 rounded-full text-xs font-medium" : "bg-red-100 text-red-800 px-2.5 py-0.5 rounded-full text-xs font-medium"}>
                       {user.is_active ? 'نشط' : 'معطل'}
                     </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-left text-sm font-medium print:hidden">
                    <div className="flex items-center justify-end gap-2">
                       <button onClick={() => openEditModal(user)} className="text-blue-600 hover:bg-blue-50 p-1.5 rounded-md transition-colors" title="تعديل">
                         <Edit className="h-4 w-4" />
                       </button>
                       <button onClick={() => handleDelete(user.id)} className="text-red-600 hover:bg-red-50 p-1.5 rounded-md transition-colors" title="حذف">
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

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={editingUser ? 'تعديل مستخدم' : 'إضافة مستخدم جديد'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">الاسم الكامل</label>
            <input required type="text" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm border p-2" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">البريد الإلكتروني</label>
            <input required type="email" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} disabled={!!editingUser} className="w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm border p-2 disabled:bg-gray-100" />
          </div>
          {!editingUser && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">كلمة المرور</label>
              <input required type="password" value={formData.password_hash} onChange={e => setFormData({...formData, password_hash: e.target.value})} className="w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm border p-2" />
            </div>
          )}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">الدور (الصلاحية)</label>
            <select value={formData.role} onChange={e => setFormData({...formData, role: e.target.value})} className="w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm border p-2">
              <option value="تاجر">تاجر (Merchant)</option>
              <option value="مدير النظام">مدير النظام</option>
              <option value="الإدارة المالية">الإدارة المالية</option>
              <option value="أمين المخزن">أمين المخزن</option>
              <option value="مدير فرع">مدير فرع</option>
              <option value="موظف فرع">موظف فرع</option>
              <option value="خدمة العملاء">خدمة العملاء</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">الفرع (اختياري)</label>
            <select value={formData.branch_id} onChange={e => setFormData({...formData, branch_id: e.target.value})} className="w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm border p-2">
              <option value="">-- المركز الرئيسي --</option>
              {branches.map(b => (
                <option key={b.id} value={b.id}>{b.name}</option>
              ))}
            </select>
          </div>
          <div className="flex items-center gap-2">
            <input type="checkbox" id="is_active" checked={!!formData.is_active} onChange={e => setFormData({...formData, is_active: e.target.checked ? 1 : 0})} className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded" />
            <label htmlFor="is_active" className="text-sm text-gray-700">حساب نشط</label>
          </div>
          <div className="pt-4 flex justify-end gap-3">
             <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50">
               إلغاء
             </button>
             <button type="submit" className="px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700">
               حفظ 
             </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
