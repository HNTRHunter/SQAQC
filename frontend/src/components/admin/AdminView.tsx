import React from 'react';
import { ClipboardList, Gift, LayoutDashboard, Package } from 'lucide-react';
import { AdminTab, DashboardSummary, GiftSetRequest, Order, Product } from '../../types';
import { DashboardOverview } from './DashboardOverview';
import { GiftRequestManagement } from './GiftRequestManagement';
import { OrderManagement } from './OrderManagement';
import { ProductManagement } from './ProductManagement';

interface AdminViewProps {
  activeTab: AdminTab;
  onTabChange: (tab: AdminTab) => void;
  summary: DashboardSummary | null;
  products: Product[];
  orders: Order[];
  giftRequests: GiftSetRequest[];
  loading: boolean;
  onDataChanged: () => Promise<void> | void;
  notify: (
    type: 'success' | 'error' | 'warning' | 'info',
    title: string,
    description?: string
  ) => void;
}

export const AdminView: React.FC<AdminViewProps> = ({
  activeTab,
  onTabChange,
  summary,
  products,
  orders,
  giftRequests,
  loading,
  onDataChanged,
  notify,
}) => {
  const tabs: { id: AdminTab; label: string; icon: React.FC<{ className?: string }> }[] = [
    { id: 'dashboard', label: 'Phân tích & Doanh thu', icon: LayoutDashboard },
    { id: 'products', label: `Sản phẩm Sen & Kho (${products.length})`, icon: Package },
    { id: 'orders', label: `Đơn hàng (${orders.length})`, icon: ClipboardList },
    { id: 'gift-requests', label: `Dự án Set Quà (${giftRequests.length})`, icon: Gift },
  ];

  return (
    <div className="space-y-8">
      {/* Wollo Style Admin Header & Pill Sub-nav */}
      <div className="flex flex-col justify-between gap-4 border-b border-[#ecebf0] pb-5 lg:flex-row lg:items-end">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#f5f5f7] px-3 py-1 text-xs font-medium text-[#5e27f7]">
            Business Core • JWT ADMIN RBAC
          </span>
          <h1 className="mt-2 font-display text-[clamp(26px,3.5vw,42px)] font-light tracking-[-1.4px] text-[#14121a]">
            Quản Trị &amp; Báo Cáo Vận Hành Lotus
          </h1>
        </div>

        <div className="nav-pill-bar overflow-x-auto max-w-full">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onTabChange(tab.id)}
                className={`nav-pill-btn ${
                  active ? '!bg-[#0d0b14] !text-white font-medium' : ''
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {activeTab === 'dashboard' && (
        <DashboardOverview
          summary={summary}
          loading={loading}
          onJumpToProducts={() => onTabChange('products')}
          onJumpToOrders={() => onTabChange('orders')}
        />
      )}

      {activeTab === 'products' && (
        <ProductManagement
          products={products}
          loading={loading}
          onChanged={onDataChanged}
          notify={notify}
        />
      )}

      {activeTab === 'orders' && (
        <OrderManagement
          orders={orders}
          loading={loading}
          onChanged={onDataChanged}
          notify={notify}
        />
      )}

      {activeTab === 'gift-requests' && (
        <GiftRequestManagement
          giftRequests={giftRequests}
          loading={loading}
          onChanged={onDataChanged}
          notify={notify}
        />
      )}
    </div>
  );
};
