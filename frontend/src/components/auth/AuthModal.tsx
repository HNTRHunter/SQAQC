import React, { useState } from 'react';
import { Award, KeyRound, ShieldCheck, UserCheck, X } from 'lucide-react';
import { api } from '../../api/client';
import { AuthTokenResponse } from '../../types';

interface AuthModalProps {
  open: boolean;
  onClose: () => void;
  onAuthenticated: (auth: AuthTokenResponse) => void;
  notify: (type: 'success' | 'error' | 'warning' | 'info', title: string, description?: string) => void;
}

const DEMO_ACCOUNTS = [
  {
    username: 'minhanh',
    label: 'Khách hàng Minh Anh',
    sub: 'CUSTOMER • SĐT 0901234567',
    badgeClass: 'border-emerald-200 bg-emerald-50 text-emerald-900 hover:bg-emerald-100',
  },
  {
    username: 'quocbao',
    label: 'Khách hàng Quốc Bảo',
    sub: 'CUSTOMER • Chủ đơn ORD-1003',
    badgeClass: 'border-emerald-200 bg-emerald-50 text-emerald-900 hover:bg-emerald-100',
  },
  {
    username: 'uehgreen',
    label: 'CLB Môi Trường Xanh UEH',
    sub: 'AMBASSADOR • AMB-UEHGREEN',
    badgeClass: 'border-rose-200 bg-rose-50 text-rose-900 hover:bg-rose-100',
  },
  {
    username: 'thaolien',
    label: 'KOC Thảo Liên',
    sub: 'AMBASSADOR • AMB-LOTUSLIFE',
    badgeClass: 'border-rose-200 bg-rose-50 text-rose-900 hover:bg-rose-100',
  },
  {
    username: 'admin',
    label: 'Quản trị viên Business',
    sub: 'ADMIN • Toàn quyền vận hành',
    badgeClass: 'border-slate-300 bg-slate-900 text-white hover:bg-slate-800',
  },
];

export const AuthModal: React.FC<AuthModalProps> = ({
  open,
  onClose,
  onAuthenticated,
  notify,
}) => {
  const [tab, setTab] = useState<'login' | 'register'>('login');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!open) return null;

  const performLogin = async (u: string, p: string) => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.login({ username: u, password: p });
      onAuthenticated(res);
      onClose();
      notify('success', `Xin chào, ${res.user.fullName}!`, `Đã đăng nhập vai trò ${res.user.role}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Đăng nhập thất bại');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (tab === 'login') {
      await performLogin(username, password);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const res = await api.register({
        username: username.trim(),
        password,
        fullName: fullName.trim(),
        phone: phone.trim(),
      });
      onAuthenticated(res);
      onClose();
      notify('success', 'Đăng ký tài khoản thành công', `Chào mừng ${res.user.fullName} đến với LotusShop!`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Đăng ký thất bại');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 p-4 backdrop-blur-sm">
      <div className="w-full max-w-lg overflow-hidden rounded-3xl border border-stone-200 bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-stone-100 bg-emerald-950 px-6 py-4 text-white">
          <div className="flex items-center gap-2.5">
            <KeyRound className="h-5 w-5 text-rose-300" />
            <div>
              <h3 className="text-base font-extrabold">Xác thực Tài khoản LotusShop v2.0</h3>
              <p className="text-[11px] text-emerald-200">Bảo mật JWT &amp; Phân quyền RBAC B2A2C</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-1.5 text-emerald-200 hover:bg-white/10 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-6">
          {/* Mode Tabs */}
          <div className="mb-5 grid grid-cols-2 rounded-xl bg-stone-100 p-1">
            <button
              type="button"
              onClick={() => {
                setTab('login');
                setError(null);
              }}
              className={`rounded-lg py-2 text-xs font-bold transition ${
                tab === 'login' ? 'bg-white text-emerald-950 shadow-sm' : 'text-slate-600'
              }`}
            >
              Đăng nhập
            </button>
            <button
              type="button"
              onClick={() => {
                setTab('register');
                setError(null);
              }}
              className={`rounded-lg py-2 text-xs font-bold transition ${
                tab === 'register' ? 'bg-white text-emerald-950 shadow-sm' : 'text-slate-600'
              }`}
            >
              Đăng ký Khách hàng mới
            </button>
          </div>

          {tab === 'login' && (
            <div className="mb-5">
              <p className="mb-2 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-700" />
                Đăng nhập nhanh tài khoản mẫu (Mật khẩu: Lotus@2026)
              </p>
              <div className="grid gap-2 sm:grid-cols-2">
                {DEMO_ACCOUNTS.map((acc) => (
                  <button
                    key={acc.username}
                    type="button"
                    disabled={loading}
                    onClick={() => void performLogin(acc.username, 'Lotus@2026')}
                    className={`flex flex-col items-start rounded-xl border px-3 py-2 text-left transition ${acc.badgeClass}`}
                  >
                    <span className="flex items-center gap-1 text-xs font-bold">
                      {acc.username === 'admin' ? (
                        <ShieldCheck className="h-3.5 w-3.5" />
                      ) : acc.sub.startsWith('AMBASSADOR') ? (
                        <Award className="h-3.5 w-3.5" />
                      ) : (
                        <UserCheck className="h-3.5 w-3.5" />
                      )}
                      {acc.label}
                    </span>
                    <span className="mt-0.5 text-[10px] opacity-80">{acc.sub}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3.5">
            {tab === 'register' && (
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Họ và tên</label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Nguyễn Văn A"
                    className="w-full rounded-xl border border-stone-200 px-3.5 py-2 text-sm outline-none focus:border-emerald-600"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Số điện thoại</label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="0901234567"
                    className="w-full rounded-xl border border-stone-200 px-3.5 py-2 text-sm outline-none focus:border-emerald-600"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Tên đăng nhập</label>
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="VD: minhanh, uehgreen, admin"
                className="w-full rounded-xl border border-stone-200 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-600"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Mật khẩu</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-stone-200 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-600"
              />
            </div>

            {error && (
              <p className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-emerald-900 py-2.5 text-sm font-bold text-white shadow-md transition hover:bg-emerald-800 disabled:opacity-60"
            >
              {loading ? 'Đang xác thực...' : tab === 'login' ? 'Đăng nhập Hệ thống' : 'Tạo Tài khoản & Đăng nhập'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
