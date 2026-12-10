import React, { useState } from 'react';
import { Award, KeyRound, ShieldCheck, UserCheck, X } from 'lucide-react';
import { api } from '../../api/client';
import { AuthTokenResponse } from '../../types';

interface AuthModalProps {
  open: boolean;
  onClose: () => void;
  onAuthenticated: (auth: AuthTokenResponse) => void;
  notify: (
    type: 'success' | 'error' | 'warning' | 'info',
    title: string,
    description?: string
  ) => void;
}

const DEMO_ACCOUNTS = [
  {
    username: 'minhanh',
    label: 'Khách hàng Minh Anh',
    sub: 'CUSTOMER • SĐT 0901234567',
    badgeClass: 'bg-[#f7f7f9] text-[#14121a] ring-1 ring-[#ecebf0] hover:ring-[#5e27f7]',
  },
  {
    username: 'quocbao',
    label: 'Khách hàng Quốc Bảo',
    sub: 'CUSTOMER • Chủ đơn ORD-1003',
    badgeClass: 'bg-[#f7f7f9] text-[#14121a] ring-1 ring-[#ecebf0] hover:ring-[#5e27f7]',
  },
  {
    username: 'uehgreen',
    label: 'CLB Môi Trường Xanh UEH',
    sub: 'AMBASSADOR • AMB-UEHGREEN',
    badgeClass: 'bg-[#ffeef5] text-[#c81e68] ring-1 ring-[#fbc7de] hover:bg-[#fcd5e6]',
  },
  {
    username: 'thaolien',
    label: 'KOC Thảo Liên',
    sub: 'AMBASSADOR • AMB-LOTUSLIFE',
    badgeClass: 'bg-[#ffeef5] text-[#c81e68] ring-1 ring-[#fbc7de] hover:bg-[#fcd5e6]',
  },
  {
    username: 'admin',
    label: 'Quản trị viên Business',
    sub: 'ADMIN • Toàn quyền vận hành',
    badgeClass: 'bg-[#0d0b14] text-white hover:bg-[#5e27f7]',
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
      notify(
        'success',
        'Đăng ký tài khoản thành công',
        `Chào mừng ${res.user.fullName} đến với Lotus Shop!`
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Đăng ký thất bại');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#100d1c]/55 p-4 backdrop-blur-md"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg overflow-hidden rounded-[30px] bg-white shadow-[0_28px_80px_rgba(0,0,0,0.25)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="flex items-center justify-between px-6 py-5 text-white"
          style={{
            background: 'radial-gradient(circle at 20% 20%, #5e27f7 0%, #4315cc 60%, #2b0b96 100%)',
          }}
        >
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white/15 text-[#ffce2b]">
              <KeyRound className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-display text-lg font-medium">Xác Thực Tài Khoản Lotus Shop</h3>
              <p className="text-[11.5px] text-white/80">
                Spring Security 6 JWT &amp; Phân quyền RBAC B2A2C
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-white/15 text-white transition hover:bg-white/25"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-6">
          {/* Mode Tabs */}
          <div className="mb-5 grid grid-cols-2 rounded-[14px] bg-[#f5f5f7] p-1">
            <button
              type="button"
              onClick={() => {
                setTab('login');
                setError(null);
              }}
              className={`rounded-[10px] py-2 text-xs font-medium transition ${
                tab === 'login' ? 'bg-white text-[#5e27f7] shadow-sm' : 'text-[#6f6d78]'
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
              className={`rounded-[10px] py-2 text-xs font-medium transition ${
                tab === 'register' ? 'bg-white text-[#5e27f7] shadow-sm' : 'text-[#6f6d78]'
              }`}
            >
              Đăng ký Khách hàng mới
            </button>
          </div>

          {tab === 'login' && (
            <div className="mb-5">
              <p className="mb-2.5 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#6f6d78]">
                <ShieldCheck className="h-3.5 w-3.5 text-[#5e27f7]" />
                Đăng nhập nhanh tài khoản mẫu DB (Mật khẩu: Lotus@2026)
              </p>
              <div className="grid gap-2 sm:grid-cols-2">
                {DEMO_ACCOUNTS.map((acc) => (
                  <button
                    key={acc.username}
                    type="button"
                    disabled={loading}
                    onClick={() => void performLogin(acc.username, 'Lotus@2026')}
                    className={`flex flex-col items-start rounded-[14px] px-3.5 py-2.5 text-left transition ${acc.badgeClass}`}
                  >
                    <span className="flex items-center gap-1.5 text-xs font-medium">
                      {acc.username === 'admin' ? (
                        <ShieldCheck className="h-3.5 w-3.5 text-[#ffce2b]" />
                      ) : acc.sub.startsWith('AMBASSADOR') ? (
                        <Award className="h-3.5 w-3.5" />
                      ) : (
                        <UserCheck className="h-3.5 w-3.5 text-[#5e27f7]" />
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
                  <label className="mb-1 block text-xs font-medium text-[#3a3745]">Họ và tên</label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Nguyễn Văn A"
                    className="w-full rounded-[13px] border border-[#e2e1e8] px-3.5 py-2.5 text-sm text-[#14121a] outline-none focus:border-[#5e27f7]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#3a3745]">
                    Số điện thoại
                  </label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="0901234567"
                    className="w-full rounded-[13px] border border-[#e2e1e8] px-3.5 py-2.5 text-sm text-[#14121a] outline-none focus:border-[#5e27f7]"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="mb-1 block text-xs font-medium text-[#3a3745]">Tên đăng nhập</label>
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="VD: minhanh, uehgreen, admin"
                className="w-full rounded-[13px] border border-[#e2e1e8] px-3.5 py-2.5 text-sm text-[#14121a] outline-none focus:border-[#5e27f7]"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[#3a3745]">Mật khẩu</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-[13px] border border-[#e2e1e8] px-3.5 py-2.5 text-sm text-[#14121a] outline-none focus:border-[#5e27f7]"
              />
            </div>

            {error && (
              <p className="rounded-[13px] bg-[#ffeef5] px-3.5 py-2 text-xs font-medium text-[#c81e68] ring-1 ring-[#fbc7de]">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="btn-violet w-full !py-3 !text-sm !font-medium"
            >
              {loading
                ? 'Đang xác thực...'
                : tab === 'login'
                ? 'Đăng nhập Hệ thống'
                : 'Tạo Tài khoản & Đăng nhập'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
