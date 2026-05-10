import React, { useState, useEffect, useRef } from 'react';
import { Save, Upload } from 'lucide-react';

export default function Settings() {
  const [settings, setSettings] = useState({ company_name: '', company_phone: '' });
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [logoUrl, setLogoUrl] = useState('');
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetch('/api/settings')
      .then(res => res.json())
      .then(data => {
        setSettings({
          company_name: data.company_name || '',
          company_phone: data.company_phone || ''
        });
        setLogoUrl(data.company_logo || '');
        setLoading(false);
      });
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = { ...settings, company_logo: logoUrl };
      const res = await fetch('/api/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (res.ok) alert('تم حفظ الإعدادات بنجاح');
    } catch(err) {
      console.error(err);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;
    setUploading(true);
    const file = e.target.files[0];
    const formData = new FormData();
    formData.append('file', file);
    
    try {
      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData
      });
      const data = await res.json();
      if (data.success) {
        setLogoUrl(data.url);
      }
    } catch(err) {
      console.error(err);
    } finally {
      setUploading(false);
    }
  };

  if (loading) return <div className="p-8 text-center text-gray-500">جاري التحميل...</div>;

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">الإعدادات العامة</h1>
        <p className="text-sm text-gray-500 mt-1">تكوين إعدادات النظام ومعلومات الشركة</p>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">اسم الشركة</label>
              <input type="text" value={settings.company_name} onChange={e => setSettings({...settings, company_name: e.target.value})} className="w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 border p-2" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">رقم الهاتف</label>
              <input type="text" value={settings.company_phone} onChange={e => setSettings({...settings, company_phone: e.target.value})} className="w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 border p-2" dir="ltr" />
            </div>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">شعار الشركة</label>
            <div className="flex items-center gap-4">
               {logoUrl ? (
                 <img src={logoUrl} alt="Logo" className="h-16 w-16 object-cover rounded border" />
               ) : (
                 <div className="h-16 w-16 bg-gray-100 rounded border border-dashed flex items-center justify-center text-gray-400 text-xs">لا يوجد</div>
               )}
               <input type="file" className="hidden" ref={fileInputRef} onChange={handleFileUpload} accept="image/*" />
               <button type="button" onClick={() => fileInputRef.current?.click()} className="px-4 py-2 bg-gray-50 border border-gray-300 rounded-md text-sm font-medium flex items-center gap-2 hover:bg-gray-100">
                 <Upload className="h-4 w-4" />
                 {uploading ? 'جاري الرفع...' : 'رفع صورة'}
               </button>
            </div>
          </div>

          <div className="pt-4 border-t border-gray-100 flex justify-end">
            <button type="submit" className="flex items-center gap-2 px-6 py-2 bg-blue-600 text-white rounded-md text-sm font-medium hover:bg-blue-700 shadow-sm">
              <Save className="h-4 w-4" /> حفظ التغييرات
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
