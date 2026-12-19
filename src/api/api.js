// src/api.js

const RAW_BASE_URL = import.meta.env.VITE_API_BASE_URL;

if (!RAW_BASE_URL) {
  throw new Error("VITE_API_BASE_URL is not defined");
}

// trailing slash hata do
const API_BASE_URL = RAW_BASE_URL.replace(/\/+$/, "");

async function request(path, options = {}) {
  let url;
  
  // Check if path is already a full URL (for pagination next/previous URLs)
  if (path.startsWith('http://') || path.startsWith('https://')) {
    url = path;
  } else {
    // Relative path
    const cleanPath = path.startsWith("/") ? path : `/${path}`;
    url = `${API_BASE_URL}${cleanPath}`;
  }

  const res = await fetch(url, {
    ...options,
    headers: {
      Accept: "application/json",
      ...(options.headers || {}),
    },
  });

  const contentType = res.headers.get("content-type") || "";

  if (!res.ok) {
    const message = await res.text().catch(() => '');
    throw new Error(message.slice(0, 300) || `HTTP ${res.status} ${res.statusText}`);
  }

  if (!contentType.includes("application/json")) {
    const text = await res.text();
    throw new Error(
      `Expected JSON, got ${contentType}. Response: ${text.slice(0, 80)}`
    );
  }

  return res.json();
}

/* =========================
   PRODUCTS API METHODS
   ========================= */

export async function getHomepageProducts({ signal } = {}) {
  const products = await request('/api/products/homepage/', { signal, cache: 'no-store' });
  if (!Array.isArray(products)) throw new Error('Invalid homepage catalog');
  return products;
}

export async function getProducts({ signal } = {}) {
  try {
    const data = await request("/api/products/", { signal });
    return data?.results || data || [];
  } catch (error) {
    if (!signal?.aborted) console.error("Error fetching products:", error);
    return [];
  }
}

// Only share the default Tools page. Filtered requests remain individually cancellable.
let firstPage;
export function getProductsPage(options = {}) {
  const { page = 1, pageSize = 12, ordering = 'newest', category, search, minPrice, maxPrice } = options;
  const priceFiltered = [minPrice, maxPrice].some((value) => value != null && value !== '');
  if (page !== 1 || pageSize !== 12 || ordering !== 'newest' || category || search || priceFiltered) {
    return fetchProductCards(options);
  }
  if (!firstPage || Date.now() >= firstPage.expires) {
    const promise = fetchProductCards({ ordering });
    firstPage = { promise, expires: Date.now() + 15000 };
    promise.catch(() => {
      if (firstPage?.promise === promise) firstPage = null;
    });
  }
  return firstPage.promise;
}

export function preloadTools() {
  if (!navigator.connection?.saveData) getProductsPage().catch(() => {});
}

async function fetchProductCards({ page = 1, pageSize = 12, ordering, category, search, minPrice, maxPrice, signal }) {
  const params = new URLSearchParams({ page, page_size: pageSize, view: 'cards' });
  if (ordering) params.set('ordering', ordering);
  if (category) params.set('category', category);
  if (search) params.set('search', search);
  if (minPrice != null && minPrice !== '') params.set('min_price', minPrice);
  if (maxPrice != null && maxPrice !== '') params.set('max_price', maxPrice);

  const data = await request(`/api/products/?${params}`, { signal });
  const products = data?.results ?? data;
  if (!Array.isArray(products)) throw new Error('Invalid catalog response');
  return { products, total: data.count ?? products.length, hasMore: Boolean(data.next) };
}

export async function getProductById(id, { signal } = {}) {
  if (!id) throw new Error("Product ID is required");
  return request(`/api/products/${encodeURIComponent(id)}/`, { signal });
}

export async function getProductAvailability(id, { signal, variantId } = {}) {
  if (!id) throw new Error('Product ID is required');
  const query = variantId == null ? '' : '?variant=' + encodeURIComponent(variantId);
  return request(`/api/products/${encodeURIComponent(id)}/availability/${query}`, { signal, cache: 'no-store' });
}

export async function getCategories({ signal } = {}) {
  try {
    const categories = [];
    let path = '/api/categories/?page_size=50';
    while (path) {
      const data = await request(path, { signal });
      categories.push(...(data.results ?? data));
      path = data.next;
    }
    return categories;
  } catch (error) {
    if (!signal?.aborted) console.error("Error fetching categories:", error);
    return [];
  }
}

export async function getWhatsAppNumber() {
  try {
    const data = await request("/api/whatsapp/");
    return data?.whatsapp_number || null;
  } catch (error) {
    console.error("Error fetching WhatsApp number:", error);
    return null;
  }
}

/* =========================
   REVIEWS API METHODS
   ========================= */

export async function getReviews() {
  try {
    const data = await request("/api/reviews/");
    return data?.results || data || [];
  } catch (error) {
    console.error("Error fetching reviews:", error);
    return [];
  }
}

export async function getReviewsByProduct(productId) {
  if (!productId) throw new Error("Product ID is required");
  try {
    const data = await request(`/api/reviews/?product=${productId}`);
    return data?.results || data || [];
  } catch (error) {
    console.error(`Error fetching reviews for product ${productId}:`, error);
    return [];
  }
}

export async function getReviewStats() {
  try {
    const data = await request("/api/review-stats/");
    return data;
  } catch (error) {
    console.warn("Review stats endpoint not available:", error.message);
    return null;
  }
}

/* =========================
   ORDER API METHODS
   ========================= */

export async function getBankAccounts() {
  try {
    const data = await request("/api/bank-accounts/");
    return data?.results || data || [];
  } catch (error) {
    console.error("Error fetching bank accounts:", error);
    return [];
  }
}

export async function createOrder(orderData) {
  try {
    const response = await fetch(`${API_BASE_URL}/api/orders/`, {
      method: 'POST',
      body: orderData, // FormData object
    });
    
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      const fieldErrors = ['detail', 'product', 'variant', 'stock_count', 'amount', 'plan', 'non_field_errors']
        .flatMap((field) => errorData?.[field] ?? []);
      const message = fieldErrors.find((error) => typeof error === 'string' && error.trim());
      throw new Error(message || `HTTP ${response.status}`);
    }
    
    return response.json();
  } catch (error) {
    console.error("Error creating order:", error);
    throw error;
  }
}

export async function trackOrderById(orderId) {
  if (!orderId) throw new Error("Order ID is required");
  try {
    const data = await request(`/api/orders/track/?order_id=${orderId}`);
    return data;
  } catch (error) {
    console.error("Error tracking order:", error);
    throw error;
  }
}

export async function trackOrdersByEmail(email) {
  if (!email) throw new Error("Email is required");
  try {
    const data = await request(`/api/orders/track/?email=${encodeURIComponent(email)}`);
    return data;
  } catch (error) {
    console.error("Error tracking orders by email:", error);
    throw error;
  }
}
