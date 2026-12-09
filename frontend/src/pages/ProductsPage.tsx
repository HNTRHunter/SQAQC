import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  ArrowUpDown,
  Award,
  CheckCircle2,
  Eye,
  Flower2,
  Gift,
  LayoutGrid,
  Leaf,
  List,
  Orbit,
  PackageCheck,
  PackageSearch,
  Plus,
  Search,
  ShoppingBag,
  Sparkles,
  X,
} from 'lucide-react';
import { ProductDetailModal } from '../components/products/ProductDetailModal';
import { BOTANICAL_RITUALS, getCategoryEditorialMeta } from '../data/pagesContent';
import {
  Ambassador,
  CartItem,
  CustomerTab,
  LOTUS_CATEGORIES,
  Product,
  SortOption,
  Voucher,
} from '../types';
import { FALLBACK_PRODUCT_IMAGE, formatVND } from '../utils/format';

const CATEGORIES = ['Tất cả', ...LOTUS_CATEGORIES] as const;
type LocalSortOption = SortOption | 'stock_desc';

interface ProductsPageProps {
  products: Product[];
  vouchers: Voucher[];
  loading: boolean;
  search: string;
  onSearchChange: (val: string) => void;
  category: string;
  onCategoryChange: (cat: string) => void;
  sort: SortOption;
  onSortChange: (sort: SortOption) => void;
  cartItems: CartItem[];
  onAddToCart: (product: Product, quantity?: number) => void;
  selectedAmbassador: Ambassador | null;
  onlyAmbassadorCurated: boolean;
  onToggleAmbassadorCurated: (only: boolean) => void;
  onClearAmbassador: () => void;
  onNavigateTab: (tab: CustomerTab) => void;
}

