import React, { useEffect, useState } from 'react';
import {
  Award,
  CheckCircle2,
  Leaf,
  Minus,
  PackageCheck,
  Plus,
  ShoppingBag,
  Sparkles,
  Tag,
  X,
} from 'lucide-react';
import { getCategoryEditorialMeta } from '../../data/pagesContent';
import { Ambassador, Product, Voucher } from '../../types';
import { FALLBACK_PRODUCT_IMAGE, formatVND } from '../../utils/format';

interface ProductDetailModalProps {
  product: Product | null;
  relatedProducts: Product[];
  vouchers: Voucher[];
  selectedAmbassador: Ambassador | null;
  cartQuantity: number;
  onClose: () => void;
  onSelectProduct: (product: Product) => void;
  onAddToCart: (product: Product, quantity?: number) => void;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  product,
  relatedProducts,
  vouchers,
  selectedAmbassador,
  cartQuantity,
  onClose,
  onSelectProduct,
  onAddToCart,
}) => {
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    setQuantity(1);
  }, [product?.id]);

  useEffect(() => {
    if (!product) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [product, onClose]);

  if (!product) return null;

  const isOutOfStock = product.stock <= 0;
  const remainingAddable = Math.max(0, product.stock - cartQuantity);
  const reachedMaxStock = !isOutOfStock && remainingAddable <= 0;
  const maxStepQty = Math.max(1, remainingAddable);
  const effectiveQty = Math.min(quantity, maxStepQty);

  const editorial = getCategoryEditorialMeta(product.category);
  const activeVouchers = vouchers.filter((v) => v.active);
  const isCuratedByAmbassador =
    selectedAmbassador?.curatedProductIds.includes(product.id) ?? false;

  const handleConfirmAdd = () => {
    if (isOutOfStock || reachedMaxStock) return;
    onAddToCart(product, effectiveQty);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-3 backdrop-blur-sm sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-detail-title"
      onClick={onClose}
    >
      <div
        className="relative max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-[28px] bg-white shadow-2xl ring-1 ring-slate-900/10"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Đóng chi tiết sản phẩm"
          className="absolute right-4 top-4 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-slate-600 shadow-sm ring-1 ring-stone-200 backdrop-blur transition hover:bg-stone-100 hover:text-slate-900"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="grid gap-6 p-5 sm:p-8 md:grid-cols-12">
          {/* Left column: Visual + Botanical profile */}
          <div className="space-y-4 md:col-span-5">
            <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-stone-100 ring-1 ring-stone-200/80">
              <img
                src={product.imageUrl || FALLBACK_PRODUCT_IMAGE}
                alt={product.name}
                onError={(e) => {
                  const img = e.currentTarget;
                  if (img.src !== FALLBACK_PRODUCT_IMAGE) {
                    img.src = FALLBACK_PRODUCT_IMAGE;
                  }
                }}
                className={`h-full w-full object-cover ${
                  isOutOfStock ? 'grayscale opacity-75' : ''
                }`}
              />
              <div className="absolute left-3 top-3 flex flex-col gap-1.5">
                <span className="rounded-lg bg-white/95 px-2.5 py-1 text-[11px] font-semibold text-emerald-900 shadow-sm">
                  {product.category}
                </span>
                {isCuratedByAmbassador && (
                  <span className="inline-flex items-center gap-1 rounded-lg bg-rose-600 px-2.5 py-1 text-[11px] font-bold text-white shadow-sm">
                    <Award className="h-3 w-3" />
                    Đại sứ khuyên dùng
                  </span>
                )}
              </div>
              <div className="absolute right-3 top-3">
                {isOutOfStock ? (
                  <span className="rounded-lg bg-rose-600 px-2.5 py-1 text-[11px] font-bold uppercase text-white shadow-sm">
                    Hết hàng
                  </span>
                ) : product.stock < 5 ? (
                  <span className="rounded-lg bg-amber-500 px-2.5 py-1 text-[11px] font-bold text-white shadow-sm">
                    Chỉ còn {product.stock}
                  </span>
                ) : null}
              </div>
            </div>

            <div className="rounded-2xl border border-emerald-900/10 bg-emerald-50/50 p-4">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-900">
                <Leaf className="h-3.5 w-3.5 text-emerald-700" />
                <span>Hồ sơ hương vị &amp; nguồn gốc</span>
              </div>
              <p className="mt-1.5 text-xs font-medium text-slate-600">{editorial.origin}</p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {editorial.notes.map((note) => (
                  <span
                    key={note}
                    className="rounded-full bg-white px-2.5 py-1 text-[11px] font-semibold text-emerald-900 ring-1 ring-emerald-200/80"
                  >
                    {note}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Right column: Details, Vouchers, Add to cart */}
          <div className="flex flex-col md:col-span-7">
            <div className="inline-flex w-fit items-center gap-1.5 rounded-full bg-stone-100 px-3 py-1 text-[11px] font-semibold text-slate-700">
              <Sparkles className="h-3.5 w-3.5 text-rose-500" />
              <span>{editorial.badge}</span>
            </div>

            <h2
              id="product-detail-title"
              className="mt-3 pr-10 font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl"
            >
              {product.name}
            </h2>

            <div className="mt-3 flex flex-wrap items-center gap-4">
              <span className="font-display text-2xl font-bold text-emerald-900 sm:text-3xl">
                {formatVND(product.price)}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-stone-100 px-3 py-1 text-xs font-semibold text-slate-600">
                <PackageCheck className="h-3.5 w-3.5 text-emerald-600" />
                {isOutOfStock ? 'Tạm hết hàng' : `Còn ${product.stock} sản phẩm`}
              </span>
              {cartQuantity > 0 && (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-900">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Đang có {cartQuantity} trong giỏ
                </span>
              )}
            </div>

            <p className="mt-4 text-sm leading-relaxed text-slate-600">
              {product.description || editorial.highlight}
            </p>

            <div className="mt-4 rounded-2xl border border-stone-200 bg-stone-50/80 p-3.5">
              <p className="text-xs font-bold text-slate-800">Gợi ý sử dụng &amp; bảo quản</p>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">{editorial.ritual}</p>
            </div>

            {(selectedAmbassador || activeVouchers.length > 0) && (
              <div className="mt-4 space-y-2">
                {selectedAmbassador && (
                  <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-900">
                    <Award className="h-4 w-4 shrink-0 text-rose-600" />
                    <span>
                      Đang áp dụng ưu đãi đối tác <strong>-{selectedAmbassador.partnerDiscountRate}%</strong>{' '}
                      qua mã Đại sứ <strong>{selectedAmbassador.code}</strong>
                    </span>
                  </div>
                )}

                {activeVouchers.length > 0 && (
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500">
                      <Tag className="h-3.5 w-3.5 text-emerald-700" />
                      Ưu đãi khả dụng:
                    </span>
                    {activeVouchers.map((voucher) => (
                      <span
                        key={voucher.id}
                        title={voucher.description}
                        className="rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-900"
                      >
                        {voucher.code}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Quantity stepper + CTA */}
            <div className="mt-auto pt-6">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <div className="inline-flex items-center justify-between rounded-xl border border-stone-200 bg-stone-50 px-2 py-1.5 sm:w-36">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    disabled={isOutOfStock || reachedMaxStock || effectiveQty <= 1}
                    aria-label="Giảm số lượng"
                    className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-700 transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="min-w-[2rem] text-center text-sm font-bold text-slate-900">
                    {isOutOfStock ? 0 : effectiveQty}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.min(maxStepQty, q + 1))}
                    disabled={isOutOfStock || reachedMaxStock || effectiveQty >= maxStepQty}
                    aria-label="Tăng số lượng"
                    className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-700 transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>

                <button
                  type="button"
                  disabled={isOutOfStock || reachedMaxStock}
                  onClick={handleConfirmAdd}
                  className={`flex flex-1 items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-bold transition ${
                    isOutOfStock
                      ? 'cursor-not-allowed bg-stone-100 text-slate-400'
                      : reachedMaxStock
                      ? 'cursor-not-allowed bg-amber-50 text-amber-700 ring-1 ring-amber-200'
                      : 'bg-emerald-900 text-white shadow-md shadow-emerald-900/15 hover:bg-emerald-800 active:scale-[0.99]'
                  }`}
                >
                  <ShoppingBag className="h-4 w-4" />
                  {isOutOfStock ? (
                    <span>Sản phẩm tạm hết hàng</span>
                  ) : reachedMaxStock ? (
                    <span>Đã đạt giới hạn tồn kho ({cartQuantity})</span>
                  ) : (
                    <span>
                      Thêm {effectiveQty} vào giỏ • {formatVND(product.price * effectiveQty)}
                    </span>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Related products */}
        {relatedProducts.length > 0 && (
          <div className="border-t border-stone-200 bg-stone-50/70 px-5 py-5 sm:px-8">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Sản phẩm cùng dòng {product.category}
            </p>
            <div className="mt-3 grid gap-3 sm:grid-cols-3">
              {relatedProducts.slice(0, 3).map((rel) => (
                <button
                  key={rel.id}
                  type="button"
                  onClick={() => onSelectProduct(rel)}
                  className="flex items-center gap-3 rounded-2xl border border-stone-200 bg-white p-2.5 text-left transition hover:border-emerald-300 hover:shadow-sm"
                >
                  <img
                    src={rel.imageUrl || FALLBACK_PRODUCT_IMAGE}
                    alt={rel.name}
                    onError={(e) => {
                      const img = e.currentTarget;
                      if (img.src !== FALLBACK_PRODUCT_IMAGE) {
                        img.src = FALLBACK_PRODUCT_IMAGE;
                      }
                    }}
                    className="h-12 w-12 shrink-0 rounded-xl object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-bold text-slate-900">{rel.name}</p>
                    <p className="mt-0.5 text-xs font-semibold text-emerald-800">
                      {formatVND(rel.price)}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
