import React, { useState } from 'react';
import {
  AlertTriangle,
  BarChart3,
  DollarSign,
  Package,
  ShoppingCart,
  TrendingUp,
} from 'lucide-react';
import { DashboardSummary, OrderStatus } from '../../types';
import { formatVND, ORDER_STATUS_META } from '../../utils/format';

interface DashboardOverviewProps {
  summary: DashboardSummary | null;
  loading: boolean;
  onJumpToProducts: () => void;
  onJumpToOrders: () => void;
}

type ChartMode = 'daily' | 'category';

export const DashboardOverview: React.FC<DashboardOverviewProps> = ({
  summary,
  loading,
  onJumpToProducts,
  onJumpToOrders,
}) => {
  const [chartMode, setChartMode] = useState<ChartMode>('daily');

  if (loading || !summary) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-32 animate-pulse rounded-[24px] bg-[#f7f7f9] p-5" />
          ))}
        </div>
        <div className="h-80 animate-pulse rounded-[28px] bg-[#f7f7f9] p-6" />
      </div>
    );
  }

  const maxDailyValue = Math.max(
    1,
    ...summary.dailyRevenue.map((d) => Math.max(d.completedRevenue, d.totalOrderValue))
  );
  const maxCategoryValue = Math.max(1, ...summary.categoryRevenue.map((c) => c.revenue));

  const statusOrder: OrderStatus[] = ['PENDING', 'SHIPPING', 'COMPLETED', 'CANCELLED'];

  return (
    <div className="space-y-6">
      {/* 4 Wollo Signature KPI Cards (Yellow, Pink, Violet, Light Panel) */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="flex flex-col justify-between rounded-[24px] bg-[#ffce2b] p-5 text-[#14121a]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium">Tổng Doanh Thu (Hoàn thành)</span>
            <DollarSign className="h-4 w-4" />
          </div>
          <p className="mt-3 font-display text-2xl font-light tracking-[-1px] sm:text-3xl">
            {formatVND(summary.totalCompletedRevenue)}
          </p>
          <p className="mt-2 text-xs opacity-80">
            {summary.statusCounts.COMPLETED ?? 0} đơn đã hoàn thành
          </p>
        </div>

        <div className="flex flex-col justify-between rounded-[24px] bg-[#ff6bab] p-5 text-white">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium">Giá Trị Trung Bình Đơn (AOV)</span>
            <TrendingUp className="h-4 w-4" />
          </div>
          <p className="mt-3 font-display text-2xl font-light tracking-[-1px] sm:text-3xl">
            {formatVND(summary.averageOrderValue)}
          </p>
          <p className="mt-2 text-xs text-white/90">Tính trên các đơn Hoàn thành</p>
        </div>

        <div className="flex flex-col justify-between rounded-[24px] bg-[#5e27f7] p-5 text-white">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium">Tổng Số Đơn Hàng DB</span>
            <ShoppingCart className="h-4 w-4 text-[#ffce2b]" />
          </div>
          <p className="mt-3 font-display text-3xl font-light tracking-[-1px]">
            {summary.totalOrders}
          </p>
          <p className="mt-2 text-xs text-white/85">
            {summary.statusCounts.PENDING ?? 0} chờ xác nhận •{' '}
            {summary.statusCounts.SHIPPING ?? 0} đang giao
          </p>
        </div>

        <div className="flex flex-col justify-between rounded-[24px] bg-[#f7f7f9] p-5 text-[#14121a]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#6f6d78]">Cảnh Báo Tồn Kho (&lt; 5)</span>
            <AlertTriangle
              className={`h-4 w-4 ${
                summary.lowStockCount > 0 ? 'text-[#fa7921]' : 'text-[#0d7a4b]'
              }`}
            />
          </div>
          <p className="mt-3 font-display text-3xl font-light tracking-[-1px]">
            {summary.lowStockCount}
          </p>
          <p className="mt-2 text-xs text-[#6f6d78]">
            {summary.lowStockCount > 0
              ? 'Cần bổ sung tồn kho sản phẩm Sen'
              : 'Tất cả sản phẩm đều đủ hàng'}
          </p>
        </div>
      </div>

      {/* Main Wollo Analytics Grid */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left 8-col Chart Panel */}
        <div className="rounded-[28px] bg-[#f7f7f9] p-6 lg:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white text-[#5e27f7] shadow-sm">
                <BarChart3 className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-display text-xl font-normal tracking-[-0.5px] text-[#14121a]">
                  Phân Tích Doanh Thu Thời Gian Thực
                </h3>
                <p className="text-xs text-[#6f6d78]">
                  {chartMode === 'daily'
                    ? 'Doanh thu hoàn thành & tổng giá trị đặt hàng 7 ngày qua'
                    : 'Doanh thu đơn Hoàn thành phân bổ theo danh mục Sen'}
                </p>
              </div>
            </div>

            {/* Wollo Outline Pill Tabs */}
            <div className="inline-flex rounded-full border-[1.4px] border-[#14121a] p-1">
              <button
                type="button"
                onClick={() => setChartMode('daily')}
                className={`rounded-full px-3.5 py-1.5 text-xs transition ${
                  chartMode === 'daily'
                    ? 'bg-[#0d0b14] font-medium text-white'
                    : 'text-[#14121a] hover:bg-black/5'
                }`}
              >
                7 ngày gần nhất
              </button>
              <button
                type="button"
                onClick={() => setChartMode('category')}
                className={`rounded-full px-3.5 py-1.5 text-xs transition ${
                  chartMode === 'category'
                    ? 'bg-[#0d0b14] font-medium text-white'
                    : 'text-[#14121a] hover:bg-black/5'
                }`}
              >
                Theo danh mục
              </button>
            </div>
          </div>

          {chartMode === 'daily' ? (
            <div className="mt-6 rounded-[22px] bg-white p-5 shadow-[0_4px_20px_rgba(20,18,26,0.025)]">
              <div className="mb-4 flex flex-wrap items-center gap-5 text-xs text-[#6f6d78]">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#5e27f7]" />
                  Doanh thu Hoàn thành
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#fcd5e6]" />
                  Tổng đơn hợp lệ (gồm Chờ / Đang giao)
                </span>
              </div>

              <div className="grid h-60 grid-cols-7 items-end gap-3 pt-6">
                {summary.dailyRevenue.map((point) => {
                  const completedPct = Math.round((point.completedRevenue / maxDailyValue) * 100);
                  const totalPct = Math.round((point.totalOrderValue / maxDailyValue) * 100);

                  return (
                    <div
                      key={point.date}
                      className="group relative flex h-full flex-col items-center justify-end"
                    >
                      {/* Dark Pill Tooltip */}
                      <div className="pointer-events-none absolute -top-4 left-1/2 z-20 hidden w-max -translate-x-1/2 rounded-2xl bg-[#0d0b14] px-3 py-2 text-[11px] text-white shadow-lg group-hover:block">
                        <p className="font-medium">
                          {point.label} ({point.orderCount} đơn)
                        </p>
                        <p className="text-[#ffce2b]">
                          Hoàn thành: {formatVND(point.completedRevenue)}
                        </p>
                        <p className="text-[#fcd5e6]">
                          Tổng đặt: {formatVND(point.totalOrderValue)}
                        </p>
                      </div>

                      <div className="flex h-44 w-full items-end justify-center gap-1.5">
                        <div
                          className="w-4 rounded-t-xl bg-[#5e27f7] transition-all duration-300 group-hover:bg-[#4c1ae1] sm:w-5"
                          style={{
                            height: `${
                              point.completedRevenue > 0 ? Math.max(completedPct, 8) : 3
                            }%`,
                            opacity: point.completedRevenue > 0 ? 1 : 0.2,
                          }}
                        />
                        <div
                          className="w-4 rounded-t-xl bg-[#f8a7cb] transition-all duration-300 group-hover:bg-[#ff6bab] sm:w-5"
                          style={{
                            height: `${point.totalOrderValue > 0 ? Math.max(totalPct, 8) : 3}%`,
                            opacity: point.totalOrderValue > 0 ? 1 : 0.3,
                          }}
                        />
                      </div>

                      <span className="mt-2.5 text-xs text-[#6f6d78]">{point.label}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            /* Wollo Signature Pink Horizontal Bars for Category Revenue */
            <div className="mt-6 space-y-3.5 rounded-[22px] bg-white p-5 shadow-[0_4px_20px_rgba(20,18,26,0.025)]">
              {summary.categoryRevenue.map((cat, idx) => {
                const pct = Math.round((cat.revenue / maxCategoryValue) * 100);
                return (
                  <div key={cat.category} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs sm:text-sm">
                      <span className="font-medium text-[#14121a]">{cat.category}</span>
                      <div>
                        <span className="font-display font-semibold text-[#ff559d]">
                          {formatVND(cat.revenue)}
                        </span>
                        <span className="ml-2 text-xs text-[#6f6d78]">
                          ({cat.unitsSold} sản phẩm)
                        </span>
                      </div>
                    </div>
                    <div className="h-8 w-full overflow-hidden rounded-[10px] bg-[#f7f7f9]">
                      <div
                        className="wollo-bar-animate flex h-full items-center justify-end rounded-[10px] pr-3 text-xs font-medium text-white"
                        style={{
                          width: `${cat.revenue > 0 ? Math.max(pct, 14) : 0}%`,
                          background: 'linear-gradient(90deg, #fcd5e6 48%, #ff6bab 100%)',
                          animationDelay: `${idx * 80}ms`,
                        }}
                      >
                        {cat.revenue > 0 ? `${pct}%` : ''}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Right Side Alerts & Status Breakdown */}
        <div className="space-y-6 lg:col-span-4">
          {/* Status Breakdown */}
          <div className="rounded-[28px] bg-[#f7f7f9] p-6">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-normal text-[#14121a]">
                Trạng thái đơn hàng
              </h3>
              <button
                type="button"
                onClick={onJumpToOrders}
                className="text-xs font-medium text-[#5e27f7] hover:underline"
              >
                Quản lý đơn →
              </button>
            </div>
            <div className="mt-4 space-y-2.5">
              {statusOrder.map((st) => {
                const meta = ORDER_STATUS_META[st];
                const count = summary.statusCounts[st] ?? 0;
                return (
                  <div
                    key={st}
                    className="flex items-center justify-between rounded-[16px] bg-white px-4 py-3 ring-1 ring-[#ecebf0]"
                  >
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${meta.badgeClass}`}
                    >
                      <span className={`h-1.5 w-1.5 rounded-full ${meta.dotClass}`} />
                      {meta.label}
                    </span>
                    <span className="font-display text-base font-semibold text-[#14121a]">
                      {count}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Low Stock Products */}
          <div className="rounded-[28px] bg-[#f7f7f9] p-6">
            <div className="flex items-center justify-between">
              <h3 className="flex items-center gap-1.5 font-display text-lg font-normal text-[#14121a]">
                <Package className="h-4 w-4 text-[#fa7921]" />
                Cảnh báo tồn kho (&lt; 5)
              </h3>
              <button
                type="button"
                onClick={onJumpToProducts}
                className="text-xs font-medium text-[#5e27f7] hover:underline"
              >
                Xem kho →
              </button>
            </div>

            {summary.lowStockProducts.length === 0 ? (
              <p className="mt-4 text-xs text-[#6f6d78]">
                Không có sản phẩm nào dưới mức tồn kho an toàn.
              </p>
            ) : (
              <div className="mt-3.5 space-y-2.5">
                {summary.lowStockProducts.map((p) => (
                  <div
                    key={p.id}
                    className="flex items-center justify-between gap-2 rounded-[16px] bg-white px-3.5 py-2.5 ring-1 ring-[#ecebf0]"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-xs font-medium text-[#14121a]">{p.name}</p>
                      <p className="text-[11px] text-[#6f6d78]">{p.category}</p>
                    </div>
                    <span
                      className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        p.stock === 0
                          ? 'bg-[#ffeef5] text-[#c81e68]'
                          : 'bg-[#fff8db] text-[#8a6100]'
                      }`}
                    >
                      {p.stock === 0 ? 'Hết hàng (0)' : `Còn ${p.stock}`}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
