import { useState } from 'react';
import type { RegistrationResponse } from '@/types';
import axios from 'axios';
import { toast } from 'sonner';
import { UserPlus, Phone, User, Copy } from 'lucide-react';
interface Props {
  onRegister: (fullName: string, phone: string) => Promise<RegistrationResponse>;
  onSuccess: () => void;
  isWaitlist?: boolean;
}


export const RegisterForm = ({ onRegister, onSuccess, isWaitlist = false }: Props) => {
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

  const copyToken = async () => {
    try {
      await navigator.clipboard.writeText(result!.cancellation_token);
      toast.success('کد پیگیری کپی شد');
    } catch {
      toast.error('کپی کد انجام نشد');
    }
  };

  return (
<div className="p-4 sm:p-5 md:p-7 bg-white rounded-2xl border border-slate-200 shadow-sm">      <div className="flex items-center gap-3 mb-7">
        <div className="w-11 h-11 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
          <UserPlus size={21} />
        </div>

        <div>
          <h2 className="text-lg font-extrabold text-slate-900">
            ثبت‌نام در کارگاه
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            اطلاعات خود را برای رزرو جایگاه وارد کنید.
          </p>
        </div>
      </div>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-2">
          <label className="text-xs font-semibold text-slate-700">
            نام و نام خانوادگی
          </label>
          <div className="relative">
            <User
              size={18}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="مثال: حسین نوری"
              className="w-full pr-11 pl-4 py-3.5 rounded-xl border border-slate-200 bg-slate-50 text-sm outline-none transition-all focus:bg-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">شماره تماس (موبایل)</label>
        <div className="relative">

           <Phone
    size={18}
    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
  />

          <input
            type="tel"
            dir="ltr"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="09123456789"
            className=" pr-10 w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm text-right font-mono"
          />
          </div>
        </div>

        {error && (
          <div className="p-3 text-sm text-rose-600 bg-rose-50 border border-rose-100 rounded-xl">
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className={`w-full py-3.5 px-4 font-bold text-sm rounded-xl
transition-all duration-200 shadow-sm
hover:-translate-y-0.5 hover:shadow-md
active:translate-y-0 disabled:opacity-50 disabled:cursor-not-allowed
${isWaitlist
              ? 'bg-amber-600 hover:bg-amber-700 text-white'
              : 'bg-indigo-600 hover:bg-indigo-700 text-white'
            }`}        >
          {loading
            ? 'در حال بررسی و ارسال...'
            : isWaitlist
              ? 'رزرو جایگاه در صف انتظار'
              : 'ثبت‌نام قطعی در کارگاه'}
        </button>
      </form>

      {result && (
        <div className="mt-6 p-5 rounded-2xl border border-emerald-100 bg-emerald-50/50 space-y-4">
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
            <button
              type="button"
              onClick={copyToken}
              className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 transition"
            >
              <Copy size={17} />
            </button>
            <p className="mt-1 text-[11px] text-slate-400">
              این کد را برای انصراف احتمالی نزد خود نگه دارید.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
