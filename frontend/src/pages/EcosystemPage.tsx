import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  Check,
  CheckCircle2,
  Copy,
  Flower2,
  Gift,
  Layers,
  Leaf,
  Orbit,
  PackageCheck,
  ShieldCheck,
  Sparkles,
  Store,
  Tag,
  Users,
} from 'lucide-react';
import {
  B2A2C_NODES,
  ECOSYSTEM_BENTO_PILLARS,
  EcosystemNodeId,
  VALUE_CHAIN_STEPS,
} from '../data/pagesContent';
import { Ambassador, CustomerTab, Product, Voucher } from '../types';
import { formatVND } from '../utils/format';

interface EcosystemPageProps {
  products: Product[];
  ambassadors: Ambassador[];
  vouchers: Voucher[];
  selectedAmbassador: Ambassador | null;
  onSelectAmbassador: (amb: Ambassador, openProducts?: boolean) => void;
  onNavigateTab: (tab: CustomerTab) => void;
  onOpenAmbassadorPortal: () => void;
  notify: (
    type: 'success' | 'error' | 'warning' | 'info',
    title: string,
    description?: string
  ) => void;
}

const NODE_ICONS: Record<EcosystemNodeId, React.ReactNode> = {
  business: <Store className="h-5 w-5" />,
  ambassador: <Award className="h-5 w-5" />,
  customer: <Users className="h-5 w-5" />,
};

