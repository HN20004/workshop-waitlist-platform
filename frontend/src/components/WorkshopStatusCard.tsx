import type { WorkshopStatus } from '@/types';

interface Props {
  status: WorkshopStatus | null;
  loading: boolean;
}

export const WorkshopStatusCard = ({ status, loading }: Props) => {
  if (loading) {
    return (
      <div className="p-6 bg-white rounded-2xl shadow-sm border border-slate-100 animate-pulse">
        <div className="h-6 bg-slate-200 rounded w-1/3 mb-4"></div>
        <div className="h-4 bg-slate-100 rounded w-1/2"></div>
      </div>
    );
  }

  if (!status) return null;

  const remaining = Math.max(0, status.capacity - status.confirmed_count);

  return (
    <div className="p-6 bg-white rounded-2xl shadow-sm border border-slate-200">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <span className="text-xs font-semibold px-2.5 py-1 bg-indigo-50 text-indigo-700 rounded-full">
            کارگاه تخصصی باسلام
          </span>
          <h1 className="text-xl md:text-2xl font-black text-slate-800 mt-2">{status.title}</h1>
          <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 mt-3 font-medium">
            <span className="flex items-center gap-1.5">
              <span>📅</span> چهارشنبه ۲۶ آذر • ساعت ۱۷:۰۰
            </span>
            <span className="flex items-center gap-1.5">
              <span>📍</span> آنلاین (اسکای‌روم باسلام)
            </span>
            <span className="flex items-center gap-1.5">
              <span>🎟️</span> ظرفیت کارگاه: {status.capacity} نفر
            </span>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
          {remaining > 0 ? (
            <div className="flex items-center gap-2 px-3 py-1.5 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-xl text-xs font-medium">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              {remaining <= 3 ? `تنها ${remaining} صندلی باقی‌مانده` : 'پذیرش فعال صندلی‌های اصلی'}
            </div>
          ) : (
            <div className="flex items-center gap-2 px-3 py-1.5 bg-amber-50 border border-amber-200 text-amber-800 rounded-xl text-xs font-medium">
              <span className="w-2 h-2 rounded-full bg-amber-500"></span>
              ظرفیت اصلی تکمیل • پذیرش در لیست انتظار ({status.waitlist_count} نفر در نوبت)
            </div>
          )}
        </div>
        </div>
    </div>
  );
};
