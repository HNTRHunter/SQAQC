import React, { useCallback, useEffect, useState } from 'react';
import {
  Award,
  Coins,
  Copy,
  ExternalLink,
  Gift,
  ShoppingBag,
  TrendingUp,
} from 'lucide-react';
import { api } from '../../api/client';
import { Ambassador, AmbassadorDashboard, AuthUser } from '../../types';
import {
  formatDateTime,
  formatVND,
  GIFT_STATUS_META,
  ORDER_STATUS_META,
} from '../../utils/format';

interface AmbassadorPortalViewProps {
  ambassadors: Ambassador[];
  currentUser: AuthUser;
  onOpenStorefrontAsCustomer: (amb: Ambassador) => void;
  notify: (
    type: 'success' | 'error' | 'warning' | 'info',
    title: string,
    description?: string
  ) => void;
}

export const AmbassadorPortalView: React.FC<AmbassadorPortalViewProps> = ({
  ambassadors,
  currentUser,
  onOpenStorefrontAsCustomer,
  notify,
}) => {
  const isAdmin = currentUser.role === 'ADMIN';
  const [selectedCode, setSelectedCode] = useState<string>(
    currentUser.ambassadorCode ?? 'AMB-UEHGREEN'
  );
  const [dashboard, setDashboard] = useState<AmbassadorDashboard | null>(null);
  const [loading, setLoading] = useState<boolean>(false);

  const loadDashboard = useCallback(
    async (code: string) => {
      if (!code) return;
      setLoading(true);
      try {
        const res = await api.getAmbassadorDashboard(code);
        setDashboard(res);
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Không thể tải Dashboard Đại sứ';
        notify('error', 'Lỗi tải dữ liệu Đại sứ', msg);
      } finally {
        setLoading(false);
      }
    },
    [notify]
  );

  useEffect(() => {
    if (!isAdmin && currentUser.ambassadorCode) {
      setSelectedCode(currentUser.ambassadorCode);
    } else if (ambassadors.length > 0 && !ambassadors.some((a) => a.code === selectedCode)) {
      setSelectedCode(ambassadors[0].code);
    }
  }, [ambassadors, selectedCode, isAdmin, currentUser.ambassadorCode]);

  useEffect(() => {
    void loadDashboard(selectedCode);
  }, [selectedCode, loadDashboard]);

  const handleCopyCode = () => {
    if (!dashboard) return;
    void navigator.clipboard?.writeText(dashboard.ambassador.code);
    notify(
      'success',
      `Đã sao chép mã ${dashboard.ambassador.code}`,
      'Gửi mã này cho khách hàng hoặc CLB để nhận ưu đãi 5% và ghi nhận hoa hồng.'
    );
  };

  return (
    <div className="space-y-7">
      {/* Top Ambassador Switcher & Profile Header */}
      <div
        className="rounded-[30px] p-6 text-white shadow-[0_24px_60px_rgba(45,12,152,0.2)] sm:p-8"
        style={{
          background: 'radial-gradient(circle at 20% 20%, #5e27f7 0%, #4315cc 55%, #2b0b96 100%)',
        }}
      >
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="flex items-start gap-4">
            {dashboard && (
              <img
                src={dashboard.ambassador.avatarUrl}
                alt={dashboard.ambassador.name}
                className="h-16 w-16 shrink-0 rounded-2xl object-cover ring-2 ring-[#ffce2b]"
              />
            )}
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-3 py-0.5 text-xs font-medium text-white backdrop-blur-sm">
                  <Award className="h-3.5 w-3.5 text-[#ffce2b]" />
                  Portal Đại sứ Thương hiệu B2A2C
                </span>
                {dashboard && (
                  <span className="rounded-full bg-[#ffce2b] px-2.5 py-0.5 text-xs font-semibold text-[#14121a]">
                    {dashboard.tier} • Hoa hồng {dashboard.ambassador.commissionRate}%
                  </span>
                )}
              </div>
              <h1 className="mt-2 font-display text-2xl font-light tracking-[-0.9px] sm:text-3xl">
                {dashboard ? dashboard.ambassador.name : 'Đang tải hồ sơ Đại sứ...'}
              </h1>
              {dashboard && (
                <p className="mt-1 text-xs text-white/80">
                  Mã định danh: <strong className="font-mono text-[#ffce2b]">{dashboard.ambassador.code}</strong>{' '}
                  • SĐT đăng ký: <strong className="font-mono">{dashboard.ambassador.phone}</strong> •{' '}
                  {dashboard.ambassador.email}
                </p>
              )}
            </div>
          </div>

          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
            {isAdmin && (
              <select
                value={selectedCode}
                onChange={(e) => setSelectedCode(e.target.value)}
                aria-label="Chọn tài khoản Đại sứ"
                className="rounded-[13px] border border-white/25 bg-white/15 px-3.5 py-2.5 text-xs font-medium text-white backdrop-blur-sm outline-none focus:border-[#ffce2b] sm:text-sm"
              >
                {ambassadors.map((amb) => (
                  <option key={amb.code} value={amb.code} className="text-[#14121a]">
                    {amb.code} – {amb.name}
                  </option>
                ))}
              </select>
            )}

            {dashboard && (
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={handleCopyCode}
                  className="inline-flex items-center gap-1.5 rounded-[13px] bg-white/15 px-3.5 py-2.5 text-xs font-medium text-white transition hover:bg-white/25"
                >
                  <Copy className="h-3.5 w-3.5" />
                  <span>Copy Mã</span>
                </button>
                <button
                  type="button"
                  onClick={() => onOpenStorefrontAsCustomer(dashboard.ambassador)}
                  className="inline-flex items-center gap-1.5 rounded-[13px] bg-[#ff6bab] px-4 py-2.5 text-xs font-medium text-white shadow-sm transition hover:bg-[#ff559d]"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  <span>Xem Góc Tuyển Chọn</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {loading || !dashboard ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-32 animate-pulse rounded-[24px] bg-[#f7f7f9]" />
          ))}
        </div>
      ) : (
        <>
          {/* Wollo Signature Colored KPI Stat Cards */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="flex flex-col justify-between rounded-[24px] bg-[#ffce2b] p-5 text-[#14121a]">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium">Doanh thu Đơn Hoàn Thành</span>
                <TrendingUp className="h-4 w-4" />
              </div>
              <p className="mt-3 font-display text-2xl font-light tracking-[-1px] sm:text-3xl">
                {formatVND(dashboard.completedNetRevenue)}
              </p>
              <p className="mt-2 text-xs opacity-80">
                Tổng gộp giới thiệu: {formatVND(dashboard.referredGrossSubtotal)}
              </p>
            </div>

            <div className="flex flex-col justify-between rounded-[24px] bg-[#ff6bab] p-5 text-white">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium">
                  Hoa hồng Bán lẻ ({dashboard.ambassador.commissionRate}%)
                </span>
                <Coins className="h-4 w-4" />
              </div>
              <p className="mt-3 font-display text-2xl font-light tracking-[-1px] sm:text-3xl">
                {formatVND(dashboard.earnedCommission)}
              </p>
              <p className="mt-2 text-xs text-white/90">
                {dashboard.completedOrdersCount} hoàn thành • {dashboard.pendingOrdersCount} chờ xử lý •{' '}
                {dashboard.cancelledOrdersCount} đã hủy
              </p>
            </div>

            <div className="flex flex-col justify-between rounded-[24px] bg-[#f7f7f9] p-5 text-[#14121a]">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[#6f6d78]">
                  Hoa hồng Dịch vụ Set Quà (8%)
                </span>
                <Gift className="h-4 w-4 text-[#fa7921]" />
              </div>
              <p className="mt-3 font-display text-2xl font-light tracking-[-1px] sm:text-3xl">
                {formatVND(dashboard.giftServiceCommission)}
              </p>
              <p className="mt-2 text-xs text-[#6f6d78]">
                {dashboard.referredGiftRequests.length} dự án quà tặng CLB / Doanh nghiệp
              </p>
            </div>

            <div className="flex flex-col justify-between rounded-[24px] bg-[#5e27f7] p-5 text-white">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium">Tổng Quỹ Hoa Hồng Khả Dụng</span>
                <ShoppingBag className="h-4 w-4 text-[#ffce2b]" />
              </div>
              <p className="mt-3 font-display text-2xl font-light tracking-[-1px] sm:text-3xl">
                {formatVND(dashboard.totalPayoutEligible)}
              </p>
              <p className="mt-2 text-xs text-white/85">
                Chờ đối soát: {formatVND(dashboard.pendingCommission)}
              </p>
            </div>
          </div>

          {/* Referred Retail Orders */}
          <div className="rounded-[28px] bg-[#f7f7f9] p-6">
            <h2 className="font-display text-xl font-normal tracking-[-0.5px] text-[#14121a]">
              Đơn hàng Khách mua qua mã {dashboard.ambassador.code} ({dashboard.totalReferredOrders})
            </h2>
            <p className="mt-0.5 text-xs text-[#6f6d78]">
              Theo dõi trạng thái đơn hàng, doanh thu thực thu và mức hoa hồng ghi nhận trên từng đơn từ DB.
            </p>

            {dashboard.referredOrders.length === 0 ? (
              <p className="py-8 text-center text-sm text-[#6f6d78]">
                Chưa có đơn hàng nào gắn mã Đại sứ này.
              </p>
            ) : (
              <div className="mt-4 overflow-x-auto rounded-[20px] bg-white p-3 ring-1 ring-[#ecebf0]">
                <table className="w-full text-left text-xs sm:text-sm">
                  <thead className="border-b border-[#ecebf0] text-xs uppercase text-[#6f6d78]">
                    <tr>
                      <th className="px-3 py-2.5">Mã đơn</th>
                      <th className="px-3 py-2.5">Khách hàng</th>
                      <th className="px-3 py-2.5">Tạm tính</th>
                      <th className="px-3 py-2.5">Thực thu</th>
                      <th className="px-3 py-2.5">Trạng thái</th>
                      <th className="px-3 py-2.5 text-right">Hoa hồng ghi nhận</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#ecebf0]">
                    {dashboard.referredOrders.map((order) => {
                      const meta = ORDER_STATUS_META[order.status];
                      return (
                        <tr key={order.id} className="hover:bg-[#f7f7f9]/60">
                          <td className="px-3 py-3 font-mono font-semibold text-[#14121a]">
                            {order.orderCode}
                          </td>
                          <td className="px-3 py-3">
                            <p className="font-medium text-[#14121a]">{order.customerName}</p>
                            <p className="font-mono text-xs text-[#6f6d78]">
                              {order.customerPhone} • {formatDateTime(order.createdAt)}
                            </p>
                          </td>
                          <td className="px-3 py-3 text-[#6f6d78]">{formatVND(order.subtotal)}</td>
                          <td className="px-3 py-3 font-medium text-[#14121a]">
                            {formatVND(order.finalTotal)}
                          </td>
                          <td className="px-3 py-3">
                            <span
                              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${meta.badgeClass}`}
                            >
                              <span className={`h-1.5 w-1.5 rounded-full ${meta.dotClass}`} />
                              {meta.label}
                            </span>
                          </td>
                          <td className="px-3 py-3 text-right font-display font-semibold text-[#ff559d]">
                            {formatVND(order.commissionAmount)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Referred Custom Gift Set Projects */}
          <div className="rounded-[28px] bg-[#f7f7f9] p-6">
            <h2 className="font-display text-xl font-normal tracking-[-0.5px] text-[#14121a]">
              Dự án Set Quà Sen Thiết Kế Riêng do Đại sứ Kết nối (
              {dashboard.referredGiftRequests.length})
            </h2>
            {dashboard.referredGiftRequests.length === 0 ? (
              <p className="py-6 text-center text-sm text-[#6f6d78]">
                Chưa có yêu cầu thiết kế set quà sự kiện nào gắn mã Đại sứ này.
              </p>
            ) : (
              <div className="mt-4 grid gap-4 md:grid-cols-2">
                {dashboard.referredGiftRequests.map((req) => {
                  const meta = GIFT_STATUS_META[req.status];
                  return (
                    <div
                      key={req.id}
                      className="rounded-[20px] bg-white p-4 ring-1 ring-[#ecebf0]"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-xs font-semibold text-[#5e27f7]">
                          {req.requestCode}
                        </span>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${meta.badgeClass}`}
                        >
                          {meta.label}
                        </span>
                      </div>
                      <h3 className="mt-1.5 text-sm font-medium text-[#14121a]">{req.occasion}</h3>
                      <p className="mt-0.5 text-xs text-[#6f6d78]">
                        Đơn vị:{' '}
                        <strong className="text-[#14121a]">
                          {req.organizationName || req.requesterName}
                        </strong>{' '}
                        ({req.quantity} set × {formatVND(req.budgetPerSet)})
                      </p>
                      <div className="mt-3 flex items-center justify-between border-t border-[#ecebf0] pt-2.5 text-xs">
                        <span className="text-[#6f6d78]">
                          Tổng dự án: <strong className="text-[#14121a]">{formatVND(req.estimatedTotal)}</strong>
                        </span>
                        <span className="font-semibold text-[#ff559d]">
                          Hoa hồng 8%: {formatVND(req.estimatedCommission)}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};
