import {
  Ambassador,
  AmbassadorDashboard,
  AuthTokenResponse,
  AuthUser,
  CreateGiftSetRequestPayload,
  CreateOrderPayload,
  DashboardSummary,
  GiftRequestStatus,
  GiftSetRequest,
  LoginPayload,
  Order,
  OrderStatus,
  Product,
  ProductPayload,
  RegisterPayload,
  SeedResetResponse,
  SortOption,
  Voucher,
  VoucherValidateResponse,
} from '../types';

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? '/api';
export const AUTH_TOKEN_KEY = 'lotus_shop_jwt_v2';

export function getStoredToken(): string | null {
  try {
    return sessionStorage.getItem(AUTH_TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setStoredToken(token: string | null): void {
  try {
    if (token) {
      sessionStorage.setItem(AUTH_TOKEN_KEY, token);
    } else {
      sessionStorage.removeItem(AUTH_TOKEN_KEY);
    }
  } catch {
    // ignore storage errors
  }
}

export class ApiError extends Error {
  status: number;
  fieldErrors?: Record<string, string>;

  constructor(message: string, status: number, fieldErrors?: Record<string, string>) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const token = getStoredToken();
  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options?.headers ?? {}),
    },
  });

  const text = await response.text();
  let data: unknown = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = null;
    }
  }

  if (!response.ok) {
    const errObj = (data ?? {}) as {
      message?: string;
      fieldErrors?: Record<string, string>;
    };
    throw new ApiError(
      errObj.message || `Yêu cầu thất bại (HTTP ${response.status})`,
      response.status,
      errObj.fieldErrors
    );
  }

  return data as T;
}

export const api = {
  login(payload: LoginPayload): Promise<AuthTokenResponse> {
    return request<AuthTokenResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  register(payload: RegisterPayload): Promise<AuthTokenResponse> {
    return request<AuthTokenResponse>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  getMe(): Promise<AuthUser> {
    return request<AuthUser>('/auth/me');
  },

  getProducts(params?: { search?: string; category?: string; sort?: SortOption }): Promise<Product[]> {
    const sp = new URLSearchParams();
    if (params?.search) sp.set('search', params.search);
    if (params?.category && params.category !== 'Tất cả') sp.set('category', params.category);
    if (params?.sort && params.sort !== 'default') sp.set('sort', params.sort);
    const qs = sp.toString();
    return request<Product[]>(`/products${qs ? `?${qs}` : ''}`);
  },

  createProduct(payload: ProductPayload): Promise<Product> {
    return request<Product>('/products', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  updateProduct(id: number, payload: ProductPayload): Promise<Product> {
    return request<Product>(`/products/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  },

  deleteProduct(id: number): Promise<{ deleted: boolean; id: number }> {
    return request<{ deleted: boolean; id: number }>(`/products/${id}`, {
      method: 'DELETE',
    });
  },

  getVouchers(): Promise<Voucher[]> {
    return request<Voucher[]>('/vouchers');
  },

  validateVoucher(code: string, subtotal: number): Promise<VoucherValidateResponse> {
    return request<VoucherValidateResponse>('/vouchers/validate', {
      method: 'POST',
      body: JSON.stringify({ code, subtotal }),
    });
  },

  getAmbassadors(): Promise<Ambassador[]> {
    return request<Ambassador[]>('/ambassadors');
  },

  getAmbassadorDashboard(code: string): Promise<AmbassadorDashboard> {
    return request<AmbassadorDashboard>(`/ambassadors/${encodeURIComponent(code)}/dashboard`);
  },

  getGiftRequests(): Promise<GiftSetRequest[]> {
    return request<GiftSetRequest[]>('/gift-requests');
  },

  createGiftRequest(payload: CreateGiftSetRequestPayload): Promise<GiftSetRequest> {
    return request<GiftSetRequest>('/gift-requests', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  updateGiftRequestStatus(id: number, status: GiftRequestStatus): Promise<GiftSetRequest> {
    return request<GiftSetRequest>(`/gift-requests/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
  },

  getOrders(status?: OrderStatus | 'ALL'): Promise<Order[]> {
    const qs = status && status !== 'ALL' ? `?status=${encodeURIComponent(status)}` : '';
    return request<Order[]>(`/orders${qs}`);
  },

  getMyOrders(): Promise<Order[]> {
    return request<Order[]>('/orders/my');
  },

  lookupOrders(phone: string): Promise<Order[]> {
    return request<Order[]>(`/orders/lookup?phone=${encodeURIComponent(phone)}`);
  },

  createOrder(payload: CreateOrderPayload): Promise<Order> {
    return request<Order>('/orders', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  customerCancelOrder(id: number): Promise<Order> {
    return request<Order>(`/orders/${id}/customer-cancel`, {
      method: 'POST',
    });
  },

  adminUpdateOrderStatus(id: number, status: OrderStatus): Promise<Order> {
    return request<Order>(`/orders/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
  },

  getDashboardSummary(): Promise<DashboardSummary> {
    return request<DashboardSummary>('/dashboard/summary');
  },

  resetSeedData(): Promise<SeedResetResponse> {
    return request<SeedResetResponse>('/seed/reset', {
      method: 'POST',
    });
  },
};