export const EcosystemPage: React.FC<EcosystemPageProps> = ({
  products,
  ambassadors,
  vouchers,
  selectedAmbassador,
  onSelectAmbassador,
  onNavigateTab,
  onOpenAmbassadorPortal,
  notify,
}) => {
  const [activeNodeId, setActiveNodeId] = useState<EcosystemNodeId>('ambassador');
  const [activeStepIndex, setActiveStepIndex] = useState(0);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const activeNode = useMemo(
    () => B2A2C_NODES.find((node) => node.id === activeNodeId) ?? B2A2C_NODES[0],
    [activeNodeId]
  );

  const activeValueStep = VALUE_CHAIN_STEPS[activeStepIndex] ?? VALUE_CHAIN_STEPS[0];
  const activeVouchers = useMemo(() => vouchers.filter((v) => v.active), [vouchers]);

  const handleCopyVoucher = async (code: string) => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(code);
      }
      setCopiedCode(code);
      notify('success', `Đã sao chép mã ${code}`, 'Bạn có thể dán mã này ngay khi thanh toán giỏ hàng.');
      window.setTimeout(() => {
        setCopiedCode((prev) => (prev === code ? null : prev));
      }, 2500);
    } catch {
      notify('info', `Mã ưu đãi: ${code}`, 'Hãy nhập trực tiếp mã này tại bước thanh toán giỏ hàng.');
    }
  };

  const getBentoThemeClasses = (theme: 'amber' | 'rose' | 'emerald') => {
    if (theme === 'amber') {
      return {
        box: 'bg-gradient-to-br from-amber-400 via-orange-400 to-amber-500 text-slate-950',
        pill: 'bg-slate-950/10 text-slate-950',
        index: 'text-slate-950/20',
        button: 'bg-slate-950 text-white hover:bg-slate-800',
        icon: <Award className="h-8 w-8 text-slate-950/80" />,
      };
    }
    if (theme === 'rose') {
      return {
        box: 'bg-gradient-to-br from-rose-400 via-pink-500 to-rose-600 text-white',
        pill: 'bg-white/20 text-white',
        index: 'text-white/25',
        button: 'bg-white text-rose-700 hover:bg-rose-50',
        icon: <Flower2 className="h-8 w-8 text-white/90" />,
      };
    }
    return {
      box: 'bg-gradient-to-br from-emerald-800 via-emerald-900 to-teal-950 text-white',
      pill: 'bg-white/15 text-emerald-100',
      index: 'text-white/20',
      button: 'bg-amber-300 text-slate-950 hover:bg-amber-200',
      icon: <Gift className="h-8 w-8 text-amber-200" />,
    };
  };

  return (
    <div className="space-y-12">
      {/* 1. Rounded-Stage Ecosystem Hero + Interactive 3-Node B2A2C Visualizer */}
      <section className="relative overflow-hidden rounded-[28px] bg-gradient-to-br from-emerald-950 via-teal-950 to-slate-950 px-6 py-10 text-white shadow-xl sm:px-10 sm:py-12">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-20 -top-20 h-80 w-80 rounded-full bg-rose-500/20 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 left-1/4 h-72 w-72 rounded-full bg-amber-400/15 blur-3xl"
        />

        <div className="relative z-10 space-y-8">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-3xl">
              <div className="inline-flex items-center gap-2 rounded-full border border-rose-300/30 bg-rose-400/15 px-3.5 py-1.5 text-xs font-semibold text-rose-100">
                <Orbit className="h-3.5 w-3.5 text-rose-300" />
                <span>Hệ Sinh Thái Thương Mại B2A2C</span>
              </div>

              <h1 className="mt-4 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-[44px] lg:leading-[1.12]">
                Hệ Sinh Thái Sen Việt{' '}
                <span className="bg-gradient-to-r from-rose-200 via-amber-100 to-emerald-200 bg-clip-text text-transparent">
                  Kết Nối Từ Vùng Sen Đến Cộng Đồng
                </span>
              </h1>

              <p className="mt-3.5 max-w-2xl text-sm leading-relaxed text-emerald-100/90 sm:text-base">
                Mô hình kết nối trực tiếp xưởng chế tác sen thiên nhiên, mạng lưới đại sứ thương hiệu
                và khách hàng tổ chức — đảm bảo đồng nhất chất lượng, ưu đãi và minh bạch trên từng
                đơn hàng.
              </p>
            </div>

            {/* Live Ecosystem Counts Derived Strictly From Props */}
            <div className="grid grid-cols-3 gap-2.5 sm:gap-3 lg:w-auto">
              <div className="rounded-2xl border border-white/15 bg-white/10 px-4 py-3 text-center backdrop-blur-sm">
                <p className="font-display text-2xl font-bold text-white">{products.length}</p>
                <p className="mt-0.5 text-[11px] font-medium text-emerald-100/80">Sản phẩm Sen</p>
              </div>
              <div className="rounded-2xl border border-white/15 bg-white/10 px-4 py-3 text-center backdrop-blur-sm">
                <p className="font-display text-2xl font-bold text-rose-200">{ambassadors.length}</p>
                <p className="mt-0.5 text-[11px] font-medium text-emerald-100/80">Đại sứ Xanh</p>
              </div>
              <div className="rounded-2xl border border-white/15 bg-white/10 px-4 py-3 text-center backdrop-blur-sm">
                <p className="font-display text-2xl font-bold text-amber-200">{activeVouchers.length}</p>
                <p className="mt-0.5 text-[11px] font-medium text-emerald-100/80">Ưu đãi mở</p>
              </div>
            </div>
          </div>

          {/* Interactive 3-Node B2A2C Visualizer */}
          <div className="rounded-3xl border border-white/15 bg-white/5 p-4 backdrop-blur-md sm:p-6">
            <div className="grid items-center gap-3 md:grid-cols-11">
              {B2A2C_NODES.map((node, index) => {
                const isSelected = node.id === activeNodeId;
                return (
                  <React.Fragment key={node.id}>
                    <button
                      type="button"
                      onClick={() => setActiveNodeId(node.id)}
                      className={`md:col-span-3 flex flex-col items-start rounded-2xl border p-4 text-left transition ${
                        isSelected
                          ? 'border-amber-300 bg-white text-slate-900 shadow-lg'
                          : 'border-white/15 bg-white/10 text-white hover:border-white/35 hover:bg-white/15'
                      }`}
                    >
                      <div className="flex w-full items-center justify-between">
                        <span
                          className={`inline-flex h-10 w-10 items-center justify-center rounded-xl ${
                            isSelected
                              ? 'bg-emerald-900 text-white'
                              : 'bg-white/15 text-emerald-200'
                          }`}
                        >
                          {NODE_ICONS[node.id]}
                        </span>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                            isSelected
                              ? 'bg-rose-100 text-rose-700'
                              : 'bg-white/15 text-emerald-100'
                          }`}
                        >
                          {node.shortLabel}
                        </span>
                      </div>
                      <p className="mt-3 font-display text-base font-bold">{node.title}</p>
                      <p
                        className={`mt-1 text-xs ${
                          isSelected ? 'text-slate-600' : 'text-emerald-100/80'
                        }`}
                      >
                        {node.roleTag}
                      </p>
                    </button>

                    {index < B2A2C_NODES.length - 1 && (
                      <div className="hidden items-center justify-center md:col-span-1 md:flex">
                        <div className="flex h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-white/10 text-amber-200">
                          <ArrowRight className="h-4 w-4" />
                        </div>
                      </div>
                    )}
                  </React.Fragment>
                );
              })}
            </div>

            {/* Active Node Detail Spotlight */}
            <div className="mt-5 flex flex-col justify-between gap-6 rounded-2xl border border-white/15 bg-slate-950/45 p-5 lg:flex-row lg:items-center">
              <div className="max-w-2xl space-y-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-amber-300 px-3 py-0.5 text-[11px] font-bold text-slate-950">
                    Vai trò {activeNode.shortLabel}
                  </span>
                  <h2 className="font-display text-xl font-bold text-white">{activeNode.title}</h2>
                </div>
                <p className="text-sm leading-relaxed text-emerald-100/90">{activeNode.summary}</p>
                <ul className="grid gap-2 sm:grid-cols-3">
                  {activeNode.commitments.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2 rounded-xl border border-white/10 bg-white/5 p-2.5 text-xs text-emerald-50"
                    >
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-300" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                onClick={() => onNavigateTab(activeNode.targetTab)}
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-rose-500 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-rose-500/20 transition hover:bg-rose-400"
              >
                <span>{activeNode.ctaLabel}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Staggered 3-Card Bento Trio (01 / 02 / 03 Signature Layout) */}
      <section className="space-y-6">
        <div className="text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-stone-200/70 px-3.5 py-1 text-xs font-semibold text-slate-700">
            <Layers className="h-3.5 w-3.5 text-emerald-800" />
            Kiến trúc 3 trụ cột liên kết
          </span>
          <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Ba Điểm Chạm Trong Hệ Sinh Thái
          </h2>
          <p className="mx-auto mt-2 max-w-2xl text-sm text-slate-600">
            Mỗi điểm chạm được thiết kế chuyên biệt để khách hàng, đại sứ và doanh nghiệp phối hợp
            nhanh chóng trên cùng một nền tảng.
          </p>
        </div>

        <div className="grid gap-6 pt-2 md:grid-cols-3 md:items-stretch">
          {ECOSYSTEM_BENTO_PILLARS.map((pillar) => {
            const theme = getBentoThemeClasses(pillar.theme);
            return (
              <article
                key={pillar.index}
                className={`group flex flex-col rounded-[28px] border border-stone-200/90 bg-white p-4 shadow-sm transition-all duration-300 hover:shadow-xl ${
                  pillar.elevated ? 'md:-translate-y-4' : ''
                }`}
              >
                <div className="px-2 pb-4 pt-2">
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    {pillar.eyebrow}
                  </p>
                  <h3 className="mt-1.5 font-display text-xl font-bold leading-snug text-slate-900">
                    {pillar.title}
                  </h3>
                </div>

                <div
                  className={`relative flex flex-1 flex-col justify-between overflow-hidden rounded-3xl p-6 ${theme.box}`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <span className={`rounded-full px-3 py-1 text-xs font-semibold ${theme.pill}`}>
                      Trụ cột {pillar.index}
                    </span>
                    <span className={`font-display text-5xl font-bold leading-none ${theme.index}`}>
                      {pillar.index}
                    </span>
                  </div>

                  <div className="my-6 flex items-center justify-between gap-4">
                    <p className="text-sm leading-relaxed opacity-95">{pillar.description}</p>
                    <div className="shrink-0 rounded-2xl bg-white/15 p-3 backdrop-blur-sm">
                      {theme.icon}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onNavigateTab(pillar.targetTab)}
                    className={`inline-flex w-full items-center justify-between rounded-xl px-4 py-3 text-xs font-bold transition ${theme.button}`}
                  >
                    <span>{pillar.ctaLabel}</span>
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* 3. Interactive 4-Step Lotus Value Chain */}
      <section className="rounded-[28px] border border-stone-200/90 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-900">
              <Leaf className="h-3.5 w-3.5 text-emerald-700" />
              Hành trình giá trị
            </span>
            <h2 className="mt-2.5 font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Quy Trình Từ Vùng Sen Đến Tay Người Nhận
            </h2>
          </div>
          <p className="text-xs text-slate-500 sm:text-sm">
            Chọn từng giai đoạn để xem tiêu chuẩn kiểm soát chất lượng
          </p>
        </div>

        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {VALUE_CHAIN_STEPS.map((item, idx) => {
            const active = idx === activeStepIndex;
            return (
              <button
                key={item.step}
                type="button"
                onClick={() => setActiveStepIndex(idx)}
                className={`flex flex-col items-start rounded-2xl border p-4 text-left transition ${
                  active
                    ? 'border-emerald-800 bg-emerald-900 text-white shadow-md'
                    : 'border-stone-200 bg-stone-50/70 text-slate-800 hover:border-emerald-300 hover:bg-white'
                }`}
              >
                <span
                  className={`font-display text-xs font-bold uppercase tracking-wider ${
                    active ? 'text-rose-200' : 'text-emerald-700'
                  }`}
                >
                  Bước {item.step}
                </span>
                <p className="mt-1.5 font-display text-base font-bold">{item.title}</p>
                <p
                  className={`mt-1.5 line-clamp-2 text-xs leading-relaxed ${
                    active ? 'text-emerald-100/90' : 'text-slate-500'
                  }`}
                >
                  {item.summary}
                </p>
              </button>
            );
          })}
        </div>

        <div className="mt-5 rounded-2xl border border-emerald-900/10 bg-stone-50 p-5">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 text-xs font-bold text-emerald-900">
                <ShieldCheck className="h-4 w-4 text-emerald-700" />
                <span>Tiêu chuẩn giai đoạn {activeValueStep.step}: {activeValueStep.standard}</span>
              </div>
              <h3 className="font-display text-lg font-bold text-slate-900">
                {activeValueStep.title}
              </h3>
              <div className="grid gap-2 pt-1 sm:grid-cols-2">
                {activeValueStep.detailPoints.map((point) => (
                  <div
                    key={point}
                    className="flex items-start gap-2 rounded-xl bg-white p-3 text-xs text-slate-600 ring-1 ring-stone-200/70"
                  >
                    <PackageCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
                    <span>{point}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Live Partner & Ambassador Network Directory + Active Vouchers */}
      <section className="space-y-6">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 px-3 py-1 text-xs font-semibold text-rose-700">
              <Sparkles className="h-3.5 w-3.5" />
              Mạng lưới đối tác thực tế
            </span>
            <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Đại Sứ Đồng Hành &amp; Ưu Đãi Cộng Đồng
            </h2>
          </div>

          <button
            type="button"
            onClick={() => onNavigateTab('ambassadors')}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-900 hover:text-emerald-700 sm:text-sm"
          >
            <span>Xem Góc Đại sứ đầy đủ</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        {ambassadors.length > 0 ? (
          <div className="grid gap-5 lg:grid-cols-3">
            {ambassadors.map((amb) => {
              const isSelected = selectedAmbassador?.code === amb.code;
              return (
                <article
                  key={amb.id}
                  className={`flex flex-col justify-between rounded-2xl border bg-white p-5 shadow-sm transition ${
                    isSelected
                      ? 'border-rose-400 ring-2 ring-rose-400/25'
                      : 'border-stone-200 hover:border-emerald-300'
                  }`}
                >
                  <div>
                    <div className="flex items-start gap-3.5">
                      <img
                        src={amb.avatarUrl}
                        alt={amb.name}
                        className="h-14 w-14 shrink-0 rounded-2xl object-cover ring-2 ring-emerald-100"
                      />
                      <div className="min-w-0 flex-1">
                        <span className="inline-flex items-center rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800">
                          {amb.segment}
                        </span>
                        <h3 className="mt-1 font-display text-base font-bold text-slate-900">
                          {amb.name}
                        </h3>
                        <p className="mt-0.5 font-mono text-xs font-bold text-rose-600">
                          {amb.code}
                        </p>
                      </div>
                    </div>

                    <p className="mt-3.5 line-clamp-3 text-xs leading-relaxed text-slate-600">
                      {amb.bio}
                    </p>

                    <div className="mt-4 flex items-center justify-between rounded-xl bg-stone-50 px-3.5 py-2.5 text-xs ring-1 ring-stone-200/70">
                      <span className="font-medium text-slate-600">
                        {amb.curatedProductIds.length} sản phẩm tuyển chọn
                      </span>
                      <span className="font-bold text-emerald-800">
                        Ưu đãi -{amb.partnerDiscountRate}%
                      </span>
                    </div>
                  </div>

                  <div className="mt-5 space-y-2">
                    <button
                      type="button"
                      onClick={() => onSelectAmbassador(amb, true)}
                      className={`flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition ${
                        isSelected
                          ? 'bg-rose-600 text-white shadow-sm'
                          : 'bg-emerald-900 text-white hover:bg-emerald-800'
                      }`}
                    >
                      <Store className="h-4 w-4" />
                      <span>
                        {isSelected
                          ? `Đang chọn ${amb.code} • Xem sản phẩm`
                          : `Mua qua mã ${amb.code} (-${amb.partnerDiscountRate}%)`}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        onSelectAmbassador(amb, false);
                        onNavigateTab('gift-service');
                      }}
                      className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-stone-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:border-emerald-300 hover:bg-emerald-50/40"
                    >
                      <Gift className="h-3.5 w-3.5 text-rose-500" />
                      <span>Đặt Set Quà qua {amb.code}</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-stone-300 bg-white p-8 text-center">
            <Users className="mx-auto h-10 w-10 text-stone-300" />
            <p className="mt-2 text-sm font-bold text-slate-800">
              Danh sách Đại sứ đang chờ đồng bộ
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Thông tin đại sứ và bộ sưu tập khuyên dùng sẽ tự động hiển thị khi dữ liệu sẵn sàng.
            </p>
          </div>
        )}

        {/* Active Vouchers Strip */}
        {activeVouchers.length > 0 && (
          <div className="grid gap-4 md:grid-cols-2">
            {activeVouchers.map((voucher) => {
              const isCopied = copiedCode === voucher.code;
              return (
                <div
                  key={voucher.id}
                  className="flex flex-col justify-between gap-4 rounded-2xl border border-emerald-200 bg-gradient-to-r from-emerald-50/80 via-white to-amber-50/60 p-4 sm:flex-row sm:items-center"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-900 px-2.5 py-1 font-mono text-xs font-bold text-white">
                        <Tag className="h-3 w-3 text-amber-300" />
                        {voucher.code}
                      </span>
                      <span className="text-xs font-semibold text-emerald-800">
                        {voucher.minOrderAmount > 0
                          ? `Đơn tối thiểu ${formatVND(voucher.minOrderAmount)}`
                          : 'Áp dụng cho mọi đơn hàng'}
                      </span>
                    </div>
                    <p className="text-xs leading-relaxed text-slate-600">{voucher.description}</p>
                  </div>

                  <button
                    type="button"
                    onClick={() => void handleCopyVoucher(voucher.code)}
                    className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl border border-emerald-300 bg-white px-3.5 py-2 text-xs font-bold text-emerald-900 transition hover:bg-emerald-50"
                  >
                    {isCopied ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-600" />
                        <span>Đã sao chép</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        <span>Sao chép mã</span>
                      </>
                    )}
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* 5. Ecosystem CTA Footer Stage */}
      <section className="rounded-[28px] border border-stone-200 bg-white p-6 shadow-sm sm:p-10">
        <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-900">
              <Flower2 className="h-3.5 w-3.5 text-rose-600" />
              Sẵn sàng đồng hành cùng Lotus Shop
            </span>
            <h2 className="mt-3 font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Trải Nghiệm Mua Sắm Sen Hoặc Tham Gia Mạng Lưới Đại Sứ
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Bắt đầu chọn sản phẩm yêu thích, gửi yêu cầu thiết kế bộ quà riêng cho sự kiện hoặc
              truy cập không gian làm việc dành cho đại sứ.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onNavigateTab('products')}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-900 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-800"
            >
              <span>Khám phá trang Sản phẩm</span>
              <ArrowRight className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => onNavigateTab('gift-service')}
              className="inline-flex items-center gap-2 rounded-xl border border-stone-200 bg-stone-50 px-5 py-3 text-sm font-bold text-slate-800 transition hover:border-rose-300 hover:bg-rose-50"
            >
              <Gift className="h-4 w-4 text-rose-500" />
              <span>Đặt Set Quà Doanh Nghiệp</span>
            </button>

            <button
              type="button"
              onClick={onOpenAmbassadorPortal}
              className="inline-flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-5 py-3 text-sm font-bold text-rose-700 transition hover:bg-rose-100"
            >
              <Award className="h-4 w-4" />
              <span>Portal Đại sứ</span>
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
