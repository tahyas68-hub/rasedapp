import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { auth } from '../lib/firebase';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword } from 'firebase/auth';

export default function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const cleanUsername = username.trim();
    const cleanPassword = password.trim();

    try {
      // In Firebase, we use email. As a quick migration for common usernames:
      const email = cleanUsername.includes('@') ? cleanUsername : `${cleanUsername}@delivery.com`;
      await signInWithEmailAndPassword(auth, email, cleanPassword);
      navigate('/');
    } catch (err: any) {
      console.error("Login error:", err);
      if (err.code === 'auth/wrong-password' || err.code === 'auth/user-not-found' || err.code === 'auth/invalid-credential') {
        // Fallback for seed accounts
        const email = cleanUsername.includes('@') ? cleanUsername : `${cleanUsername}@delivery.com`;
        const isSeedUser = ['admin@delivery.com', 'finance@delivery.com', 'merchant@delivery.com'].includes(email);
        
        if (isSeedUser) {
           try {
              await createUserWithEmailAndPassword(auth, email, cleanPassword);
              navigate('/');
           } catch (createErr: any) {
              console.error("Fallback creation failed", createErr);
              setError('اسم المستخدم أو كلمة المرور غير صحيحة');
           }
        } else {
           setError('اسم المستخدم أو كلمة المرور غير صحيحة');
        }
      } else if (err.code === 'auth/weak-password') {
        setError('كلمة المرور ضعيفة جداً');
      } else if (err.code === 'auth/network-request-failed') {
        setError('خطأ في الاتصال بالسيرفر! متصفحك يمنع الاتصال (ربما بسبب AdBlock أو حماية الخصوصية في الإطار المصغر). الحل: اضغط على زر "فتح في نافذة جديدة" أدناه.');
      } else if (err.code === 'auth/too-many-requests') {
        setError('محاولات كثيرة جداً. يرجى المحاولة بعد قليل.');
      } else {
        setError(`خطأ: ${err.message}`);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8" dir="rtl">
      <div className="max-w-md w-full space-y-8 bg-white p-8 rounded-xl shadow-lg border border-gray-100">
        <div>
          <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
            تسجيل الدخول
          </h2>
          <p className="mt-2 text-center text-sm text-gray-600">
            الراصد للتوصيل السريع
          </p>
        </div>
        
        {error && (
          <div className="bg-red-50 text-red-700 p-4 rounded-md text-sm border border-red-200 shadow-sm flex flex-col gap-3">
            <p className="font-medium text-base">{error}</p>
            {error.includes('نافذة جديدة') && (
              <button 
                onClick={() => window.open(window.location.href, '_blank')}
                className="bg-red-600 text-white px-4 py-2 rounded font-bold hover:bg-red-700 w-full flex justify-center mt-2 shadow-md transition"
              >
                فتح التطبيق في نافذة جديدة (اضغط هنا)
              </button>
            )}
          </div>
        )}

        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          <div className="rounded-md shadow-sm space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">اسم المستخدم</label>
              <input
                type="text"
                required
                className="mt-1 appearance-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 focus:z-10 sm:text-sm"
                placeholder="أدخل اسم المستخدم"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">كلمة المرور</label>
              <input
                type="password"
                required
                className="mt-1 appearance-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 focus:z-10 sm:text-sm"
                placeholder="أدخل كلمة المرور"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                dir="ltr"
              />
            </div>
          </div>

          <div>
            <button
              type="submit"
              disabled={loading}
              className="group relative w-full flex justify-center py-2.5 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:bg-blue-300"
            >
              {loading ? 'جاري التحقق...' : 'تسجيل الدخول'}
            </button>
          </div>
        </form>
        
        <div className="pt-4 border-t border-gray-100 text-sm text-gray-500">
          <p>للتجربة، استخدم الحسابات التالية:</p>
          <ul className="mt-2 list-disc list-inside space-y-1 text-xs">
            <li>اسم المستخدم: <b>admin</b> - كلمة المرور: <b>admin123</b></li>
            <li>اسم المستخدم: <b>finance</b> - كلمة المرور: <b>password123</b></li>
            <li>اسم المستخدم: <b>merchant</b> - كلمة المرور: <b>password123</b></li>
          </ul>
        </div>
      </div>
    </div>
  );
}
