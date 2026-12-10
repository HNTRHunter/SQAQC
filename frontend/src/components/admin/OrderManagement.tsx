import React, { useMemo, useState } from 'react';
import { CheckCircle2, PackageCheck, Truck, XCircle } from 'lucide-react';
import { api } from '../../api/client';
import { Order, OrderStatus } from '../../types';
import { formatDateTime, formatVND, ORDER_STATUS_META } from '../../utils/format';
import { ConfirmModal } from '../ConfirmModal';

interface OrderManagementProps {
  orders: Order[];
  loading: boolean;
  onChanged: () => Promise<void> | void;
  notify: (
    type: 'success' | 'error' | 'warning' | 'info',
    title: string,
    description?: string
  ) => void;
}

const FILTER_OPTIONS: { value: OrderStatus | 'ALL'; label: string }[] = [
  { value: 'ALL', label: 'Tất cả' },
  { value: 'PENDING', label: 'Chờ xác nhận' },
  { value: 'SHIPPING', label: 'Đang giao hàng' },
  { value: 'COMPLETED', label: 'Hoàn thành' },
  { value: 'CANCELLED', label: 'Đã hủy' },
];

export const OrderManagement: React.FC<OrderManagementProps> = ({
  orders,
  loading,
  onChanged,
  notify,
}) => {
  const [statusFilter, setStatusFilter] = useState<OrderStatus | 'ALL'>('ALL');
  const [updatingId, setUpdatingId] = useState<number | null>(null);
  const [cancelTarget, setCancelTarget] = useState<Order | null>(null);

  const filteredOrders = useMemo(() => {
    if (statusFilter === 'ALL') return orders;
    return orders.filter((o) => o.status === statusFilter);
  }, [orders, statusFilter]);

  const countsByStatus = useMemo(() => {
    const map: Record<string, number> = { ALL: orders.length };
    for (const o of orders) {
      map[o.status] = (map[o.status] ?? 0) + 1;
    }
    return map;
  }, [orders]);

  const handleTransition = async (order: Order, nextStatus: OrderStatus) => {
    setUpdatingId(order.id);
    try {
      const updated = await api.adminUpdateOrderStatus(order.id, nextStatus);
      await onChanged();
      notify(
        'success',
        `Cập nhật ${updated.orderCode} → ${updated.statusLabel}`,
        nextStatus === 'CANCELLED'
          ? 'Đã hủy đơn và hoàn lại số lượng tồn kho cho sản phẩm.'
          : undefined
      );
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Không thể cập nhật trạng thái';
      notify('error', 'Thao tác thất bại', msg);
    } finally {
      setUpdatingId(null);
      setCancelTarget(null);
    }
  };

  return (
    <div className="space-y-5">
      {/* Header & Status Filter */}
      <div className="rounded-[26px] bg-[#f7f7f9] p-5 sm:p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-display text-xl font-normal tracking-[-0.5px] text-[#14121a]">
              Quản lý Đơn hàng (Order Lifecycle)
            </h2>
            <p className="text-xs text-[#6f6d78]">
              Theo dõi và điều phối trạng thái đơn một chiều: Chờ xác nhận → Đang giao hàng → Hoàn thành
            </p>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {FILTER_OPTIONS.map((opt) => {
            const active = statusFilter === opt.value;
            const count = countsByStatus[opt.value] ?? 0;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => setStatusFilter(opt.value)}
                className={`inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-medium transition sm:text-[13px] ${
                  active
                    ? 'bg-[#0d0b14] text-white shadow-sm'
                    : 'border border-[#e2e1e8] bg-white text-[#14121a] hover:border-[#5e27f7] hover:text-[#5e27f7]'
                }`}
              >
                <span>{opt.label}</span>
                <span
                  className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                    active ? 'bg-[#ffce2b] text-[#14121a]' : 'bg-[#f5f5f7] text-[#6f6d78]'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Order Cards / List */}
      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-36 animate-pulse rounded-[24px] bg-[#f7f7f9] p-5" />
          ))}
        </div>
      ) : filteredOrders.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-[26px] border border-dashed border-[#d8d6e2] bg-[#f7f7f9] px-6 py-14 text-center">
          <PackageCheck className="h-10 w-10 text-[#9e9ca8]" />
          <h3 className="mt-3 text-base font-medium text-[#14121a]">Không có đơn hàng nào</h3>
          <p className="mt-1 text-sm text-[#6f6d78]">Chưa có đơn hàng ở trạng thái đang lọc.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredOrders.map((order) => {
            const meta = ORDER_STATUS_META[order.status];
            const isBusy = updatingId === order.id;

            return (
              <div
                key={order.id}
                className="overflow-hidden rounded-[24px] bg-white ring-1 ring-[#ecebf0] transition hover:ring-[#5e27f7]/40"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#ecebf0] bg-[#f7f7f9] px-5 py-3.5">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="font-mono text-sm font-semibold text-[#14121a]">
                      {order.orderCode}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${meta.badgeClass}`}
                    >
                      <span className={`h-1.5 w-1.5 rounded-full ${meta.dotClass}`} />
                      {meta.label}
                    </span>
                    <span className="text-xs text-[#6f6d78]">{formatDateTime(order.createdAt)}</span>
                    {order.ambassadorCode && (
                      <span className="rounded-full bg-[#ffeef5] px-2.5 py-0.5 text-[11px] font-medium text-[#c81e68]">
                        Đại sứ: {order.ambassadorCode} (HH: {formatVND(order.commissionAmount)})
                      </span>
                    )}
                  </div>

                  {/* Lifecycle Transition Actions */}
                  <div className="flex flex-wrap items-center gap-2">
                    {order.status === 'PENDING' && (
                      <>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => void handleTransition(order, 'SHIPPING')}
                          className="inline-flex items-center gap-1.5 rounded-[11px] bg-[#5e27f7] px-3.5 py-1.5 text-xs font-medium text-white shadow-sm transition hover:bg-[#4c1ae1] disabled:opacity-60"
                        >
                          <Truck className="h-3.5 w-3.5" />
                          <span>Giao hàng</span>
                        </button>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => setCancelTarget(order)}
                          className="inline-flex items-center gap-1.5 rounded-[11px] bg-[#ffeef5] px-3.5 py-1.5 text-xs font-medium text-[#c81e68] ring-1 ring-[#fbc7de] transition hover:bg-[#ff6bab] hover:text-white disabled:opacity-60"
                        >
                          <XCircle className="h-3.5 w-3.5" />
                          <span>Hủy đơn</span>
                        </button>
                      </>
                    )}

                    {order.status === 'SHIPPING' && (
                      <>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => void handleTransition(order, 'COMPLETED')}
                          className="inline-flex items-center gap-1.5 rounded-[11px] bg-[#0d7a4b] px-3.5 py-1.5 text-xs font-medium text-white shadow-sm transition hover:bg-[#0a633d] disabled:opacity-60"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          <span>Hoàn thành</span>
                        </button>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => setCancelTarget(order)}
                          className="inline-flex items-center gap-1.5 rounded-[11px] bg-[#ffeef5] px-3.5 py-1.5 text-xs font-medium text-[#c81e68] ring-1 ring-[#fbc7de] transition hover:bg-[#ff6bab] hover:text-white disabled:opacity-60"
                        >
                          <XCircle className="h-3.5 w-3.5" />
                          <span>Hủy đơn</span>
                        </button>
                      </>
                    )}
                  </div>
                </div>

                <div className="grid gap-4 p-5 lg:grid-cols-12">
                  {/* Customer Details */}
                  <div className="space-y-1 text-xs text-[#6f6d78] lg:col-span-4">
                    <p className="text-sm font-medium text-[#14121a]">{order.customerName}</p>
                    <p className="font-mono text-[#3a3745]">{order.customerPhone}</p>
                    <p className="leading-relaxed">{order.customerAddress}</p>
                  </div>

                  {/* Items Summary */}
                  <div className="space-y-1.5 lg:col-span-5">
                    {order.items.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center justify-between gap-2 text-xs text-[#3a3745]"
                      >
                        <span className="truncate">
                          <strong className="font-semibold text-[#14121a]">{item.quantity}×</strong>{' '}
                          {item.productName}
                        </span>
                        <span className="shrink-0 font-medium text-[#14121a]">
                          {formatVND(item.lineTotal)}
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Totals */}
                  <div className="flex flex-col justify-between rounded-[16px] bg-[#f7f7f9] p-3.5 text-xs lg:col-span-3">
                    <div className="space-y-1 text-[#6f6d78]">
                      <div className="flex justify-between">
                        <span>Tạm tính:</span>
                        <span className="font-medium text-[#14121a]">
                          {formatVND(order.subtotal)}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span>Giảm giá {order.voucherCode ? `(${order.voucherCode})` : ''}:</span>
                        <span className="font-medium text-[#5e27f7]">
                          -{formatVND(order.discountAmount)}
                        </span>
                      </div>
                    </div>
                    <div className="mt-2 flex justify-between border-t border-[#e2e1e8] pt-2 font-display text-sm font-semibold text-[#14121a]">
                      <span>Thành tiền:</span>
                      <span className="text-[#ff559d]">{formatVND(order.finalTotal)}</span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <ConfirmModal
        open={Boolean(cancelTarget)}
        title={`Admin hủy đơn ${cancelTarget?.orderCode ?? ''}?`}
        description="Hệ thống sẽ chuyển trạng thái đơn sang Đã hủy và tự động hoàn lại số lượng tồn kho cho các sản phẩm trong đơn."
        confirmText="Xác nhận hủy & hoàn kho"
        cancelText="Đóng"
        variant="danger"
        isLoading={updatingId !== null}
        onConfirm={() => {
          if (cancelTarget) {
            void handleTransition(cancelTarget, 'CANCELLED');
          }
        }}
        onCancel={() => setCancelTarget(null)}
      />
    </div>
  );
};
