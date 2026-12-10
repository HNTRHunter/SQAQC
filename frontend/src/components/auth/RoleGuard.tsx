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
    <div className="mx-auto max-w-lg rounded-[30px] bg-[#f7f7f9] p-9 text-center">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#f3eeff] text-[#5e27f7]">
        <LockKeyhole className="h-7 w-7" />
      </div>
      <h2 className="mt-4 font-display text-2xl font-normal tracking-[-0.6px] text-[#14121a]">
        {title}
      </h2>
      <p className="mt-2 text-sm leading-relaxed text-[#6f6d78]">{description}</p>
      {currentUser && (
        <p className="mt-3 rounded-[12px] bg-[#ffeef5] px-3 py-2 text-xs font-medium text-[#c81e68]">
          Tài khoản hiện tại ({currentUser.username} – {currentUser.role}) không có quyền truy cập
          phân hệ này.
        </p>
      )}
      <button type="button" onClick={onRequestLogin} className="btn-violet mt-6">
        {currentUser ? 'Chuyển sang Tài khoản có quyền' : 'Đăng nhập để Tiếp tục'}
      </button>
    </div>
  );
};
