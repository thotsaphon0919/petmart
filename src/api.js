// ===================================
// เรียก API ของเราเอง (/api/*) ซึ่งเชื่อม Neon อยู่ฝั่งเซิร์ฟเวอร์
// หน้าเว็บไม่เคยเห็น DATABASE_URL
// ===================================
const TOKEN_KEY = 'petmart_token';

export const getToken = () => { try { return localStorage.getItem(TOKEN_KEY); } catch { return null; } };
export const setToken = (t) => {
  try { t ? localStorage.setItem(TOKEN_KEY, t) : localStorage.removeItem(TOKEN_KEY); } catch {}
};

async function req(path, { method = 'GET', body } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  const t = getToken();
  if (t) headers.Authorization = `Bearer ${t}`;
  const res = await fetch(`/api/${path}`, { method, headers, body: body ? JSON.stringify(body) : undefined });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `เชื่อมต่อเซิร์ฟเวอร์ไม่ได้ (${res.status})`);
  return data;
}

export const api = {
  me:                () => req('auth'),
  login:             (email, password) => req('auth', { method: 'POST', body: { action: 'login', email, password } }),
  register:          (name, email, password) => req('auth', { method: 'POST', body: { action: 'register', name, email, password } }),

  getProducts:       () => req('products'),
  addProduct:        (p) => req('products', { method: 'POST', body: p }),
  updateProduct:     (p) => req('products', { method: 'PUT', body: p }),
  deleteProduct:     (id) => req(`products?id=${encodeURIComponent(id)}`, { method: 'DELETE' }),

  getOrders:         () => req('orders'),
  placeOrder:        (o) => req('orders', { method: 'POST', body: o }),
  updateOrderStatus: (id, status) => req('orders', { method: 'PATCH', body: { id, status } }),

  getUsers:          () => req('users'),
  updateUser:        (u) => req('users', { method: 'PATCH', body: { id: u.id, name: u.name, active: u.active } }),
};

// บันทึกเบื้องหลัง ถ้าพลาดให้แจ้งผู้ใช้
export const saveInBackground = (promise) =>
  promise.catch(err => { console.error(err); alert('บันทึกไม่สำเร็จ: ' + err.message); });
