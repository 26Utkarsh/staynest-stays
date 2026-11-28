const API_BASE = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '');

export async function apiRequest<T>(url: string, options: RequestInit = {}): Promise<T> {
  const fullUrl = url.startsWith('/') ? `${API_BASE}${url}` : url;

  const res = await fetch(fullUrl, {
    ...options,
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.message || 'Something went wrong');
  }
  return data as T;
}

export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}
