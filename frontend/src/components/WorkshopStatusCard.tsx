import type { WorkshopStatus } from '@/types';
import {
  CalendarDays,
  Video,
  Armchair,
  Ticket,

} from 'lucide-react';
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
  const waitlist = status.waitlist_count;

  return (
    <section className="space-y-5">
      {/* Event Hero */}
      <div className="relative overflow-hidden rounded-3xl bg-[#252A62] p-6 md:p-9 text-white">
        <div className="absolute -left-20 -top-20 w-64 h-64 bg-indigo-400/20 rounded-full blur-3xl" />
        <div className="absolute right-1/2 bottom-0 w-64 h-64 bg-violet-500/10 rounded-full blur-3xl" />

        <div className="relative z-10">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400" />
            <span className="text-xs font-semibold text-emerald-200">
              {status.capacity > status.confirmed_count
                ? 'ثبت‌نام در حال انجام است'
                : 'ظرفیت تکمیل شده'}
            </span>
          </div>

          <h2 className="text-2xl md:text-3xl font-black mt-7">
            {status.title}
          </h2>

          <p className="text-indigo-200 text-sm mt-2">
            مدیریت هوشمند ثبت‌نام و ظرفیت کارگاه
          </p>

          <div className="flex flex-wrap gap-x-7 gap-y-4 mt-8 pt-6 border-t border-white/10">
            <div className="flex items-center gap-2 text-sm text-indigo-100">
              <CalendarDays size={17} />
              چهارشنبه ۲۶ آذر · ساعت ۱۷:۰۰
            </div>

            <div className="flex items-center gap-2 text-sm text-indigo-100">
              <Video size={17} />
              آنلاین · اسکای‌روم
            </div>

            <div className="flex items-center gap-2 text-sm text-indigo-100">
              {remaining > 0 ? (<>
                            <Armchair size={17} />                
                `فقط ${remaining.toLocaleString('fa-IR')} نفر ظرفیت باقی مانده!`
                </>
              ) : (
                <>
                  <Ticket size={17} />
                  {waitlist > 0
                    ? `ظرفیت تکمیل است؛ ${waitlist.toLocaleString('fa-IR')} نفر در صف انتظار هستند.`
                    : 'ظرفیت تکمیل است؛ صف انتظار هست...'}
                </>
              )}
            </div>          </div>
        </div>
      </div>

    </section>
  );
};
