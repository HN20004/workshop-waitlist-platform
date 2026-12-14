import { useState } from 'react';
import type { LocalRegistration } from '@/types';

interface Props {
  items: LocalRegistration[];
  onCancel: (token: string, name: string) => Promise<void>;
}
import { Ticket, Phone, Clock, XCircle } from 'lucide-react';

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
    <div className="p-6 bg-white rounded-2xl border border-slate-200/70 shadow-sm">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
            <Ticket size={21} />
          </div>

          <div>
            <h2 className="text-lg font-extrabold text-slate-900">
              بلیت‌های من
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              مدیریت ثبت‌نام‌های شما
            </p>
          </div>
        </div>

        <span className="px-3 py-1.5 bg-slate-100 text-slate-600 rounded-lg text-xs font-bold">
          {items.length} بلیت
        </span>
      </div>      <div className="space-y-3">
        {items.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-14 px-5 rounded-2xl border border-dashed border-slate-200 bg-slate-50/50">
            <div className="w-14 h-14 rounded-2xl bg-indigo-50 text-indigo-400 flex items-center justify-center mb-4">
              <Ticket size={27} />
            </div>

            <h3 className="font-bold text-slate-700 text-sm">
              هنوز بلیتی ندارید
            </h3>

            <p className="text-xs text-slate-400 mt-2 text-center">
              پس از ثبت‌نام در کارگاه، بلیت شما در این قسمت نمایش داده می‌شود.
            </p>
          </div>
        ) : (
          items.map((item) => (
            <div
              key={item.token}
              className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-white hover:border-indigo-200 hover:shadow-md transition-all duration-200"
            >
              <div className="p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-bold text-slate-900">
                      {item.fullName}
                    </h3>

                    <div className="flex items-center gap-2 mt-2 text-xs text-slate-500">
                      <Phone size={14} />
                      <span dir="ltr">{item.phone}</span>
                    </div>
                  </div>

                  <span className={`shrink-0 text-xs font-bold px-3 py-1.5 rounded-lg ${item.status === 'CONFIRMED'
                      ? 'bg-emerald-50 text-emerald-700'
                      : 'bg-amber-50 text-amber-700'
                    }`}>
                    {item.status === 'CONFIRMED'
                      ? 'ثبت‌نام موفق'
                      : `نفر ${item.waitlistPosition ?? '...'} در صف`}
                  </span>
                </div>

                <div className="mt-5 pt-4 border-t border-dashed border-slate-200 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-1.5 text-xs text-slate-400">
                    <Clock size={14} />
                    {item.createdAt}
                  </div>

                  <button
                    onClick={() => handleCancelClick(item.token, item.fullName)}
                    disabled={cancelingToken === item.token}
                    className="flex items-center gap-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50 px-3 py-2 rounded-lg transition disabled:opacity-50"
                  >
                    <XCircle size={15} />

                    {cancelingToken === item.token
                      ? 'در حال انجام...'
                      : item.status === 'WAITLIST'
                        ? 'انصراف از صف'
                        : 'لغو ثبت‌نام'}
                  </button>
                </div>
              </div>
            </div>
          )))}
      </div>
    </div>
  );
};
