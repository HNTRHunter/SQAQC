import React, { useState } from 'react';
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
import { LotusDribbbleLanding } from './LotusDribbbleLanding';
import { OrderLookup } from './OrderLookup';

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
  onOpenCart?: () => void;
  lookupInitialPhone?: string;
  currentUser?: AuthUser | null;
  onRequestLogin?: () => void;
  onOpenAmbassadorPortal: () => void;
  onOrderCancelled: () => Promise<void> | void;
  onGiftRequestCreated: () => Promise<void> | void;
  notify: (
    type: 'success' | 'error' | 'warning' | 'info',
    title: string,
    description?: string
  ) => void;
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

  return (
    <div className="space-y-8">
      {activeTab === 'store' && (
        <LotusDribbbleLanding
          products={products}
          vouchers={vouchers}
          ambassadors={ambassadors}
          selectedAmbassador={selectedAmbassador}
          onSelectAmbassador={onSelectAmbassador}
          loadingProducts={loadingProducts}
          search={search}
          onSearchChange={onSearchChange}
          category={category}
          onCategoryChange={onCategoryChange}
          sort={sort}
          onSortChange={onSortChange}
          cartItems={cartItems}
          onAddToCart={onAddToCart}
          onlyAmbassadorCurated={onlyAmbassadorCurated}
          onToggleAmbassadorCurated={setOnlyAmbassadorCurated}
          onNavigateTab={onTabChange}
          onOpenAmbassadorPortal={onOpenAmbassadorPortal}
        />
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
              onTabChange('products');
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
