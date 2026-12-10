import React, { useState } from 'react';
import { Award, CheckCircle2, FileText, Gift, XCircle } from 'lucide-react';
import { api } from '../../api/client';
import { GiftRequestStatus, GiftSetRequest } from '../../types';
import { formatDateTime, formatVND, GIFT_STATUS_META } from '../../utils/format';

interface GiftRequestManagementProps {
  giftRequests: GiftSetRequest[];
  loading: boolean;
  onChanged: () => Promise<void> | void;
  notify: (
    type: 'success' | 'error' | 'warning' | 'info',
    title: string,
    description?: string
  ) => void;
}

export const GiftRequestManagement: React.FC<GiftRequestManagementProps> = ({
  giftRequests,
  loading,
  onChanged,
  notify,
}) => {
  const [updatingId, setUpdatingId] = useState<number | null>(null);

  const handleStatusChange = async (req: GiftSetRequest, status: GiftRequestStatus) => {
    setUpdatingId(req.id);
    try {
      const updated = await api.updateGiftRequestStatus(req.id, status);
      await onChanged();
      notify('success', `Đã cập nhật ${updated.requestCode}`, `Trạng thái: ${updated.statusLabel}`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Không thể cập nhật trạng thái';
      notify('error', 'Cập nhật thất bại', msg);
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="space-y-5">
      <div className="rounded-[26px] bg-[#f7f7f9] p-5 sm:p-6">
        <h2 className="font-display text-xl font-normal tracking-[-0.5px] text-[#14121a]">
          Quản lý Yêu cầu Thiết kế Set Quà Sen (B2A2C Service)
        </h2>
        <p className="mt-0.5 text-xs text-[#6f6d78]">
          Điều phối báo giá, dựng mẫu khắc logo và bàn giao dự án quà tặng cho CLB, Khoa/Viện &amp; Doanh nghiệp.
        </p>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2].map((n) => (
            <div key={n} className="h-32 animate-pulse rounded-[24px] bg-[#f7f7f9]" />
          ))}
        </div>
      ) : giftRequests.length === 0 ? (
        <div className="rounded-[26px] border border-dashed border-[#d8d6e2] bg-[#f7f7f9] p-12 text-center">
          <Gift className="mx-auto h-10 w-10 text-[#9e9ca8]" />
          <p className="mt-3 text-sm font-medium text-[#14121a]">Chưa có yêu cầu set quà nào</p>
        </div>
      ) : (
        <div className="space-y-4">
          {giftRequests.map((req) => {
            const meta = GIFT_STATUS_META[req.status];
            const busy = updatingId === req.id;

            return (
              <div
                key={req.id}
                className="overflow-hidden rounded-[24px] bg-white ring-1 ring-[#ecebf0]"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#ecebf0] bg-[#f7f7f9] px-5 py-3.5">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="font-mono text-sm font-semibold text-[#5e27f7]">
                      {req.requestCode}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${meta.badgeClass}`}
                    >
                      {meta.label}
                    </span>
                    {req.ambassadorCode && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#ffeef5] px-2.5 py-0.5 text-[11px] font-medium text-[#c81e68]">
                        <Award className="h-3 w-3" />
                        Đại sứ: {req.ambassadorCode} (HH 8%: {formatVND(req.estimatedCommission)})
                      </span>
                    )}
                    <span className="text-xs text-[#6f6d78]">{formatDateTime(req.createdAt)}</span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {req.status === 'NEW' && (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => void handleStatusChange(req, 'QUOTED')}
                        className="inline-flex items-center gap-1.5 rounded-[11px] bg-[#5e27f7] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#4c1ae1] disabled:opacity-60"
                      >
                        <FileText className="h-3.5 w-3.5" />
                        <span>Gửi Báo giá &amp; Demo</span>
                      </button>
                    )}
                    {(req.status === 'NEW' || req.status === 'QUOTED') && (
                      <>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => void handleStatusChange(req, 'COMPLETED')}
                          className="inline-flex items-center gap-1.5 rounded-[11px] bg-[#0d7a4b] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#0a633d] disabled:opacity-60"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          <span>Nghiệm thu Bàn giao</span>
                        </button>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => void handleStatusChange(req, 'CANCELLED')}
                          className="inline-flex items-center gap-1.5 rounded-[11px] bg-[#ffeef5] px-3 py-1.5 text-xs font-medium text-[#c81e68] ring-1 ring-[#fbc7de] hover:bg-[#ff6bab] hover:text-white disabled:opacity-60"
                        >
                          <XCircle className="h-3.5 w-3.5" />
                          <span>Hủy</span>
                        </button>
                      </>
                    )}
                  </div>
                </div>

                <div className="grid gap-4 p-5 lg:grid-cols-12">
                  <div className="space-y-1 text-xs text-[#6f6d78] lg:col-span-4">
                    <p className="text-sm font-medium text-[#14121a]">{req.requesterName}</p>
                    {req.organizationName && (
                      <p className="font-medium text-[#5e27f7]">{req.organizationName}</p>
                    )}
                    <p className="font-mono text-[#3a3745]">SĐT: {req.requesterPhone}</p>
                  </div>

                  <div className="space-y-1 text-xs text-[#6f6d78] lg:col-span-5">
                    <p className="text-sm font-medium text-[#14121a]">{req.occasion}</p>
                    {req.customEngraving && <p>Cá nhân hóa: {req.customEngraving}</p>}
                    {req.notes && <p className="italic">Ghi chú: {req.notes}</p>}
                  </div>

                  <div className="flex flex-col justify-center rounded-[16px] bg-[#f7f7f9] p-3.5 text-right lg:col-span-3">
                    <p className="text-xs text-[#6f6d78]">
                      {req.quantity} set × {formatVND(req.budgetPerSet)}
                    </p>
                    <p className="mt-1 font-display text-base font-semibold text-[#ff559d]">
                      {formatVND(req.estimatedTotal)}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
