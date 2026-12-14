import { useState } from 'react';
import type { LocalRegistration } from '@/types';

interface Props {
  items: LocalRegistration[];
  onCancel: (token: string, name: string) => Promise<void>;
}


export const MyRegistrations = ({ items, onCancel }: Props) => {
  const [cancelingToken, setCancelingToken] = useState<string | null>(null);


  const handleCancelClick = async (token: string, name: string) => {
    const confirmed = window.confirm(`آیا از انصراف ثبت‌نام «${name}» اطمینان دارید؟`);
    if (!confirmed) return;

    setCancelingToken(token);
    try {
      await onCancel(token, name);
    } finally {
      setCancelingToken(null);
    }
  };



  return (
    <div className="p-6 bg-white rounded-2xl shadow-sm border border-slate-200">
      <h2 className="text-lg font-bold text-slate-800 mb-4">ثبت‌نام‌های انجام‌شده در این مرورگر</h2>
      <div className="space-y-3">
        {items.length === 0 ? (
          <div className="text-center py-8 text-slate-400 border border-dashed border-slate-200 rounded-xl">
            <p className="text-xs">هنوز ثبت‌نامی با این مرورگر انجام نشده است.</p>
            <p className="text-[11px] text-slate-300 mt-1">پس از تکمیل فرم، بلیت شما اینجا قرار می‌گیرد.</p>
          </div>
        ) : (
          items.map((item) => (
            <div
              key={item.token}
              className="flex items-center justify-between p-3.5 bg-slate-50 border border-slate-200 rounded-xl"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-slate-800 text-sm">{item.fullName}</span>
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${item.status === 'CONFIRMED'
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-amber-100 text-amber-800'
                      }`}
                  >
                    {item.status === 'CONFIRMED'
                      ? 'قطعی'
                      : `در صف (نفر ${item.waitlistPosition ?? '...'})`}
                  </span>

                </div>
                <p className="text-xs text-slate-500 font-mono" dir="ltr">{item.phone}</p>
              </div>

              <button
                onClick={() => handleCancelClick(item.token, item.fullName)}
                disabled={cancelingToken === item.token}
                className={`text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors disabled:opacity-50 ${item.status === 'WAITLIST'
                    ? 'text-amber-700 bg-amber-50 hover:bg-amber-100'
                    : 'text-rose-600 bg-rose-50 hover:bg-rose-100'
                  }`}
              >
                {cancelingToken === item.token
                  ? 'در حال انجام...'
                  : item.status === 'WAITLIST'
                    ? 'انصراف از صف'
                    : 'لغو ثبت‌نام'}
              </button>
            </div>
          )))}
      </div>
    </div>
  );
};
