import { useEffect, useState, useCallback } from 'react';
import { getWorkshopStatus, registerUser, cancelRegistration } from '@/api';
import type { WorkshopStatus, RegistrationResponse } from '@/types';
import { WorkshopStatusCard } from '@/components/WorkshopStatusCard';
import { RegisterForm } from '@/components/RegisterForm';
import { CancelRegistration } from '@/components/CancelRegistration';
import { Toaster } from 'sonner';

export function App() {
  const [status, setStatus] = useState<WorkshopStatus | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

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

  const handleRegister = async (fullName: string, phone: string): Promise<RegistrationResponse> => {
    return await registerUser(1, { full_name: fullName, phone });
  };

  const handleCancel = async (token: string): Promise<void> => {
    await cancelRegistration(token);
  };

  return (
    <main className="min-h-screen bg-slate-100/70 p-4 md:p-8" dir="rtl">
      <div className="max-w-4xl mx-auto space-y-6">
        <header className="border-b border-slate-200 pb-4">
          <h1 className="text-xl font-black text-slate-800">
            سامانه مدیریت ثبت‌نام و صف انتظار باسلام
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            مدیریت خودکار ظرفیت کارگاه و صف انتظار نوبت‌دهی
          </p>
        </header>

        {error && (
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

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <RegisterForm onRegister={handleRegister} onSuccess={fetchStatus} />
          <CancelRegistration onCancel={handleCancel} onSuccess={fetchStatus} />
        </div>
      </div>
      <Toaster position="top-center" richColors dir="rtl" />

    </main>
  );
}

export default App;
