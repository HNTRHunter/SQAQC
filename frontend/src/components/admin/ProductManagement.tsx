import React, { useMemo, useState } from 'react';
import { Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { api } from '../../api/client';
import { Product, ProductPayload } from '../../types';
import { FALLBACK_PRODUCT_IMAGE, formatVND } from '../../utils/format';
import { ConfirmModal } from '../ConfirmModal';
import { ProductFormModal } from './ProductFormModal';

interface ProductManagementProps {
  products: Product[];
  loading: boolean;
  onChanged: () => Promise<void> | void;
  notify: (
    type: 'success' | 'error' | 'warning' | 'info',
    title: string,
    description?: string
  ) => void;
}

export const ProductManagement: React.FC<ProductManagementProps> = ({
  products,
  loading,
  onChanged,
  notify,
}) => {
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<'create' | 'edit'>('create');
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);
  const [deleting, setDeleting] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return products;
    return products.filter(
      (p) => p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q)
    );
  }, [products, search]);

  const openCreateModal = () => {
    setModalMode('create');
    setEditingProduct(null);
    setModalOpen(true);
  };

  const openEditModal = (product: Product) => {
    setModalMode('edit');
    setEditingProduct(product);
    setModalOpen(true);
  };

  const handleSaveProduct = async (payload: ProductPayload) => {
    setSaving(true);
    try {
      if (modalMode === 'create') {
        const created = await api.createProduct(payload);
        notify('success', 'Đã thêm sản phẩm mới', created.name);
      } else if (editingProduct) {
        const updated = await api.updateProduct(editingProduct.id, payload);
        notify('success', 'Đã cập nhật sản phẩm', updated.name);
      }
      setModalOpen(false);
      await onChanged();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Không thể lưu sản phẩm';
      notify('error', 'Lỗi thao tác', msg);
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.deleteProduct(deleteTarget.id);
      notify('success', 'Đã xóa sản phẩm', deleteTarget.name);
      setDeleteTarget(null);
      await onChanged();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Không thể xóa sản phẩm';
      notify('error', 'Xóa thất bại', msg);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Header Toolbar */}
      <div className="flex flex-col justify-between gap-4 rounded-[26px] bg-[#f7f7f9] p-5 sm:flex-row sm:items-center sm:p-6">
        <div>
          <h2 className="font-display text-xl font-normal tracking-[-0.5px] text-[#14121a]">
            Quản lý Sản phẩm Sen &amp; Tồn kho MariaDB
          </h2>
          <p className="text-xs text-[#6f6d78]">
            Tổng cộng {products.length} mã sản phẩm đang được quản lý
          </p>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative sm:w-64">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6f6d78]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Tìm sản phẩm, danh mục..."
              className="w-full rounded-[13px] border border-[#e2e1e8] bg-white py-2.5 pl-10 pr-3.5 text-sm text-[#14121a] outline-none transition focus:border-[#5e27f7]"
            />
          </div>

          <button type="button" onClick={openCreateModal} className="btn-violet !py-2.5 !px-4">
            <Plus className="h-4 w-4" />
            <span>Thêm sản phẩm mới</span>
          </button>
        </div>
      </div>

      {/* Product Table */}
      <div className="overflow-hidden rounded-[26px] bg-white ring-1 ring-[#ecebf0]">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#ecebf0] bg-[#f7f7f9] text-xs font-medium uppercase tracking-wider text-[#6f6d78]">
                <th className="px-5 py-3.5">Sản phẩm</th>
                <th className="px-4 py-3.5">Danh mục</th>
                <th className="px-4 py-3.5 text-right">Giá bán</th>
                <th className="px-4 py-3.5 text-center">Tồn kho</th>
                <th className="px-4 py-3.5 text-center">Trạng thái</th>
                <th className="px-5 py-3.5 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ecebf0]">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-5 py-10 text-center text-sm text-[#6f6d78]">
                    Đang tải danh sách sản phẩm...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-10 text-center text-sm text-[#6f6d78]">
                    Không có sản phẩm nào phù hợp.
                  </td>
                </tr>
              ) : (
                filtered.map((product) => (
                  <tr key={product.id} className="transition hover:bg-[#f7f7f9]/70">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <img
                          src={product.imageUrl || FALLBACK_PRODUCT_IMAGE}
                          alt={product.name}
                          onError={(e) => {
                            if (e.currentTarget.src !== FALLBACK_PRODUCT_IMAGE) {
                              e.currentTarget.src = FALLBACK_PRODUCT_IMAGE;
                            }
                          }}
                          className="h-11 w-11 shrink-0 rounded-xl bg-[#f7f7f9] object-cover"
                        />
                        <div className="min-w-0">
                          <p className="font-medium text-[#14121a]">{product.name}</p>
                          <p className="text-xs text-[#9e9ca8]">ID #{product.id}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <span className="inline-flex rounded-full bg-[#f3eeff] px-3 py-1 text-xs font-medium text-[#5e27f7]">
                        {product.category}
                      </span>
                    </td>
                    <td
                      className={`px-4 py-3.5 text-right font-display font-medium ${
                        product.price <= 0 ? 'text-[#c81e68]' : 'text-[#14121a]'
                      }`}
                    >
                      {formatVND(product.price)}
                    </td>
                    <td className="px-4 py-3.5 text-center font-mono font-semibold text-[#14121a]">
                      {product.stock}
                    </td>
                    <td className="px-4 py-3.5 text-center">
                      {product.stock === 0 ? (
                        <span className="inline-flex rounded-full bg-[#ffeef5] px-2.5 py-0.5 text-xs font-medium text-[#c81e68]">
                          Hết hàng
                        </span>
                      ) : product.stock < 5 ? (
                        <span className="inline-flex rounded-full bg-[#fff8db] px-2.5 py-0.5 text-xs font-medium text-[#8a6100]">
                          Sắp hết
                        </span>
                      ) : (
                        <span className="inline-flex rounded-full bg-[#e9fbf2] px-2.5 py-0.5 text-xs font-medium text-[#0d7a4b]">
                          Còn hàng
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEditModal(product)}
                          className="inline-flex items-center gap-1 rounded-[10px] border border-[#e2e1e8] bg-white px-2.5 py-1.5 text-xs font-medium text-[#14121a] transition hover:border-[#5e27f7] hover:text-[#5e27f7]"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                          <span>Sửa</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(product)}
                          className="inline-flex items-center gap-1 rounded-[10px] border border-[#e2e1e8] bg-white px-2.5 py-1.5 text-xs font-medium text-[#c81e68] transition hover:border-[#fbc7de] hover:bg-[#ffeef5]"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          <span>Xóa</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <ProductFormModal
        open={modalOpen}
        mode={modalMode}
        initialProduct={editingProduct}
        submitting={saving}
        onClose={() => setModalOpen(false)}
        onSubmit={handleSaveProduct}
      />

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title={`Xóa sản phẩm "${deleteTarget?.name ?? ''}"?`}
        description="Sản phẩm sẽ bị xóa khỏi danh mục bán hàng trên cơ sở dữ liệu. Các đơn hàng lịch sử trước đó vẫn được giữ nguyên thông tin."
        confirmText="Xóa sản phẩm"
        cancelText="Hủy"
        variant="danger"
        isLoading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};
