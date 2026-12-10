import { useCallback, useEffect, useState } from 'react';
import { RefreshCw, ServerCrash } from 'lucide-react';
import { api, getStoredToken, setStoredToken } from './api/client';
import { ConfirmModal } from './components/ConfirmModal';
import { Navbar } from './components/Navbar';
import { ToastContainer } from './components/ToastContainer';
import { AdminView } from './components/admin/AdminView';
import { AmbassadorPortalView } from './components/ambassador/AmbassadorPortalView';
import { AuthModal } from './components/auth/AuthModal';
import { RoleGuard } from './components/auth/RoleGuard';
import { CartDrawer } from './components/customer/CartDrawer';
import { CustomerView } from './components/customer/CustomerView';
import { useCart } from './hooks/useCart';
import {
  AdminTab,
  Ambassador,
  AppRole,
  AuthTokenResponse,
  AuthUser,
  CustomerTab,
  DashboardSummary,
  GiftSetRequest,
  Order,
  Product,
  SortOption,
  ToastMessage,
  Voucher,
} from './types';

const VALID_CUSTOMER_TABS: CustomerTab[] = [
  'store',
  'products',
  'ecosystem',
  'b2a-impact',
  'ambassadors',
  'gift-service',
  'lookup',
  'profile',
];

function getInitialCustomerTab(): CustomerTab {
  if (typeof window === 'undefined') return 'store';
  const hash = window.location.hash.replace(/^#/, '') as CustomerTab;
  return VALID_CUSTOMER_TABS.includes(hash) ? hash : 'store';
}

export function App() {
  const [role, setRole] = useState<AppRole>('customer');
  const [customerTab, setCustomerTab] = useState<CustomerTab>(getInitialCustomerTab);
  const [adminTab, setAdminTab] = useState<AdminTab>('dashboard');

  const [currentUser, setCurrentUser] = useState<AuthUser | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);

  const [products, setProducts] = useState<Product[]>([]);
  const [vouchers, setVouchers] = useState<Voucher[]>([]);
  const [ambassadors, setAmbassadors] = useState<Ambassador[]>([]);
  const [selectedAmbassador, setSelectedAmbassador] = useState<Ambassador | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [giftRequests, setGiftRequests] = useState<GiftSetRequest[]>([]);
  const [summary, setSummary] = useState<DashboardSummary | null>(null);

  const [loading, setLoading] = useState<boolean>(true);
  const [backendError, setBackendError] = useState<string | null>(null);

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('Tất cả');
  const [sort, setSort] = useState<SortOption>('default');

  const [cartOpen, setCartOpen] = useState(false);
  const [lookupInitialPhone, setLookupInitialPhone] = useState<string | undefined>(undefined);

  const [resetModalOpen, setResetModalOpen] = useState(false);
  const [resetting, setResetting] = useState(false);

  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const notify = useCallback(
    (type: ToastMessage['type'], title: string, description?: string) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev, { id, type, title, description }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4500);
    },
    []
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Restore JWT session on mount if present
  useEffect(() => {
    if (!getStoredToken()) return;
    api
      .getMe()
      .then((user) => setCurrentUser(user))
      .catch(() => {
        setStoredToken(null);
        setCurrentUser(null);
      });
  }, []);

  const loadAllData = useCallback(
    async (userOverride?: AuthUser | null) => {
      const activeUser = userOverride !== undefined ? userOverride : currentUser;
      try {
        setBackendError(null);
        // [FIX AC-D02] Load public storefront catalog for everyone; load Admin operational data ONLY when signed in as ADMIN
        const [productsData, vouchersData, ambassadorsData] = await Promise.all([
          api.getProducts(),
          api.getVouchers(),
          api.getAmbassadors(),
        ]);
        setProducts(productsData);
        setVouchers(vouchersData);
        setAmbassadors(ambassadorsData);
        setSelectedAmbassador((prev) =>
          prev ? ambassadorsData.find((a) => a.code === prev.code) ?? null : null
        );

        if (activeUser?.role === 'ADMIN') {
          const [ordersData, giftData, summaryData] = await Promise.all([
            api.getOrders(),
            api.getGiftRequests(),
            api.getDashboardSummary(),
          ]);
          setOrders(ordersData);
          setGiftRequests(giftData);
          setSummary(summaryData);
        } else {
          setOrders([]);
          setGiftRequests([]);
          setSummary(null);
        }
      } catch (err) {
        const msg =
          err instanceof Error
            ? err.message
            : 'Không thể kết nối máy chủ Spring Boot (http://localhost:8080)';
        setBackendError(msg);
      } finally {
        setLoading(false);
      }
    },
    [currentUser]
  );

  useEffect(() => {
    void loadAllData();
  }, [loadAllData]);

  // Auto-reconnect smoothly once Spring Boot finishes starting on port 8080
  useEffect(() => {
    if (!backendError) return;
    const timer = window.setTimeout(() => {
      void loadAllData();
    }, 3000);
    return () => window.clearTimeout(timer);
  }, [backendError, loadAllData]);

  const handleAuthenticated = (auth: AuthTokenResponse) => {
    setStoredToken(auth.token);
    setCurrentUser(auth.user);
    if (auth.user.role === 'ADMIN') {
      setRole('admin');
    } else if (auth.user.role === 'AMBASSADOR') {
      setRole('ambassador');
    } else {
      setRole('customer');
    }
    void loadAllData(auth.user);
  };

  const handleLogout = () => {
    setStoredToken(null);
    setCurrentUser(null);
    setOrders([]);
    setGiftRequests([]);
    setSummary(null);
    setRole('customer');
    notify('info', 'Đã đăng xuất', 'Phiên làm việc JWT đã được xóa an toàn.');
  };

  // Sync URL hash for customer pages (#products, #ecosystem, etc.)
  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.replace(/^#/, '') as CustomerTab;
      if (VALID_CUSTOMER_TABS.includes(hash)) {
        setRole('customer');
        setCustomerTab(hash);
      }
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const handleCustomerTabChange = useCallback((nextTab: CustomerTab) => {
    setRole('customer');
    setCustomerTab(nextTab);
    if (typeof window !== 'undefined' && window.location.hash !== `#${nextTab}`) {
      window.history.replaceState(null, '', `#${nextTab}`);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const cart = useCart(products);

  const handleAddToCart = (product: Product, quantity = 1) => {
    const result = cart.addItem(product, quantity);
    if (result.ok) {
      const desc = quantity > 1 ? `${product.name} (×${quantity})` : product.name;
      notify('success', 'Đã thêm vào giỏ hàng Sen', desc);
    } else if (result.reason) {
      notify('warning', 'Không thể thêm sản phẩm', result.reason);
    }
  };

  const handleConfirmResetSeed = async () => {
    setResetting(true);
    try {
      const res = await api.resetSeedData();
      cart.clearCart();
      setSearch('');
      setCategory('Tất cả');
      setSort('default');
      setSelectedAmbassador(null);
      setLookupInitialPhone(undefined);
      await loadAllData();
      setResetModalOpen(false);
      notify('success', 'Reset dữ liệu mẫu thành công', res.message);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Không thể khôi phục dữ liệu mẫu';
      notify('error', 'Reset thất bại', msg);
    } finally {
      setResetting(false);
    }
  };

  const handleGoToLookupWithPhone = (phone: string) => {
    setRole('customer');
    setCustomerTab('lookup');
    setLookupInitialPhone(phone);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="lotus-outer-shell">
      <div className="stage-card" id="top">
        <Navbar
          role={role}
          onRoleChange={(nextRole) => {
            setRole(nextRole);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          customerTab={customerTab}
          onCustomerTabChange={handleCustomerTabChange}
          currentUser={currentUser}
          onOpenAuth={() => setAuthModalOpen(true)}
          onLogout={handleLogout}
          cartCount={cart.totalQuantity}
          onOpenCart={() => setCartOpen(true)}
          onRequestReset={() => setResetModalOpen(true)}
          isResetting={resetting}
          selectedAmbassador={selectedAmbassador}
        />

        <main className="px-[clamp(18px,4vw,52px)] pt-2">
          {backendError && (
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-[22px] border border-[#fbc7de] bg-[#ffeef5] p-4 text-[#14121a]">
              <div className="flex items-start gap-3">
                <ServerCrash className="mt-0.5 h-5 w-5 shrink-0 text-[#ff559d]" />
                <div className="text-sm">
                  <p className="font-semibold text-[#14121a]">
                    Chưa kết nối được với API Backend &amp; Cơ sở dữ liệu Lotus Shop
                  </p>
                  <p className="mt-0.5 text-xs text-[#6f6d78]">
                    {backendError}. Hãy đảm bảo Spring Boot đang chạy tại cổng 8080 (MariaDB hoặc H2).
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setLoading(true);
                  void loadAllData();
                }}
                className="btn-dark-pill !py-2 !px-4 !text-xs"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                <span>Thử kết nối lại</span>
              </button>
            </div>
          )}

          {role === 'customer' && (
            <CustomerView
              activeTab={customerTab}
              onTabChange={handleCustomerTabChange}
              products={products}
              vouchers={vouchers}
              ambassadors={ambassadors}
              selectedAmbassador={selectedAmbassador}
              onSelectAmbassador={setSelectedAmbassador}
              loadingProducts={loading}
              search={search}
              onSearchChange={setSearch}
              category={category}
              onCategoryChange={setCategory}
              sort={sort}
              onSortChange={setSort}
              cartItems={cart.items}
              onAddToCart={handleAddToCart}
              onOpenCart={() => setCartOpen(true)}
              lookupInitialPhone={lookupInitialPhone}
              currentUser={currentUser}
              onRequestLogin={() => setAuthModalOpen(true)}
              onOpenAmbassadorPortal={() => setRole('ambassador')}
              onOrderCancelled={() => loadAllData()}
              onGiftRequestCreated={() => loadAllData()}
              notify={notify}
            />
          )}

          {role === 'ambassador' && (
            <div className="py-6">
              <RoleGuard
                allowedRoles={['AMBASSADOR', 'ADMIN']}
                currentUser={currentUser}
                title="Portal Đại sứ Thương hiệu B2A2C"
                description="Vui lòng đăng nhập bằng tài khoản Đại sứ (VD: uehgreen, thaolien, minhkhoa) để theo dõi doanh số, đơn hàng giới thiệu và đối soát quỹ hoa hồng thời gian thực."
                onRequestLogin={() => setAuthModalOpen(true)}
              >
                {currentUser && (
                  <AmbassadorPortalView
                    ambassadors={ambassadors}
                    currentUser={currentUser}
                    onOpenStorefrontAsCustomer={(amb) => {
                      setSelectedAmbassador(amb);
                      setRole('customer');
                      setCustomerTab('products');
                    }}
                    notify={notify}
                  />
                )}
              </RoleGuard>
            </div>
          )}

          {role === 'admin' && (
            <div className="py-6">
              <RoleGuard
                allowedRoles={['ADMIN']}
                currentUser={currentUser}
                title="Khu vực Quản trị Vận hành Lotus Shop (Business Core)"
                description="Chức năng phân tích doanh thu nâng cao, kho sản phẩm Sen, điều phối đơn hàng và duyệt dự án Set Quà yêu cầu quyền Quản trị viên (ADMIN)."
                onRequestLogin={() => setAuthModalOpen(true)}
              >
                <AdminView
                  activeTab={adminTab}
                  onTabChange={setAdminTab}
                  summary={summary}
                  products={products}
                  orders={orders}
                  giftRequests={giftRequests}
                  loading={loading}
                  onDataChanged={() => loadAllData()}
                  notify={notify}
                />
              </RoleGuard>
            </div>
          )}
        </main>

        {/* Minimal Footer matching Sample Dribbble UI */}
        <footer className="mt-16 border-t border-[#ecebf0] px-[clamp(18px,4vw,52px)] pt-8">
          <div className="flex flex-wrap items-center justify-between gap-6">
            <div className="flex flex-wrap items-center gap-x-7 gap-y-2 text-[13.5px] text-[#14121a]">
              <button
                type="button"
                onClick={() => handleCustomerTabChange('store')}
                className="transition hover:text-[#5e27f7]"
              >
                Khám phá &amp; Phân tích
              </button>
              <button
                type="button"
                onClick={() => handleCustomerTabChange('products')}
                className="transition hover:text-[#5e27f7]"
              >
                Cửa hàng Sen
              </button>
              <button
                type="button"
                onClick={() => handleCustomerTabChange('ecosystem')}
                className="transition hover:text-[#5e27f7]"
              >
                Hệ sinh thái B2A2C
              </button>
              <button
                type="button"
                onClick={() => handleCustomerTabChange('ambassadors')}
                className="transition hover:text-[#5e27f7]"
              >
                Đại sứ &amp; KH
              </button>
              <button
                type="button"
                onClick={() => handleCustomerTabChange('gift-service')}
                className="transition hover:text-[#5e27f7]"
              >
                Set Quà Thiết Kế
              </button>
              <button
                type="button"
                onClick={() => handleCustomerTabChange('lookup')}
                className="transition hover:text-[#5e27f7]"
              >
                Tra cứu đơn
              </button>
              <button
                type="button"
                onClick={() => handleCustomerTabChange('profile')}
                className="transition hover:text-[#5e27f7]"
              >
                Hồ sơ khách hàng
              </button>
            </div>

            <div className="flex items-center gap-4 text-[#14121a]" aria-label="Mạng xã hội Lotus Shop">
              <a
                href="#top"
                aria-label="Facebook"
                className="inline-flex h-7 w-7 items-center justify-center rounded-full transition hover:-translate-y-0.5 hover:text-[#5e27f7]"
              >
                <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M22 12a10 10 0 1 0-11.56 9.88v-6.99H7.9V12h2.54V9.8c0-2.5 1.49-3.89 3.78-3.89 1.09 0 2.24.2 2.24.2v2.46h-1.26c-1.24 0-1.63.77-1.63 1.56V12h2.77l-.44 2.89h-2.33v6.99A10 10 0 0 0 22 12z" />
                </svg>
              </a>
              <a
                href="#top"
                aria-label="X"
                className="inline-flex h-7 w-7 items-center justify-center rounded-full transition hover:-translate-y-0.5 hover:text-[#5e27f7]"
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
              </a>
              <a
                href="#top"
                aria-label="Instagram"
                className="inline-flex h-7 w-7 items-center justify-center rounded-full transition hover:-translate-y-0.5 hover:text-[#5e27f7]"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="2.5" y="2.5" width="19" height="19" rx="5" />
                  <circle cx="12" cy="12" r="4.2" />
                  <circle cx="17.5" cy="6.5" r="1.1" fill="currentColor" stroke="none" />
                </svg>
              </a>
              <a
                href="#top"
                aria-label="LinkedIn"
                className="inline-flex h-7 w-7 items-center justify-center rounded-full transition hover:-translate-y-0.5 hover:text-[#5e27f7]"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M19 3A2 2 0 0 1 21 5v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
                </svg>
              </a>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-[11.5px] text-[#6f6d78]">
            <span>
              <strong className="font-medium text-[#14121a]">lotus shop</strong> — Hệ sinh thái Thương mại Sen &amp; Đại sứ B2A2C (Release v2.0 Production)
            </span>
            <span>Tinh hoa Sen Việt • Sản phẩm thuần thiên nhiên &amp; Quà tặng thiết kế riêng</span>
          </div>
        </footer>
      </div>

      <CartDrawer
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        items={cart.items}
        products={products}
        vouchers={vouchers}
        ambassadors={ambassadors}
        selectedAmbassador={selectedAmbassador}
        onSelectAmbassador={setSelectedAmbassador}
        subtotal={cart.subtotal}
        onUpdateQty={cart.updateQuantity}
        onRemoveItem={cart.removeItem}
        onClearCart={cart.clearCart}
        onOrderCreated={() => loadAllData()}
        onGoToLookupWithPhone={handleGoToLookupWithPhone}
        notify={notify}
      />

      <AuthModal
        open={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        onAuthenticated={handleAuthenticated}
        notify={notify}
      />

      <ConfirmModal
        open={resetModalOpen}
        title="Khôi phục Dữ liệu Mẫu Lotus Shop v2.0?"
        description="Thao tác dành riêng cho Admin: khôi phục 8 sản phẩm Sen, 2 voucher, 3 Đại sứ, 4 đơn hàng, 2 dự án Set Quà và 6 tài khoản mẫu ban đầu."
        confirmText="Reset Dữ liệu Mẫu"
        cancelText="Hủy bỏ"
        variant="primary"
        isLoading={resetting}
        onConfirm={handleConfirmResetSeed}
        onCancel={() => setResetModalOpen(false)}
      />

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}

export default App;
