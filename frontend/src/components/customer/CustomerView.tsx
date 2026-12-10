import React, { useState } from 'react';
import { Award, Flower2, Gift, Orbit, PackageSearch, ShoppingBag } from 'lucide-react';
import { EcosystemPage } from '../../pages/EcosystemPage';
import { ProductsPage } from '../../pages/ProductsPage';
import {
  Ambassador,
  AuthUser,
  CartItem,
  CustomerTab,
  Product,
  SortOption,
  Voucher,
} from '../../types';
import { AmbassadorShowcase } from './AmbassadorShowcase';
import { CustomGiftRequestView } from './CustomGiftRequestView';
import { HeroBanner } from './HeroBanner';
import { OrderLookup } from './OrderLookup';
import { ProductCatalog } from './ProductCatalog';

interface CustomerViewProps {
  activeTab: CustomerTab;
  onTabChange: (tab: CustomerTab) => void;
  products: Product[];
  vouchers: Voucher[];
  ambassadors: Ambassador[];
  selectedAmbassador: Ambassador | null;
  onSelectAmbassador: (amb: Ambassador | null) => void;
  loadingProducts: boolean;
  search: string;
  onSearchChange: (val: string) => void;
  category: string;
  onCategoryChange: (cat: string) => void;
  sort: SortOption;
  onSortChange: (sort: SortOption) => void;
  cartItems: CartItem[];
  onAddToCart: (product: Product, quantity?: number) => void;
  lookupInitialPhone?: string;
  currentUser?: AuthUser | null;
  onRequestLogin?: () => void;
  onOpenAmbassadorPortal: () => void;
  onOrderCancelled: () => Promise<void> | void;
  onGiftRequestCreated: () => Promise<void> | void;
  notify: (type: 'success' | 'error' | 'warning' | 'info', title: string, description?: string) => void;
}

