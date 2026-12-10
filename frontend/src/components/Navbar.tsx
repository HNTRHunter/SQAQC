import React, { useEffect, useState } from 'react';
import {
  Award,
  LogOut,
  RotateCcw,
  ShieldCheck,
  ShoppingBag,
  Store,
} from 'lucide-react';
import { Ambassador, AppRole, AuthUser, CustomerTab } from '../types';

interface NavbarProps {
  role: AppRole;
  onRoleChange: (role: AppRole) => void;
  customerTab: CustomerTab;
  onCustomerTabChange: (tab: CustomerTab) => void;
  currentUser: AuthUser | null;
  onOpenAuth: () => void;
  onLogout: () => void;
  cartCount: number;
  onOpenCart: () => void;
  onRequestReset: () => void;
  isResetting: boolean;
  selectedAmbassador?: Ambassador | null;
}

const CUSTOMER_NAV_ITEMS: { id: CustomerTab; label: string }[] = [
  { id: 'store', label: 'Khám phá' },
  { id: 'products', label: 'Cửa hàng Sen' },
  { id: 'ecosystem', label: 'Hệ sinh thái' },
  { id: 'b2a-impact', label: 'Hiệu quả B2A' },
  { id: 'ambassadors', label: 'Đại sứ & KH' },
  { id: 'gift-service', label: 'Set Quà' },
  { id: 'lookup', label: 'Tra cứu đơn' },
];

