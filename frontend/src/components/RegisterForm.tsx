import { useState } from 'react';
import type { RegistrationResponse } from '@/types';
import axios from 'axios';
import { toast } from 'sonner';

interface Props {
  onRegister: (fullName: string, phone: string) => Promise<RegistrationResponse>;
  onSuccess: () => void;
}

export const RegisterForm = ({ onRegister, onSuccess }: Props) => {
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<RegistrationResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const cleanPhone = phone.trim();
    const phoneRegex = /^(09|\+989)\d{9}$/;

    if (fullName.trim().length < 3) {
      toast.error("نام و نام خانوادگی باید حداقل ۳ کاراکتر باشد");
      return;
    }
    if (!phoneRegex.test(cleanPhone)) {
      toast.error("شماره موبایل نامعتبر است (فرمت صحیح: 09123456789)");
      return;
    }
    setLoading(true);

    try {
      const res = await onRegister(fullName, cleanPhone);
      setResult(res);
      const existing = JSON.parse(localStorage.getItem('my_registrations') || '[]');
      const newEntry = {
        token: res.cancellation_token,
        fullName,
        phone: cleanPhone,
        status: res.status,
        createdAt: new Date().toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit' }),
      };
      localStorage.setItem('my_registrations', JSON.stringify([newEntry, ...existing]));

      toast.success(
        res.status === 'CONFIRMED'
          ? 'ثبت‌نام با موفقیت انجام شد'
          : 'در صف انتظار قرار گرفتید'
      );

      setFullName('');
      setPhone('');
      onSuccess();
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        setError(err.response?.data?.detail || 'خطایی در ثبت‌نام رخ داد.');
      } else {
        setError('خطایی در ثبت‌نام رخ داد.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 bg-white rounded-2xl shadow-sm border border-slate-200">
      <h2 className="text-lg font-bold text-slate-800 mb-4">فرم ثبت‌نام در کارگاه</h2>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">نام و نام‌خانوادگی</label>
          <input
            type="text"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="مثال: حسین نوری"
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">شماره تماس (موبایل)</label>
          <input
            type="tel"
            dir="ltr"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="09123456789"
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm text-right font-mono"
          />
        </div>

        {error && (
          <div className="p-3 text-sm text-rose-600 bg-rose-50 border border-rose-100 rounded-xl">
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full py-2.5 px-4 bg-indigo-600 hover:bg-indigo-700 text-white font-medium text-sm rounded-xl transition-colors disabled:opacity-50"
        >
          {loading ? 'در حال ثبت...' : 'ثبت درخواست'}
        </button>
      </form>

      {result && (
        <div className="mt-6 p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-600">وضعیت ثبت‌نام:</span>
            <span
              className={`text-xs font-bold px-2.5 py-1 rounded-full ${result.status === 'CONFIRMED'
                ? 'bg-emerald-100 text-emerald-800'
                : 'bg-amber-100 text-amber-800'
                }`}
            >
              {result.status === 'CONFIRMED' ? 'قطعی شده' : 'در صف انتظار'}
            </span>
          </div>

          <div className="text-xs text-slate-500 pt-2 border-t border-slate-200">
            توکن پیگیری و انصراف:
            <code className="block mt-1 p-2 bg-white rounded border border-slate-300 select-all font-mono text-slate-800 text-center">
              {result.cancellation_token}
            </code>
            <p className="mt-1 text-[11px] text-slate-400">
              این کد را برای انصراف احتمالی نزد خود نگه دارید.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