export const CustomerView: React.FC<CustomerViewProps> = ({
  activeTab,
  onTabChange,
  products,
  vouchers,
  ambassadors,
  selectedAmbassador,
  onSelectAmbassador,
  loadingProducts,
  search,
  onSearchChange,
  category,
  onCategoryChange,
  sort,
  onSortChange,
  cartItems,
  onAddToCart,
  lookupInitialPhone,
  currentUser,
  onRequestLogin,
  onOpenAmbassadorPortal,
  onOrderCancelled,
  onGiftRequestCreated,
  notify,
}) => {
  const [onlyAmbassadorCurated, setOnlyAmbassadorCurated] = useState(false);

  const scrollToCatalog = () => {
    const el = document.getElementById('product-catalog');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="space-y-8">
      {/* Sub-navigation tabs */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-200 pb-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onTabChange('store')}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
              activeTab === 'store'
                ? 'bg-emerald-900 text-white shadow-sm'
                : 'bg-white text-slate-600 ring-1 ring-stone-200 hover:text-slate-900'
            }`}
          >
            <Flower2 className="h-4 w-4" />
            <span>Cửa hàng Sen</span>
          </button>

          <button
            type="button"
            onClick={() => onTabChange('products')}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
              activeTab === 'products'
                ? 'bg-emerald-900 text-white shadow-sm'
                : 'bg-white text-slate-600 ring-1 ring-stone-200 hover:text-slate-900'
            }`}
          >
            <ShoppingBag className="h-4 w-4" />
            <span>Sản phẩm</span>
          </button>

          <button
            type="button"
            onClick={() => onTabChange('ecosystem')}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
              activeTab === 'ecosystem'
                ? 'bg-emerald-900 text-white shadow-sm'
                : 'bg-white text-slate-600 ring-1 ring-stone-200 hover:text-slate-900'
            }`}
          >
            <Orbit className="h-4 w-4" />
            <span>Hệ sinh thái</span>
          </button>

          <button
            type="button"
            onClick={() => onTabChange('ambassadors')}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
              activeTab === 'ambassadors'
                ? 'bg-rose-600 text-white shadow-sm'
                : 'bg-white text-slate-600 ring-1 ring-stone-200 hover:text-slate-900'
            }`}
          >
            <Award className="h-4 w-4" />
            <span>Góc Đại sứ ({ambassadors.length})</span>
          </button>

          <button
            type="button"
            onClick={() => onTabChange('gift-service')}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
              activeTab === 'gift-service'
                ? 'bg-emerald-900 text-white shadow-sm'
                : 'bg-white text-slate-600 ring-1 ring-stone-200 hover:text-slate-900'
            }`}
          >
            <Gift className="h-4 w-4" />
            <span>Set Quà Thiết Kế Riêng</span>
          </button>

          <button
            type="button"
            onClick={() => onTabChange('lookup')}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
              activeTab === 'lookup'
                ? 'bg-emerald-900 text-white shadow-sm'
                : 'bg-white text-slate-600 ring-1 ring-stone-200 hover:text-slate-900'
            }`}
          >
            <PackageSearch className="h-4 w-4" />
            <span>Tra cứu đơn hàng</span>
          </button>
        </div>
      </div>

      {activeTab === 'store' && (
        <div className="space-y-10">
          <HeroBanner
            onExploreClick={scrollToCatalog}
            onGoToAmbassadors={() => onTabChange('ambassadors')}
            onGoToGiftService={() => onTabChange('gift-service')}
          />

          <ProductCatalog
            products={products}
            loading={loadingProducts}
            search={search}
            onSearchChange={onSearchChange}
            category={category}
            onCategoryChange={onCategoryChange}
            sort={sort}
            onSortChange={onSortChange}
            cartItems={cartItems}
            onAddToCart={onAddToCart}
            selectedAmbassador={selectedAmbassador}
            onlyAmbassadorCurated={onlyAmbassadorCurated}
            onToggleAmbassadorCurated={setOnlyAmbassadorCurated}
            onClearAmbassador={() => {
              onSelectAmbassador(null);
              setOnlyAmbassadorCurated(false);
            }}
          />
        </div>
      )}

      {activeTab === 'products' && (
        <ProductsPage
          products={products}
          vouchers={vouchers}
          loading={loadingProducts}
          search={search}
          onSearchChange={onSearchChange}
          category={category}
          onCategoryChange={onCategoryChange}
          sort={sort}
          onSortChange={onSortChange}
          cartItems={cartItems}
          onAddToCart={onAddToCart}
          selectedAmbassador={selectedAmbassador}
          onlyAmbassadorCurated={onlyAmbassadorCurated}
          onToggleAmbassadorCurated={setOnlyAmbassadorCurated}
          onClearAmbassador={() => {
            onSelectAmbassador(null);
            setOnlyAmbassadorCurated(false);
          }}
          onNavigateTab={onTabChange}
        />
      )}

      {activeTab === 'ecosystem' && (
        <EcosystemPage
          products={products}
          ambassadors={ambassadors}
          vouchers={vouchers}
          selectedAmbassador={selectedAmbassador}
          onSelectAmbassador={(amb, openProducts) => {
            onSelectAmbassador(amb);
            if (openProducts) {
              setOnlyAmbassadorCurated(true);
              onTabChange('products');
              notify(
                'info',
                `Đã kích hoạt Góc Đại sứ ${amb.code}`,
                `Giỏ hàng tự động áp dụng ưu đãi đối tác -${amb.partnerDiscountRate}% từ ${amb.name}.`
              );
            }
          }}
          onNavigateTab={onTabChange}
          onOpenAmbassadorPortal={onOpenAmbassadorPortal}
          notify={notify}
        />
      )}

      {activeTab === 'ambassadors' && (
        <AmbassadorShowcase
          ambassadors={ambassadors}
          products={products}
          selectedAmbassador={selectedAmbassador}
          onSelectAmbassador={(amb, openCurated) => {
            onSelectAmbassador(amb);
            if (openCurated) {
              setOnlyAmbassadorCurated(true);
              onTabChange('store');
              notify(
                'info',
                `Đã kích hoạt Góc Đại sứ ${amb.code}`,
                `Giỏ hàng tự động áp dụng ưu đãi đối tác -${amb.partnerDiscountRate}% từ ${amb.name}.`
              );
            }
          }}
          onGoToGiftServiceWithAmbassador={(amb) => {
            onSelectAmbassador(amb);
            onTabChange('gift-service');
          }}
        />
      )}

      {activeTab === 'gift-service' && (
        <CustomGiftRequestView
          ambassadors={ambassadors}
          selectedAmbassador={selectedAmbassador}
          onRequestCreated={onGiftRequestCreated}
          notify={notify}
        />
      )}

      {activeTab === 'lookup' && (
        <OrderLookup
          initialPhone={lookupInitialPhone}
          currentUser={currentUser}
          onRequestLogin={onRequestLogin}
          onOrderCancelled={onOrderCancelled}
          notify={notify}
        />
      )}
    </div>
  );
};
