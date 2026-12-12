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
            کارگاه تخصصی
          </span>
          <h1 className="text-2xl font-bold text-slate-800 mt-2">{status.title}</h1>
        </div>

        <div className="flex items-center gap-3">
          <div className="text-center px-4 py-2 bg-slate-50 border border-slate-100 rounded-xl">
            <span className="block text-xs text-slate-500">ظرفیت کل</span>
            <span className="text-lg font-bold text-slate-800">{status.capacity}</span>
          </div>

          <div className="text-center px-4 py-2 bg-emerald-50 border border-emerald-100 rounded-xl">
            <span className="block text-xs text-emerald-600">قطعی شده</span>
            <span className="text-lg font-bold text-emerald-700">{status.confirmed_count}</span>
          </div>

          <div className="text-center px-4 py-2 bg-amber-50 border border-amber-100 rounded-xl">
            <span className="block text-xs text-amber-600">صف انتظار</span>
            <span className="text-lg font-bold text-amber-700">{status.waitlist_count}</span>
          </div>

          <div className="text-center px-4 py-2 bg-indigo-50 border border-indigo-100 rounded-xl">
            <span className="block text-xs text-indigo-600">باقی‌مانده</span>
            <span className="text-lg font-bold text-indigo-700">{remaining}</span>
          </div>
        </div>
      </div>
    </div>
  );
};