export const ProductsPage: React.FC<ProductsPageProps> = ({
  products,
  vouchers,
  loading,
  search,
  onSearchChange,
  category,
  onCategoryChange,
  sort,
  onSortChange,
  cartItems,
  onAddToCart,
  selectedAmbassador,
  onlyAmbassadorCurated,
  onToggleAmbassadorCurated,
  onClearAmbassador,
  onNavigateTab,
}) => {
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [onlyInStock, setOnlyInStock] = useState(false);
  const [stockSortActive, setStockSortActive] = useState(false);
  const [spotlightId, setSpotlightId] = useState<number | null>(null);
  const [detailProduct, setDetailProduct] = useState<Product | null>(null);

  const effectiveSort: LocalSortOption = stockSortActive ? 'stock_desc' : sort;

  const cartQuantityMap = useMemo(
    () => new Map(cartItems.map((item) => [item.productId, item.quantity])),
    [cartItems]
  );

  const inStockCount = useMemo(
    () => products.filter((p) => p.stock > 0).length,
    [products]
  );

  const categoryCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const product of products) {
      counts.set(product.category, (counts.get(product.category) ?? 0) + 1);
    }
    return counts;
  }, [products]);

  const spotlightCandidates = useMemo(() => {
    if (products.length === 0) return [];
    const inStock = products.filter((p) => p.stock > 0);
    return (inStock.length > 0 ? inStock : products).slice(0, 4);
  }, [products]);

  useEffect(() => {
    if (spotlightCandidates.length === 0) {
      setSpotlightId(null);
      return;
    }
    if (!spotlightCandidates.some((p) => p.id === spotlightId)) {
      setSpotlightId(spotlightCandidates[0].id);
    }
  }, [spotlightCandidates, spotlightId]);

  const activeSpotlight = useMemo(
    () => spotlightCandidates.find((p) => p.id === spotlightId) ?? spotlightCandidates[0] ?? null,
    [spotlightCandidates, spotlightId]
  );

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    const curatedSet = new Set(selectedAmbassador?.curatedProductIds ?? []);

    const list = products.filter((p) => {
      const catMatch = category === 'Tất cả' || p.category.toLowerCase() === category.toLowerCase();
      const searchMatch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        (p.description ?? '').toLowerCase().includes(q);
      const ambMatch =
        !onlyAmbassadorCurated || !selectedAmbassador || curatedSet.has(p.id);
      const stockMatch = !onlyInStock || p.stock > 0;
      return catMatch && searchMatch && ambMatch && stockMatch;
    });

    if (effectiveSort === 'price_asc') {
      return [...list].sort((a, b) => a.price - b.price);
    }
    if (effectiveSort === 'price_desc') {
      return [...list].sort((a, b) => b.price - a.price);
    }
    if (effectiveSort === 'stock_desc') {
      return [...list].sort((a, b) => b.stock - a.stock);
    }
    return list;
  }, [products, search, category, effectiveSort, selectedAmbassador, onlyAmbassadorCurated, onlyInStock]);

  const relatedProducts = useMemo(() => {
    if (!detailProduct) return [];
    return products
      .filter((p) => p.id !== detailProduct.id && p.category === detailProduct.category)
      .slice(0, 3);
  }, [products, detailProduct]);

  const scrollToGallery = () => {
    const el = document.getElementById('products-gallery');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleSortSelect = (value: LocalSortOption) => {
    if (value === 'stock_desc') {
      setStockSortActive(true);
    } else {
      setStockSortActive(false);
      onSortChange(value);
    }
  };

  const handleResetFilters = () => {
    onSearchChange('');
    onCategoryChange('Tất cả');
    setOnlyInStock(false);
    setStockSortActive(false);
    onSortChange('default');
    onToggleAmbassadorCurated(false);
  };

  const hasActiveFilters =
    Boolean(search) ||
    category !== 'Tất cả' ||
    onlyInStock ||
    onlyAmbassadorCurated ||
    effectiveSort !== 'default';

  return (
    <div className="space-y-10">
      {/* 1. Editorial Split Spotlight Hero */}
      <section className="relative overflow-hidden rounded-[28px] border border-emerald-900/10 bg-white p-6 shadow-sm sm:p-8 lg:p-10">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-rose-100/70 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 left-1/4 h-72 w-72 rounded-full bg-emerald-100/60 blur-3xl"
        />

        <div className="relative z-10 grid items-center gap-8 lg:grid-cols-12">
          {/* Left Editorial Pitch */}
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3.5 py-1.5 text-xs font-semibold text-emerald-900">
              <Flower2 className="h-3.5 w-3.5 text-rose-500" />
              <span>Bộ sưu tập Sen &amp; Thiên nhiên</span>
            </div>

            <h1 className="mt-4 font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl lg:text-[42px] lg:leading-[1.12]">
              Tinh Hoa Sen Việt{' '}
              <span className="text-emerald-800">Cho Nhịp Sống Thanh Lành</span>
            </h1>

            <p className="mt-3.5 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">
              Khám phá trọn vẹn các dòng trà ướp bông sen, hương trị liệu tự nhiên và hộp quà thủ công
              đóng gói xanh. Xem hồ sơ hương vị chi tiết và thêm trực tiếp vào giỏ hàng theo tồn kho
              hiện có.
            </p>

            {/* Live Stats Derived Strictly From Props */}
            <div className="mt-5 flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-stone-100 px-3.5 py-1.5 text-xs font-semibold text-slate-800">
                <Sparkles className="h-3.5 w-3.5 text-emerald-700" />
                {products.length} sản phẩm
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3.5 py-1.5 text-xs font-semibold text-emerald-900 ring-1 ring-emerald-200/70">
                <PackageCheck className="h-3.5 w-3.5 text-emerald-700" />
                {inStockCount} sẵn sàng giao
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 px-3.5 py-1.5 text-xs font-semibold text-rose-800 ring-1 ring-rose-200/70">
                <Leaf className="h-3.5 w-3.5 text-rose-600" />
                {LOTUS_CATEGORIES.length} dòng sản phẩm
              </span>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={scrollToGallery}
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-900 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-800 active:scale-[0.99]"
              >
                <span>Xem toàn bộ sản phẩm</span>
                <ArrowRight className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={() => onNavigateTab('ecosystem')}
                className="inline-flex items-center gap-2 rounded-xl border border-stone-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition hover:border-emerald-300 hover:bg-emerald-50/40"
              >
                <Orbit className="h-4 w-4 text-emerald-700" />
                <span>Hệ sinh thái Sen</span>
              </button>

              <button
                type="button"
                onClick={() => onNavigateTab('gift-service')}
                className="inline-flex items-center gap-2 rounded-xl border border-stone-200 bg-stone-50 px-4 py-3 text-sm font-semibold text-slate-700 transition hover:border-rose-300 hover:bg-rose-50/50"
              >
                <Gift className="h-4 w-4 text-rose-500" />
                <span>Đặt Set Quà</span>
              </button>
            </div>
          </div>

          {/* Right Interactive Spotlight Card */}
          <div className="lg:col-span-5">
            {loading ? (
              <div className="h-[340px] animate-pulse rounded-3xl border border-stone-200 bg-stone-100 p-5" />
            ) : activeSpotlight ? (
              <div className="rounded-3xl border border-stone-200/90 bg-stone-50/90 p-4 shadow-sm">
                <div className="relative aspect-[16/10] overflow-hidden rounded-2xl bg-white">
                  <img
                    src={activeSpotlight.imageUrl || FALLBACK_PRODUCT_IMAGE}
                    alt={activeSpotlight.name}
                    onError={(e) => {
                      const img = e.currentTarget;
                      if (img.src !== FALLBACK_PRODUCT_IMAGE) {
                        img.src = FALLBACK_PRODUCT_IMAGE;
                      }
                    }}
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute left-3 top-3 flex items-center gap-1.5">
                    <span className="rounded-lg bg-white/95 px-2.5 py-1 text-[11px] font-semibold text-emerald-900 shadow-sm">
                      {activeSpotlight.category}
                    </span>
                  </div>
                  <div className="absolute bottom-3 right-3 rounded-xl bg-slate-950/80 px-3 py-1.5 text-sm font-bold text-white backdrop-blur-sm">
                    {formatVND(activeSpotlight.price)}
                  </div>
                </div>

                <div className="mt-3.5 px-1">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-800">
                    Tiêu điểm hôm nay
                  </p>
                  <h2 className="mt-0.5 line-clamp-1 font-display text-lg font-bold text-slate-900">
                    {activeSpotlight.name}
                  </h2>
                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-600">
                    {activeSpotlight.description ||
                      getCategoryEditorialMeta(activeSpotlight.category).highlight}
                  </p>

                  <div className="mt-3.5 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setDetailProduct(activeSpotlight)}
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-stone-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:border-emerald-300 hover:text-emerald-900"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      <span>Xem chi tiết</span>
                    </button>
                    <button
                      type="button"
                      disabled={
                        activeSpotlight.stock <= 0 ||
                        (cartQuantityMap.get(activeSpotlight.id) ?? 0) >= activeSpotlight.stock
                      }
                      onClick={() => onAddToCart(activeSpotlight, 1)}
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-emerald-900 px-3 py-2 text-xs font-semibold text-white transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:bg-stone-200 disabled:text-slate-400"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>
                        {activeSpotlight.stock <= 0 ? 'Hết hàng' : 'Thêm vào giỏ'}
                      </span>
                    </button>
                  </div>
                </div>

                {spotlightCandidates.length > 1 && (
                  <div className="mt-3 flex items-center gap-2 border-t border-stone-200/80 pt-3">
                    {spotlightCandidates.map((candidate) => {
                      const active = candidate.id === activeSpotlight.id;
                      return (
                        <button
                          key={candidate.id}
                          type="button"
                          onClick={() => setSpotlightId(candidate.id)}
                          aria-label={`Chọn tiêu điểm ${candidate.name}`}
                          className={`group flex min-w-0 flex-1 items-center gap-2 rounded-xl border p-1.5 text-left transition ${
                            active
                              ? 'border-emerald-700 bg-white shadow-sm'
                              : 'border-transparent bg-white/60 hover:border-stone-300 hover:bg-white'
                          }`}
                        >
                          <img
                            src={candidate.imageUrl || FALLBACK_PRODUCT_IMAGE}
                            alt={candidate.name}
                            onError={(e) => {
                              const img = e.currentTarget;
                              if (img.src !== FALLBACK_PRODUCT_IMAGE) {
                                img.src = FALLBACK_PRODUCT_IMAGE;
                              }
                            }}
                            className="h-8 w-8 shrink-0 rounded-lg object-cover"
                          />
                          <span className="hidden truncate text-[11px] font-semibold text-slate-700 sm:block">
                            {candidate.name}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            ) : (
              <div className="flex h-[260px] flex-col items-center justify-center rounded-3xl border border-dashed border-stone-300 bg-stone-50 p-6 text-center">
                <Flower2 className="h-10 w-10 text-emerald-700/60" />
                <p className="mt-3 text-sm font-bold text-slate-800">
                  Danh mục sản phẩm đang chờ cập nhật
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Dữ liệu sản phẩm sẽ hiển thị ngay khi kết nối hệ thống cửa hàng.
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 2. Active Ambassador Context Strip */}
      {selectedAmbassador && (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-rose-200 bg-gradient-to-r from-rose-50 via-white to-emerald-50 p-4 shadow-sm">
          <div className="flex items-center gap-3.5">
            <img
              src={selectedAmbassador.avatarUrl}
              alt={selectedAmbassador.name}
              className="h-12 w-12 rounded-full object-cover ring-2 ring-rose-300"
            />
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 rounded-full bg-rose-600 px-2.5 py-0.5 text-[11px] font-bold text-white">
                  <Award className="h-3 w-3" />
                  Đang mua qua Đại sứ {selectedAmbassador.code}
                </span>
                <span className="text-xs font-semibold text-emerald-800">
                  Ưu đãi đối tác -{selectedAmbassador.partnerDiscountRate}% tự động áp dụng trong Giỏ hàng
                </span>
              </div>
              <p className="mt-1 text-sm font-bold text-slate-900">{selectedAmbassador.name}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onToggleAmbassadorCurated(!onlyAmbassadorCurated)}
              className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                onlyAmbassadorCurated
                  ? 'bg-emerald-900 text-white'
                  : 'border border-emerald-300 bg-white text-emerald-900 hover:bg-emerald-50'
              }`}
            >
              {onlyAmbassadorCurated
                ? `Đang lọc ${selectedAmbassador.curatedProductIds.length} SP Đại sứ chọn`
                : 'Chỉ xem SP Đại sứ tuyển chọn'}
            </button>
            <button
              type="button"
              onClick={onClearAmbassador}
              className="rounded-xl border border-stone-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-stone-100"
            >
              Bỏ chọn Đại sứ
            </button>
          </div>
        </div>
      )}

      {/* 3. Filter & Toolbar Panel */}
      <section id="products-gallery" className="scroll-mt-24 space-y-6">
        <div className="rounded-2xl border border-stone-200/90 bg-white p-4 shadow-sm sm:p-5">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
            <div>
              <h2 className="font-display text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                Danh mục Sản phẩm Sen
              </h2>
              <p className="mt-0.5 text-xs text-slate-500 sm:text-sm">
                Hiển thị {filteredProducts.length} / {products.length} sản phẩm
              </p>
            </div>

            {/* Search, Sort, Stock toggle, View toggle */}
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="relative min-w-[220px] flex-1 sm:w-64 sm:flex-initial">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => onSearchChange(e.target.value)}
                  placeholder="Tìm tên sản phẩm, hương vị..."
                  className="w-full rounded-xl border border-stone-200 bg-stone-50/70 py-2 pl-10 pr-8 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-emerald-700 focus:bg-white focus:ring-4 focus:ring-emerald-700/10"
                />
                {search && (
                  <button
                    type="button"
                    onClick={() => onSearchChange('')}
                    aria-label="Xóa từ khóa tìm kiếm"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 hover:bg-stone-200/60 hover:text-slate-700"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              <div className="relative">
                <ArrowUpDown className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <select
                  value={effectiveSort}
                  onChange={(e) => handleSortSelect(e.target.value as LocalSortOption)}
                  aria-label="Sắp xếp sản phẩm"
                  className="appearance-none rounded-xl border border-stone-200 bg-stone-50/70 py-2 pl-9 pr-8 text-sm font-medium text-slate-700 outline-none transition focus:border-emerald-700 focus:bg-white"
                >
                  <option value="default">Mặc định</option>
                  <option value="price_asc">Giá: Thấp đến Cao</option>
                  <option value="price_desc">Giá: Cao đến Thấp</option>
                  <option value="stock_desc">Tồn kho nhiều nhất</option>
                </select>
              </div>

              <button
                type="button"
                onClick={() => setOnlyInStock((prev) => !prev)}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition sm:text-sm ${
                  onlyInStock
                    ? 'border-emerald-800 bg-emerald-900 text-white'
                    : 'border-stone-200 bg-stone-50/70 text-slate-700 hover:border-emerald-300'
                }`}
              >
                <CheckCircle2 className="h-4 w-4" />
                <span>Còn hàng</span>
              </button>

              <div className="inline-flex items-center rounded-xl border border-stone-200 bg-stone-100 p-1">
                <button
                  type="button"
                  onClick={() => setViewMode('grid')}
                  aria-label="Hiển thị dạng lưới"
                  className={`rounded-lg p-1.5 transition ${
                    viewMode === 'grid'
                      ? 'bg-white text-emerald-900 shadow-sm'
                      : 'text-slate-500 hover:text-slate-900'
                  }`}
                >
                  <LayoutGrid className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('list')}
                  aria-label="Hiển thị dạng danh sách"
                  className={`rounded-lg p-1.5 transition ${
                    viewMode === 'list'
                      ? 'bg-white text-emerald-900 shadow-sm'
                      : 'text-slate-500 hover:text-slate-900'
                  }`}
                >
                  <List className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Category Pill Bar with Real Dynamic Counts */}
          <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-stone-100 pt-4">
            {CATEGORIES.map((cat) => {
              const active = category === cat;
              const count =
                cat === 'Tất cả' ? products.length : (categoryCounts.get(cat) ?? 0);
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => onCategoryChange(cat)}
                  className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition sm:text-sm ${
                    active
                      ? 'bg-emerald-900 text-white shadow-sm'
                      : 'border border-stone-200 bg-stone-50 text-slate-600 hover:border-emerald-300 hover:bg-white hover:text-emerald-900'
                  }`}
                >
                  <span>{cat}</span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                      active ? 'bg-white/20 text-white' : 'bg-white text-slate-500'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 4. Product Gallery */}
        {loading ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 8 }).map((_, idx) => (
              <div
                key={idx}
                className="h-80 animate-pulse rounded-2xl border border-stone-200 bg-white p-4"
              >
                <div className="h-44 rounded-xl bg-stone-100" />
                <div className="mt-4 h-4 w-3/4 rounded bg-stone-100" />
                <div className="mt-2 h-3 w-1/2 rounded bg-stone-100" />
                <div className="mt-6 h-9 rounded-xl bg-stone-100" />
              </div>
            ))}
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-stone-300 bg-white px-6 py-14 text-center">
            <PackageSearch className="h-12 w-12 text-stone-300" />
            <h3 className="mt-3 font-display text-lg font-bold text-slate-900">
              Không tìm thấy sản phẩm Sen phù hợp
            </h3>
            <p className="mt-1 max-w-md text-sm text-slate-500">
              Thử thay đổi từ khóa tìm kiếm, tắt bộ lọc tồn kho hoặc chuyển sang danh mục khác.
            </p>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="mt-4 rounded-xl bg-emerald-900 px-4 py-2 text-xs font-semibold text-white transition hover:bg-emerald-800"
              >
                Đặt lại bộ lọc
              </button>
            )}
          </div>
        ) : viewMode === 'grid' ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {filteredProducts.map((product) => {
              const cartQty = cartQuantityMap.get(product.id) ?? 0;
              const isOutOfStock = product.stock <= 0;
              const reachedMaxStock = !isOutOfStock && cartQty >= product.stock;
              const isCurated =
                selectedAmbassador?.curatedProductIds.includes(product.id) ?? false;

              return (
                <article
                  key={product.id}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-stone-200/90 bg-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-emerald-300 hover:shadow-lg hover:shadow-emerald-950/5"
                >
                  <div className="relative aspect-[4/3] overflow-hidden bg-stone-100">
                    <button
                      type="button"
                      onClick={() => setDetailProduct(product)}
                      className="block h-full w-full text-left"
                      aria-label={`Xem chi tiết ${product.name}`}
                    >
                      <img
                        src={product.imageUrl || FALLBACK_PRODUCT_IMAGE}
                        alt={product.name}
                        loading="lazy"
                        onError={(e) => {
                          const img = e.currentTarget;
                          if (img.src !== FALLBACK_PRODUCT_IMAGE) {
                            img.src = FALLBACK_PRODUCT_IMAGE;
                          }
                        }}
                        className={`h-full w-full object-cover transition-transform duration-500 group-hover:scale-105 ${
                          isOutOfStock ? 'grayscale opacity-75' : ''
                        }`}
                      />
                    </button>

                    <div className="pointer-events-none absolute left-3 top-3 flex flex-col items-start gap-1.5">
                      <span className="rounded-lg bg-white/95 px-2.5 py-1 text-[11px] font-semibold text-emerald-900 shadow-sm backdrop-blur-sm">
                        {product.category}
                      </span>
                      {isCurated && (
                        <span className="inline-flex items-center gap-1 rounded-lg bg-rose-600/95 px-2 py-0.5 text-[10px] font-bold text-white shadow-sm">
                          <Award className="h-3 w-3" />
                          Đại sứ khuyên dùng
                        </span>
                      )}
                    </div>

                    <div className="pointer-events-none absolute right-3 top-3">
                      {isOutOfStock ? (
                        <span className="inline-flex items-center rounded-lg bg-rose-600 px-2.5 py-1 text-[11px] font-bold uppercase text-white shadow-sm">
                          Hết hàng
                        </span>
                      ) : product.stock < 5 ? (
                        <span className="inline-flex items-center rounded-lg bg-amber-500 px-2.5 py-1 text-[11px] font-bold text-white shadow-sm">
                          Chỉ còn {product.stock}
                        </span>
                      ) : null}
                    </div>
                  </div>

                  <div className="flex flex-1 flex-col p-4">
                    <h3 className="line-clamp-2 font-display text-base font-bold leading-snug text-slate-900">
                      {product.name}
                    </h3>

                    {product.description && (
                      <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-500">
                        {product.description}
                      </p>
                    )}

                    <div className="mt-auto pt-4">
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="font-display text-lg font-bold text-emerald-900">
                          {formatVND(product.price)}
                        </span>
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500">
                          <PackageCheck className="h-3.5 w-3.5 text-emerald-600" />
                          <span>Tồn kho: {product.stock}</span>
                        </span>
                      </div>

                      <div className="mt-3.5 flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setDetailProduct(product)}
                          className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-stone-200 bg-stone-50 px-3 py-2.5 text-xs font-semibold text-slate-700 transition hover:border-emerald-300 hover:bg-white hover:text-emerald-900"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          <span>Chi tiết</span>
                        </button>

                        <button
                          type="button"
                          disabled={isOutOfStock || reachedMaxStock}
                          onClick={() => onAddToCart(product, 1)}
                          className={`flex flex-1 items-center justify-center gap-1.5 rounded-xl px-3 py-2.5 text-xs font-semibold transition ${
                            isOutOfStock
                              ? 'cursor-not-allowed bg-stone-100 text-slate-400'
                              : reachedMaxStock
                              ? 'cursor-not-allowed bg-amber-50 text-amber-700 ring-1 ring-amber-200'
                              : 'bg-emerald-900 text-white shadow-sm hover:bg-emerald-800 active:scale-[0.98]'
                          }`}
                        >
                          {isOutOfStock ? (
                            <span>Tạm hết</span>
                          ) : reachedMaxStock ? (
                            <span>Tối đa ({cartQty})</span>
                          ) : (
                            <>
                              <ShoppingBag className="h-3.5 w-3.5" />
                              <span>Thêm giỏ</span>
                              {cartQty > 0 && (
                                <span className="inline-flex items-center rounded-full bg-white/20 px-1.5 py-0.5 text-[10px] font-bold">
                                  +{cartQty}
                                </span>
                              )}
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="space-y-4">
            {filteredProducts.map((product) => {
              const cartQty = cartQuantityMap.get(product.id) ?? 0;
              const isOutOfStock = product.stock <= 0;
              const reachedMaxStock = !isOutOfStock && cartQty >= product.stock;
              const isCurated =
                selectedAmbassador?.curatedProductIds.includes(product.id) ?? false;
              const editorial = getCategoryEditorialMeta(product.category);

              return (
                <article
                  key={product.id}
                  className="flex flex-col gap-5 rounded-3xl border border-stone-200/90 bg-white p-4 shadow-sm transition hover:border-emerald-300 sm:flex-row sm:items-center sm:p-5"
                >
                  <button
                    type="button"
                    onClick={() => setDetailProduct(product)}
                    className="relative aspect-[4/3] w-full shrink-0 overflow-hidden rounded-2xl bg-stone-100 sm:w-52"
                  >
                    <img
                      src={product.imageUrl || FALLBACK_PRODUCT_IMAGE}
                      alt={product.name}
                      loading="lazy"
                      onError={(e) => {
                        const img = e.currentTarget;
                        if (img.src !== FALLBACK_PRODUCT_IMAGE) {
                          img.src = FALLBACK_PRODUCT_IMAGE;
                        }
                      }}
                      className={`h-full w-full object-cover transition duration-500 hover:scale-105 ${
                        isOutOfStock ? 'grayscale opacity-75' : ''
                      }`}
                    />
                  </button>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-900">
                        {product.category}
                      </span>
                      {isCurated && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-rose-600 px-2.5 py-0.5 text-[11px] font-bold text-white">
                          <Award className="h-3 w-3" />
                          Đại sứ khuyên dùng
                        </span>
                      )}
                      {isOutOfStock ? (
                        <span className="rounded-full bg-rose-100 px-2.5 py-0.5 text-[11px] font-bold text-rose-700">
                          Hết hàng
                        </span>
                      ) : (
                        <span className="text-xs font-medium text-slate-500">
                          Tồn kho: {product.stock}
                        </span>
                      )}
                    </div>

                    <h3 className="mt-2 font-display text-lg font-bold text-slate-900 sm:text-xl">
                      {product.name}
                    </h3>

                    <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                      {product.description || editorial.highlight}
                    </p>

                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {editorial.notes.map((note) => (
                        <span
                          key={note}
                          className="rounded-full bg-stone-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-600"
                        >
                          {note}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-row items-center justify-between gap-3 border-t border-stone-100 pt-4 sm:w-52 sm:flex-col sm:items-end sm:border-l sm:border-t-0 sm:pl-5 sm:pt-0">
                    <div className="sm:text-right">
                      <p className="text-xs text-slate-500">Giá bán</p>
                      <p className="font-display text-xl font-bold text-emerald-900">
                        {formatVND(product.price)}
                      </p>
                    </div>

                    <div className="flex w-full max-w-[230px] flex-col gap-2 sm:max-w-none">
                      <button
                        type="button"
                        disabled={isOutOfStock || reachedMaxStock}
                        onClick={() => onAddToCart(product, 1)}
                        className={`flex w-full items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-semibold transition ${
                          isOutOfStock
                            ? 'cursor-not-allowed bg-stone-100 text-slate-400'
                            : reachedMaxStock
                            ? 'cursor-not-allowed bg-amber-50 text-amber-700 ring-1 ring-amber-200'
                            : 'bg-emerald-900 text-white hover:bg-emerald-800'
                        }`}
                      >
                        <ShoppingBag className="h-3.5 w-3.5" />
                        <span>
                          {isOutOfStock
                            ? 'Tạm hết hàng'
                            : reachedMaxStock
                            ? `Đạt giới hạn (${cartQty})`
                            : cartQty > 0
                            ? `Thêm vào giỏ (+${cartQty})`
                            : 'Thêm vào giỏ'}
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setDetailProduct(product)}
                        className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-stone-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition hover:border-emerald-300 hover:text-emerald-900"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        <span>Xem chi tiết</span>
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* 5. Botanical Ritual & Line Guide Bento */}
      <section className="space-y-5">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-emerald-800">
              Cẩm nang thưởng thức
            </p>
            <h2 className="mt-1 font-display text-2xl font-bold tracking-tight text-slate-900">
              Ba Dòng Sản Phẩm Chủ Đạo Từ Sen
            </h2>
          </div>
          <p className="text-xs text-slate-500 sm:text-sm">
            Chọn nhanh từng dòng để lọc danh mục sản phẩm tương ứng
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          {BOTANICAL_RITUALS.map((ritual) => {
            const isDark = ritual.accentClass.includes('text-white');
            const count = categoryCounts.get(ritual.category) ?? 0;

            return (
              <article
                key={ritual.category}
                className={`flex flex-col justify-between rounded-3xl bg-gradient-to-br p-6 shadow-sm transition hover:-translate-y-0.5 ${ritual.accentClass}`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`rounded-full px-3 py-1 text-[11px] font-bold ${
                        isDark
                          ? 'bg-white/15 text-emerald-100'
                          : 'bg-white text-slate-700 ring-1 ring-stone-200/80'
                      }`}
                    >
                      {ritual.originLabel}
                    </span>
                    <span
                      className={`font-display text-2xl font-bold ${
                        isDark ? 'text-emerald-200/80' : 'text-slate-400'
                      }`}
                    >
                      {ritual.stepIndex}
                    </span>
                  </div>

                  <h3 className="mt-4 font-display text-xl font-bold">{ritual.title}</h3>
                  <p
                    className={`mt-2 text-xs leading-relaxed sm:text-sm ${
                      isDark ? 'text-emerald-100/90' : 'text-slate-600'
                    }`}
                  >
                    {ritual.subtitle}
                  </p>
                </div>

                <div className="mt-6 space-y-3 pt-4">
                  <div
                    className={`flex items-center justify-between rounded-2xl px-3.5 py-2.5 text-xs ${
                      isDark
                        ? 'bg-white/10 text-emerald-50'
                        : 'bg-white/80 text-slate-700 ring-1 ring-stone-200/70'
                    }`}
                  >
                    <span className="font-medium">{ritual.pairingTip}</span>
                    <span className="font-bold">{count} SP</span>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      onCategoryChange(ritual.category);
                      scrollToGallery();
                    }}
                    className={`flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition ${
                      isDark
                        ? 'bg-rose-500 text-white hover:bg-rose-400'
                        : 'bg-emerald-900 text-white hover:bg-emerald-800'
                    }`}
                  >
                    <span>Khám phá {ritual.category}</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* 6. Cross-Navigation Banner */}
      <section className="rounded-[28px] border border-emerald-900/10 bg-gradient-to-r from-emerald-950 via-emerald-900 to-teal-900 p-6 text-white shadow-md sm:p-8">
        <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-rose-200">
              <Orbit className="h-3.5 w-3.5" />
              Kết nối đồng bộ cùng mạng lưới Đại sứ &amp; Quà tặng
            </span>
            <h2 className="mt-3 font-display text-2xl font-bold tracking-tight sm:text-3xl">
              Cần đặt số lượng lớn hoặc khám phá hành trình thương hiệu Sen?
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-emerald-100/90">
              Tìm hiểu cách các dòng sản phẩm Sen kết nối với đại sứ cộng đồng và dịch vụ chế tác hộp
              quà theo yêu cầu cho sự kiện của bạn.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onNavigateTab('ecosystem')}
              className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-emerald-950 shadow-sm transition hover:bg-emerald-50"
            >
              <Orbit className="h-4 w-4 text-emerald-700" />
              <span>Xem Hệ sinh thái</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigateTab('gift-service')}
              className="inline-flex items-center gap-2 rounded-xl bg-rose-500 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-rose-400"
            >
              <Gift className="h-4 w-4" />
              <span>Đặt Set Quà Thiết Kế Riêng</span>
            </button>
          </div>
        </div>
      </section>

      <ProductDetailModal
        product={detailProduct}
        relatedProducts={relatedProducts}
        vouchers={vouchers}
        selectedAmbassador={selectedAmbassador}
        cartQuantity={detailProduct ? (cartQuantityMap.get(detailProduct.id) ?? 0) : 0}
        onClose={() => setDetailProduct(null)}
        onSelectProduct={(next) => setDetailProduct(next)}
        onAddToCart={onAddToCart}
      />
    </div>
  );
};
