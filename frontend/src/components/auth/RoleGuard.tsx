import React from 'react';
import { LockKeyhole } from 'lucide-react';
import { AuthUser, UserRole } from '../../types';

interface RoleGuardProps {
  allowedRoles: UserRole[];
  currentUser: AuthUser | null;
  title: string;
  description: string;
  onRequestLogin: () => void;
  children: React.ReactNode;
}

export const RoleGuard: React.FC<RoleGuardProps> = ({
  allowedRoles,
  currentUser,
  title,
  description,
  onRequestLogin,
  children,
}) => {
  if (currentUser && allowedRoles.includes(currentUser.role)) {
    return <>{children}</>;
  }

  return (
    <div className="mx-auto max-w-lg rounded-3xl border border-stone-200 bg-white p-8 text-center shadow-sm">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-800">
        <LockKeyhole className="h-7 w-7" />
      </div>
      <h2 className="mt-4 text-xl font-extrabold text-slate-900">{title}</h2>
      <p className="mt-2 text-sm leading-relaxed text-slate-600">{description}</p>
      {currentUser && (
        <p className="mt-2 text-xs font-semibold text-rose-600">
          Tài khoản hiện tại ({currentUser.username} – {currentUser.role}) không có quyền truy cập phân hệ này.
        </p>
      )}
      <button
        type="button"
        onClick={onRequestLogin}
        className="mt-6 inline-flex items-center justify-center rounded-xl bg-emerald-900 px-6 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-800"
      >
        {currentUser ? 'Chuyển sang Tài khoản có quyền' : 'Đăng nhập để Tiếp tục'}
      </button>
    </div>
  );
};
