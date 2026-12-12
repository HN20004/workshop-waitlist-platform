import { useState } from 'react';
import type { LocalRegistration } from '@/types';

  interface Props {
    items: LocalRegistration[];
    onCancel: (token: string, name: string) => Promise<void>;
  }


export const MyRegistrations = ({items, onCancel  }: Props) => {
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
        {items.map((item) => (
          <div
            key={item.token}
            className="flex items-center justify-between p-3.5 bg-slate-50 border border-slate-200 rounded-xl"
          >
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="font-semibold text-slate-800 text-sm">{item.fullName}</span>
                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                    item.status === 'CONFIRMED'
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-amber-100 text-amber-800'
                  }`}
                >
                  {item.status === 'CONFIRMED' ? 'قطعی' : 'در صف'}
                </span>
              </div>
              <p className="text-xs text-slate-500 font-mono" dir="ltr">{item.phone}</p>
            </div>

            <button
              onClick={() => handleCancelClick(item.token, item.fullName)}
              disabled={cancelingToken === item.token}
              className="px-3 py-1.5 text-xs font-medium text-rose-700 bg-rose-50 border border-rose-200 rounded-lg hover:bg-rose-100 disabled:opacity-50 transition"
            >
              {cancelingToken === item.token ? 'در حال لغو...' : 'لغو ثبت‌نام'}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};