export const Navbar: React.FC<NavbarProps> = ({
  role,
  onRoleChange,
  customerTab,
  onCustomerTabChange,
  currentUser,
  onOpenAuth,
  onLogout,
  cartCount,
  onOpenCart,
  onRequestReset,
  isResetting,
  selectedAmbassador,
}) => {
  const isAdmin = currentUser?.role === 'ADMIN';
  const [navTheme, setNavTheme] = useState<'default' | 'scrolled-light' | 'on-purple'>('default');

  useEffect(() => {
    const handleScroll = () => {
      const sy = window.scrollY;
      const indigoEl = document.getElementById('indigoShowcase');
      if (role === 'customer' && customerTab === 'store' && indigoEl) {
        const rect = indigoEl.getBoundingClientRect();
        if (rect.top <= 80 && rect.bottom >= 115) {
          setNavTheme('on-purple');
          return;
        }
      }
      if (sy > 18) {
        setNavTheme('scrolled-light');
      } else {
        setNavTheme('default');
      }
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [role, customerTab]);

  const themeClass =
    navTheme === 'on-purple'
      ? 'on-purple'
      : navTheme === 'scrolled-light'
        ? 'scrolled-light'
        : '';

  return (
    <header className={`topbar-wrap ${themeClass}`}>
      <nav
        className="mx-auto w-full max-w-[1360px] space-y-2.5 sm:px-2 lg:px-4"
        aria-label="Điều hướng chính Lotus Shop"
      >
        {/* Row 1: Brand Logo • 3-Role B2A2C Portal Switcher • Auth & Cart */}
        <div className="flex items-center justify-between gap-3 md:grid md:grid-cols-[1fr_auto_1fr]">
          {/* Left: Outcrowd Signature Brand Logo + Active Ambassador Chip */}
          <div className="flex min-w-0 items-center gap-3 md:justify-self-start">
            <button
              type="button"
              onClick={() => {
                onRoleChange('customer');
                onCustomerTabChange('store');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="brand-logo inline-flex shrink-0 items-center"
              aria-label="Trang chủ Lotus Shop"
            >
              <img
                src="/images/lotus-wordmark.svg?v=6"
                alt="Lotus Shop"
                className="h-8 w-auto object-contain sm:h-9"
              />
            </button>

            {role === 'customer' && selectedAmbassador && (
              <button
                type="button"
                onClick={() => onCustomerTabChange('ambassadors')}
                title={`Đang kích hoạt ưu đãi đối tác -${selectedAmbassador.partnerDiscountRate}% từ ${selectedAmbassador.name}`}
                className="hidden shrink-0 items-center gap-1.5 rounded-full bg-[#ffeef5] px-3 py-1 text-[11.5px] font-medium text-[#d42672] ring-1 ring-[#fbcfe3] transition hover:bg-[#fcd5e6] xl:inline-flex"
              >
                <Award className="h-3.5 w-3.5 text-[#ff559d]" />
                <span>{selectedAmbassador.code}</span>
                <span className="rounded-full bg-[#ff6bab] px-1.5 py-0.2 text-[10px] font-semibold text-white">
                  -{selectedAmbassador.partnerDiscountRate}%
                </span>
              </button>
            )}
          </div>

          {/* Center: 3-Role B2A2C Portal Switcher Pill */}
          <div
            className="nav-pill-bar hidden shrink-0 md:flex md:justify-self-center"
            role="tablist"
            aria-label="Phân hệ B2A2C"
          >
            <button
              type="button"
              onClick={() => onRoleChange('customer')}
              className={`nav-pill-btn ${role === 'customer' ? 'active' : ''}`}
              title="Phân hệ Khách hàng & Cửa hàng Sen"
            >
              <Store className="h-3.5 w-3.5" />
              <span>Cửa hàng</span>
            </button>

            <button
              type="button"
              onClick={() => onRoleChange('ambassador')}
              className={`nav-pill-btn ${role === 'ambassador'
                ? '!bg-[#ff6bab] !text-white font-medium shadow-sm'
                : ''
                }`}
              title="Portal Đại sứ Thương hiệu (B2A)"
            >
              <Award className="h-3.5 w-3.5" />
              <span>Đại sứ</span>
            </button>

            <button
              type="button"
              onClick={() => onRoleChange('admin')}
              className={`nav-pill-btn ${role === 'admin'
                ? '!bg-[#0d0b14] !text-white font-medium shadow-sm'
                : ''
                }`}
              title="Quản trị Vận hành Business Core"
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>Quản trị</span>
            </button>
          </div>

          {/* Right: Auth, Admin Seed Reset & Dark Pill Cart CTA */}
          <div className="flex shrink-0 items-center gap-2.5 md:justify-self-end">
            {/* [FIX AC-D02] Reset Seed button is strictly hidden from non-Admin users */}
            {isAdmin && (
              <button
                type="button"
                onClick={onRequestReset}
                disabled={isResetting}
                title="Khôi phục dữ liệu mẫu (Chỉ dành cho Admin)"
                className="inline-flex items-center gap-1.5 rounded-[12px] border border-[#e2e1e8] bg-white px-3 py-2 text-xs font-medium text-[#14121a] transition hover:border-[#5e27f7] hover:text-[#5e27f7] disabled:opacity-50"
              >
                <RotateCcw className={`h-3.5 w-3.5 ${isResetting ? 'animate-spin' : ''}`} />
                <span className="hidden xl:inline">Reset Mẫu</span>
              </button>
            )}

            {currentUser ? (
              <div className="flex items-center gap-2 rounded-[13px] bg-[#f5f5f7] py-1.5 pl-3 pr-1.5 ring-1 ring-[#ecebf0]">
                <div className="hidden text-right sm:block">
                  <p className="max-w-[130px] truncate text-xs font-medium text-[#14121a]">
                    {currentUser.fullName}
                  </p>
                  <p className="text-[10px] font-medium tracking-wide text-[#5e27f7]">
                    {currentUser.role}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onLogout}
                  title="Đăng xuất"
                  className="inline-flex items-center gap-1 rounded-[10px] bg-white px-2.5 py-1.5 text-xs font-medium text-[#14121a] shadow-sm transition hover:bg-[#ffeef5] hover:text-[#d42672]"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span className="sm:hidden">{currentUser.username}</span>
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={onOpenAuth}
                className="nav-login-text whitespace-nowrap px-2 py-2 text-[13.5px] font-normal text-[#14121a] transition hover:opacity-70"
              >
                Đăng nhập
              </button>
            )}

            {role === 'customer' && (
              <button
                type="button"
                onClick={onOpenCart}
                aria-label="Mở giỏ hàng"
                className="btn-dark-pill nav-cart-cta shrink-0 whitespace-nowrap !px-4 !py-2.5"
              >
                <ShoppingBag className="h-4 w-4" />
                <span className="hidden sm:inline">Giỏ hàng</span>
                <span className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#ffce2b] px-1.5 text-[11px] font-semibold text-[#14121a]">
                  {cartCount}
                </span>
              </button>
            )}
          </div>
        </div>

        {/* Mobile 3-Role Switcher */}
        <div className="flex justify-center md:hidden">
          <div
            className="nav-pill-bar w-full justify-center"
            role="tablist"
            aria-label="Phân hệ B2A2C Mobile"
          >
            <button
              type="button"
              onClick={() => onRoleChange('customer')}
              className={`nav-pill-btn flex-1 justify-center ${role === 'customer' ? 'active' : ''}`}
            >
              <Store className="h-3.5 w-3.5" />
              <span>Cửa hàng</span>
            </button>
            <button
              type="button"
              onClick={() => onRoleChange('ambassador')}
              className={`nav-pill-btn flex-1 justify-center ${role === 'ambassador' ? '!bg-[#ff6bab] !text-white font-medium shadow-sm' : ''}`}
            >
              <Award className="h-3.5 w-3.5" />
              <span>Đại sứ</span>
            </button>
            <button
              type="button"
              onClick={() => onRoleChange('admin')}
              className={`nav-pill-btn flex-1 justify-center ${role === 'admin' ? '!bg-[#0d0b14] !text-white font-medium shadow-sm' : ''}`}
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>Quản trị</span>
            </button>
          </div>
        </div>

        {/* Row 2 (Customer): Centered 7-Tab Navigation Pill Bar */}
        {role === 'customer' && (
          <div className="flex justify-center">
            <div className="nav-pill-bar max-w-full overflow-x-auto">
              {CUSTOMER_NAV_ITEMS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onCustomerTabChange(item.id)}
                  className={`nav-pill-btn shrink-0 whitespace-nowrap ${customerTab === item.id ? 'active' : ''}`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        )}
      </nav>
    </header>
  );
};
