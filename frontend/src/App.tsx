import { useEffect, useState, useCallback, useRef } from 'react';
import { getWorkshopStatus, registerUser, cancelRegistration, fetchBatchRegistrationStatus } from '@/api';
import type { WorkshopStatus, RegistrationResponse, LocalRegistration } from '@/types';
import { WorkshopStatusCard } from '@/components/WorkshopStatusCard';
import { RegisterForm } from '@/components/RegisterForm';
import { toast, Toaster } from 'sonner';
import { MyRegistrations } from './components/MyRegistrations';
import { CalendarCheck } from 'lucide-react';

export function App() {
  const [status, setStatus] = useState<WorkshopStatus | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [myRegistrations, setMyRegistrations] = useState<LocalRegistration[]>(() => {
    try {
      const raw = localStorage.getItem('my_registrations');
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  const notifiedTokensRef = useRef<Set<string>>(new Set());

  const fetchStatus = useCallback(async () => {
    try {
      const data = await getWorkshopStatus(1);
      setStatus(data);
      setError(null);
    } catch {
      setError('خطا در دریافت اطلاعات کارگاه. اطمینان حاصل کنید بک‌اند در حال اجراست.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let isSubscribed = true;

    getWorkshopStatus(1)
      .then((data) => {
        if (isSubscribed) {
          setStatus(data);
          setError(null);
        }
      })
      .catch(() => {
        if (isSubscribed) {
          setError('خطا در دریافت اطلاعات کارگاه. اطمینان حاصل کنید بک‌اند در حال اجراست.');
        }
      })
      .finally(() => {
        if (isSubscribed) {
          setLoading(false);
        }
      });

    return () => {
      isSubscribed = false;
    };
  }, []);

  const syncTokensWithServer = useCallback(async () => {
    const raw = localStorage.getItem('my_registrations');
    const currentList: LocalRegistration[] = raw ? JSON.parse(raw) : [];

    const activeTokens = currentList
      .filter((item) => item.status === 'CONFIRMED' || item.status === 'WAITLIST')
      .map((item) => item.token);

    if (activeTokens.length === 0) return;

    try {
      const serverStatuses = await fetchBatchRegistrationStatus(activeTokens);
      const serverStatusMap = new Map(
        serverStatuses.map((s) => [s.cancellation_token, s])
      );

      setMyRegistrations((prev) => {
        let hasChanged = false;

        const nextRegistrations = prev.map((localItem) => {
          const serverData = serverStatusMap.get(localItem.token);
          if (!serverData) return localItem;

          // بررسی ارتقا از صف به قطعی یا تغییر موقعیت صف
          if (
            serverData.status !== localItem.status ||
            serverData.waitlist_position !== localItem.waitlistPosition
          ) {
            hasChanged = true;
            if (
              localItem.status === 'WAITLIST' &&
              serverData.status === 'CONFIRMED' &&
              !notifiedTokensRef.current.has(localItem.token)
            ) {
              notifiedTokensRef.current.add(localItem.token);
              toast.success(`تبریک! ظرفیت خالی شد و ثبت‌نام ${localItem.fullName} قطعی گردید.`);
            }

            return {
              ...localItem,
              status: serverData.status as 'CONFIRMED' | 'WAITLIST',
              waitlistPosition: serverData.waitlist_position,
            };
          }
          return localItem;
        });

        if (hasChanged) {
          localStorage.setItem('my_registrations', JSON.stringify(nextRegistrations));
          return nextRegistrations;
        }
        return prev;
      });
    } catch (e) {
      console.error('Failed to sync statuses', e);
    }
  }, []);


  useEffect(() => {
    const intervalId = setInterval(async () => {
      // فقط توکن‌هایی که وضعیت لغوشده ندارند استعلام شوند
      const activeTokens = myRegistrations
        .filter((item) => item.status === 'CONFIRMED' || item.status === 'WAITLIST')
        .map((item) => item.token);

      if (activeTokens.length === 0) return;

      try {
        const serverStatuses = await fetchBatchRegistrationStatus(activeTokens);

        // نگاشت بر اساس cancellation_token که از سرور می‌آید
        const serverStatusMap = new Map(
          serverStatuses.map((s) => [s.cancellation_token, s.status])
        );

        setMyRegistrations((prev) => {
          let hasChanged = false;

          const nextRegistrations = prev
            .filter((localItem) => {
              const currentServerStatus = serverStatusMap.get(localItem.token);
              if (currentServerStatus === 'CANCELLED') {
                hasChanged = true;
                return false;
              }
              return true;
            })
            .map((localItem) => {
              const currentServerStatus = serverStatusMap.get(localItem.token);
              if (currentServerStatus && currentServerStatus !== localItem.status) {
                hasChanged = true;
                if (localItem.status === 'WAITLIST' && currentServerStatus === 'CONFIRMED') {
                  toast.success(`تبریک! ظرفیت خالی شد و ثبت‌نام ${localItem.fullName} قطعی گردید.`);
                }
                return { ...localItem, status: currentServerStatus as 'CONFIRMED' | 'WAITLIST' };
              }
              return localItem;
            });

          if (hasChanged) {
            localStorage.setItem('my_registrations', JSON.stringify(nextRegistrations));
            fetchStatus();
            return nextRegistrations;
          }

          return prev;
        });
      } catch {
        return ""
      }
    }, 5000);

    return () => clearInterval(intervalId);
  }, [myRegistrations]);


  const handleRegister = async (fullName: string, phone: string): Promise<RegistrationResponse> => {
    const res = await registerUser(1, { full_name: fullName, phone });

    const newEntry: LocalRegistration = {
      token: res.cancellation_token,
      fullName,
      phone,
      status: res.status,
      createdAt: new Date().toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit' }),
    };

    setMyRegistrations((prev) => {
      const updated = [newEntry, ...prev];
      localStorage.setItem('my_registrations', JSON.stringify(updated));
      return updated;
    });

    return res;
  };

  const handleCancel = async (token: string, name?: string): Promise<void> => {
    try {
      await cancelRegistration(token);
      setMyRegistrations((prev) => {
        const updated = prev.filter((item) => item.token !== token);
        localStorage.setItem('my_registrations', JSON.stringify(updated));
        return updated;
      });
      toast.success(name ? `ثبت‌نام ${name} لغو شد` : 'ثبت‌نام لغو شد');
      await fetchStatus();
      await syncTokensWithServer();
    } catch {
      toast.error('خطا در لغو ثبت‌نام');
      throw new Error('Cancel failed');
    }
  };

  return (
    <main className="min-h-screen bg-[#F5F6FA] px-4 py-6 md:px-8 md:py-10" dir="rtl">
      <div className="max-w-6xl mx-auto space-y-7">
        <header className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-indigo-600 flex items-center justify-center shadow-lg shadow-indigo-600/20">
              <CalendarCheck className="w-6 h-6 text-white" />
            </div>

            <div>
              <h1 className="text-lg font-extrabold text-slate-900">
                مدیریت رویداد
              </h1>
              <p className="text-xs text-slate-500 mt-1">
                سامانه ثبت‌نام و مدیریت ظرفیت باسلام
              </p>
            </div>
          </div>

          <div className="hidden sm:flex items-center gap-2 px-3 py-2 bg-white border border-slate-200 rounded-xl">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            <span className="text-xs font-medium text-slate-600">
              اتصال به سامانه
            </span>
          </div>
        </header>        {error && (
          <div className="p-4 bg-rose-50 border border-rose-200 text-rose-700 text-sm rounded-xl flex items-center justify-between">
            <span>{error}</span>
            <button
              onClick={fetchStatus}
              className="px-3 py-1 bg-rose-600 text-white text-xs rounded-lg hover:bg-rose-700 transition"
            >
              تلاش مجدد
            </button>
          </div>
        )}
        <WorkshopStatusCard status={status} loading={loading} />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-7 items-start">
          <div className="lg:col-span-5 order-1">
            <RegisterForm
              onRegister={handleRegister}
              onSuccess={fetchStatus}
              isWaitlist={status ? status.capacity - status.confirmed_count <= 0 : false}
            />
          </div>

          <div className="lg:col-span-7 order-2">
            <MyRegistrations
              items={myRegistrations}
              onCancel={handleCancel}
            />
          </div>
        </div>        </div>

      <Toaster position="top-center" richColors dir="rtl" />


    </main>
  );
}

export default App;
