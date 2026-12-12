import axios from 'axios';
import { useState } from 'react';

interface Props {
  onCancel: (token: string) => Promise<void>;
  onSuccess: () => void;
}

export const CancelRegistration = ({ onCancel, onSuccess }: Props) => {
  const [token, setToken] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleCancel = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);
    setError(null);
    setLoading(true);

    try {
      await onCancel(token.trim());
      setMessage('انصراف شما با موفقیت ثبت شد و صندلی به نفر بعدی صف اختصاص یافت.');
      setToken('');
      onSuccess();
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        setError(err.response?.data?.detail || 'توکن نامعتبر است یا قبلاً لغو شده است.');
      } else {
        setError('خطای ناشناخته‌ای رخ داد.');
      }
    }
    finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 bg-white rounded-2xl shadow-sm border border-slate-200">
      <h2 className="text-lg font-bold text-slate-800 mb-2">لغو ثبت‌نام</h2>
      <p className="text-xs text-slate-500 mb-4">
        با ثبت انصراف، صندلی شما بلافاصله به اولین نفر در صف انتظار تعلق می‌گیرد.
      </p>

      <form onSubmit={handleCancel} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">کد پیگیری (توکن)</label>
          <input
            type="text"
            required
            value={token}
            onChange={(e) => setToken(e.target.value)}
            placeholder="توکن انصراف خود را وارد کنید"
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-rose-500 text-sm font-mono"
          />
        </div>

        {error && (
          <div className="p-3 text-sm text-rose-600 bg-rose-50 border border-rose-100 rounded-xl">
            {error}
          </div>
        )}

        {message && (
          <div className="p-3 text-sm text-emerald-700 bg-emerald-50 border border-emerald-100 rounded-xl">
            {message}
          </div>
        )}

        <button
          type="submit"
          disabled={loading || !token.trim()}
          className="w-full py-2.5 px-4 bg-rose-600 hover:bg-rose-700 text-white font-medium text-sm rounded-xl transition-colors disabled:opacity-50"
        >
          {loading ? 'در حال پردازش...' : 'انصراف از کارگاه'}
        </button>
      </form>
    </div>
  );
};
